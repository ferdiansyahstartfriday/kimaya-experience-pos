<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Shift kas. open_user = user_id selama shift terbuka, NULL setelah ditutup; UNIQUE di kolom ini menjamin
        // satu user hanya punya satu shift terbuka, bahkan bila dua tab menekan "Buka shift" bersamaan.
        Schema::create('shifts', function (Blueprint $t) {
            $t->id();
            $t->foreignId('branch_id')->constrained('branches');
            $t->foreignId('user_id')->constrained('users');
            $t->unsignedBigInteger('open_user')->nullable()->unique();
            $t->dateTime('opened_at');
            $t->dateTime('closed_at')->nullable();
            $t->unsignedBigInteger('opening_cash');
            $t->unsignedBigInteger('expected_cash')->nullable();   // dibekukan saat tutup
            $t->unsignedBigInteger('actual_cash')->nullable();
            $t->text('note')->nullable();
            $t->index(['branch_id', 'opened_at']);
        });

        Schema::create('cash_movements', function (Blueprint $t) {
            $t->id();
            $t->foreignId('shift_id')->constrained('shifts');
            $t->enum('type', ['in', 'out']);
            $t->unsignedBigInteger('amount');
            $t->string('note');
            $t->dateTime('created_at');
        });

        // Transaksi tidak pernah dihapus, hanya void. Persen pajak/service dan mode harga disalin (snapshot).
        Schema::create('sales', function (Blueprint $t) {
            $t->id();
            $t->string('invoice_no', 30)->unique();                  // KE-SBY-261124-0042
            $t->foreignId('branch_id')->constrained('branches');
            $t->foreignId('shift_id')->constrained('shifts');
            $t->foreignId('customer_id')->nullable()->constrained('customers');   // NULL = Umum (hanya produk)
            $t->foreignId('appointment_id')->nullable()->constrained('appointments');
            $t->foreignId('cashier_id')->constrained('users');
            $t->unsignedBigInteger('subtotal');                      // jumlah harga x qty sebelum diskon
            $t->unsignedBigInteger('discount_total');
            $t->decimal('service_percent', 5, 2)->default(0);
            $t->unsignedBigInteger('service_total')->default(0);
            $t->decimal('tax_percent', 5, 2)->default(0);
            $t->unsignedBigInteger('tax_total')->default(0);
            $t->enum('price_mode', ['exclusive', 'inclusive'])->default('exclusive');
            $t->unsignedBigInteger('grand_total');
            $t->enum('status', ['completed', 'void'])->default('completed');
            $t->enum('refund_status', ['none', 'pending', 'refunded'])->default('none');
            $t->text('note')->nullable();
            $t->dateTime('sold_at');
            $t->timestamps();
            $t->index(['branch_id', 'sold_at']);
            $t->index('customer_id');
            $t->index('shift_id');
        });

        Schema::create('sale_items', function (Blueprint $t) {
            $t->id();
            $t->foreignId('sale_id')->constrained('sales');
            $t->enum('item_type', ['service', 'product', 'voucher', 'membership']);
            $t->unsignedBigInteger('item_id')->nullable();           // variant / produk / voucher; NULL untuk membership
            $t->string('item_name');                                 // snapshot, mis. "Body Scrub 60 menit"
            $t->json('options')->nullable();                         // [{group_id, product_id, group, product}]
            $t->foreignId('therapist_id')->nullable()->constrained('therapists');
            $t->unsignedInteger('qty');
            $t->unsignedBigInteger('price');                         // snapshot harga cabang per unit
            $t->unsignedBigInteger('discount')->default(0);
            $t->enum('discount_kind', ['none', 'member', 'preset', 'manual', 'birthday'])->default('none');
            $t->foreignId('discount_type_id')->nullable()->constrained('discount_types');
            $t->string('discount_reason')->nullable();
            $t->unsignedBigInteger('net_amount');                    // price x qty - discount
            $t->unsignedBigInteger('commission_amount')->default(0); // snapshot saat transaksi disimpan
            $t->index('sale_id');
        });

        // voucher_code_id dan settlement_id tanpa FK: tabelnya dibuat di modul Voucher dan Analitik (settlement).
        Schema::create('sale_payments', function (Blueprint $t) {
            $t->id();
            $t->foreignId('sale_id')->constrained('sales');
            $t->foreignId('payment_method_id')->constrained('payment_methods');
            $t->unsignedBigInteger('voucher_code_id')->nullable();
            $t->unsignedInteger('points_used')->default(0);
            $t->unsignedBigInteger('settlement_id')->nullable();
            $t->unsignedBigInteger('amount');                        // yang melunasi tagihan (tanpa kembalian)
            $t->unsignedBigInteger('tendered')->nullable();          // uang diterima (tunai)
            $t->string('reference')->nullable();
            $t->index('sale_id');
        });

        Schema::create('sale_requests', function (Blueprint $t) {
            $t->id();
            $t->foreignId('sale_id')->constrained('sales');
            $t->enum('type', ['void', 'refund']);
            $t->text('reason');
            $t->foreignId('requested_by')->constrained('users');
            $t->dateTime('requested_at');
            $t->enum('status', ['pending', 'approved', 'rejected'])->default('pending');
            $t->foreignId('decided_by')->nullable()->constrained('users');
            $t->dateTime('decided_at')->nullable();
            $t->text('decision_note')->nullable();
            $t->foreignId('refund_method_id')->nullable()->constrained('payment_methods');   // diisi saat uang refund dikembalikan
            $t->dateTime('refunded_at')->nullable();
            $t->index(['status', 'requested_at']);
        });

        // Aturan komisi (menu Komisi menyusul). Dibuat sekarang karena komisi di-snapshot saat transaksi disimpan.
        Schema::create('commission_rules', function (Blueprint $t) {
            $t->id();
            $t->enum('scope', ['service', 'product', 'membership']);
            $t->foreignId('therapist_id')->nullable()->constrained('therapists');   // NULL = semua terapis
            $t->unsignedBigInteger('item_id')->nullable();                           // NULL = semua item pada scope
            $t->enum('type', ['percent', 'fixed']);
            $t->unsignedBigInteger('value');
            $t->boolean('is_active')->default(true);
            $t->timestamps();
        });
        // Aturan bawaan (PRD M10, M13): semua layanan 5%, penjual Magic Card Rp20.000
        DB::table('commission_rules')->insert([
            ['scope' => 'service', 'type' => 'percent', 'value' => 5, 'created_at' => now(), 'updated_at' => now()],
            ['scope' => 'membership', 'type' => 'fixed', 'value' => 20000, 'created_at' => now(), 'updated_at' => now()],
        ]);

        // Kolom yang menunggu tabel sales sejak modul sebelumnya
        Schema::table('stock_movements', fn (Blueprint $t) => $t->foreign('sale_id')->references('id')->on('sales'));
        Schema::table('customers', fn (Blueprint $t) => $t->foreign('member_sale_id')->references('id')->on('sales'));
        Schema::table('point_ledger', fn (Blueprint $t) => $t->foreign('sale_id')->references('id')->on('sales'));
        Schema::table('birthday_claims', fn (Blueprint $t) => $t->foreign('sale_id')->references('id')->on('sales'));
    }

    public function down(): void
    {
        Schema::table('birthday_claims', fn (Blueprint $t) => $t->dropForeign(['sale_id']));
        Schema::table('point_ledger', fn (Blueprint $t) => $t->dropForeign(['sale_id']));
        Schema::table('customers', fn (Blueprint $t) => $t->dropForeign(['member_sale_id']));
        Schema::table('stock_movements', fn (Blueprint $t) => $t->dropForeign(['sale_id']));
        Schema::dropIfExists('commission_rules');
        Schema::dropIfExists('sale_requests');
        Schema::dropIfExists('sale_payments');
        Schema::dropIfExists('sale_items');
        Schema::dropIfExists('sales');
        Schema::dropIfExists('cash_movements');
        Schema::dropIfExists('shifts');
    }
};
