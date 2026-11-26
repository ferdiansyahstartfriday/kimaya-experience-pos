<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Template dibuat Admin. Kode yang sudah terbit menyimpan salinan syaratnya (voucher_codes.terms),
        // jadi mengubah template hanya berlaku untuk kode yang terbit sesudahnya.
        Schema::create('voucher_templates', function (Blueprint $t) {
            $t->id();
            $t->string('name')->unique();
            $t->enum('type', ['nominal', 'percent', 'free_treatment']);
            $t->unsignedBigInteger('value')->nullable();             // Rp (nominal) atau % (percent); NULL untuk free_treatment
            $t->unsignedBigInteger('max_discount')->nullable();      // khusus percent
            $t->unsignedBigInteger('min_transaction')->nullable();
            $t->unsignedBigInteger('sell_price')->nullable();        // NULL = hanya bisa diterbitkan gratis oleh Admin
            $t->enum('validity_mode', ['days', 'date']);
            $t->unsignedInteger('validity_days')->nullable();        // masa berlaku sejak kode terbit
            $t->date('valid_until')->nullable();                     // atau tanggal akhir tetap
            $t->boolean('all_branches')->default(true);
            $t->boolean('is_active')->default(true);
            $t->timestamps();
        });

        Schema::create('voucher_template_branches', function (Blueprint $t) {
            $t->foreignId('template_id')->constrained('voucher_templates')->cascadeOnDelete();
            $t->foreignId('branch_id')->constrained('branches');
            $t->primary(['template_id', 'branch_id']);
        });

        // Layanan/varian berlaku. Tanpa baris = semua layanan. variant_id NULL = semua varian layanan itu (pola sama member_benefit_services).
        Schema::create('voucher_template_services', function (Blueprint $t) {
            $t->id();
            $t->foreignId('template_id')->constrained('voucher_templates')->cascadeOnDelete();
            $t->foreignId('service_id')->constrained('services');
            $t->foreignId('variant_id')->nullable()->constrained('service_variants');
            $t->index('template_id');
        });

        // Satu baris = satu kode sekali pakai. Status 'kedaluwarsa' tidak disimpan: turunan dari status active + expires_on.
        Schema::create('voucher_codes', function (Blueprint $t) {
            $t->id();
            $t->foreignId('template_id')->constrained('voucher_templates');
            $t->string('code', 20)->unique();                        // KEV-7H2K-9PQM
            $t->string('name');                                      // snapshot nama template
            $t->json('terms');                                       // snapshot syarat: type, value, max_discount, min_transaction, branch_ids, services
            $t->unsignedBigInteger('price')->default(0);             // harga jual (0 untuk kode gratis)
            $t->date('expires_on');                                  // berlaku sampai hari ini (inklusif), tanggal WIB
            $t->enum('status', ['active', 'used', 'cancelled'])->default('active');
            $t->enum('source', ['sold', 'free']);
            $t->foreignId('sale_id')->nullable()->constrained('sales');          // faktur penjualan voucher
            $t->foreignId('customer_id')->nullable()->constrained('customers');  // pembeli
            $t->string('recipient_name')->nullable();                // penerima kode gratis
            $t->string('recipient_phone', 20)->nullable();
            $t->string('reason')->nullable();                        // alasan kode gratis
            $t->foreignId('issued_by')->constrained('users');
            $t->dateTime('issued_at');
            $t->foreignId('used_sale_id')->nullable()->constrained('sales');     // faktur pemakaian; dikosongkan lagi saat void
            $t->dateTime('used_at')->nullable();
            $t->foreignId('cancelled_by')->nullable()->constrained('users');
            $t->dateTime('cancelled_at')->nullable();
            $t->string('cancel_reason')->nullable();
            $t->timestamps();
            $t->index(['status', 'expires_on']);
            $t->index('sale_id');
            $t->index('used_sale_id');
        });

        Schema::table('sale_payments', fn (Blueprint $t) => $t->foreign('voucher_code_id')->references('id')->on('voucher_codes'));
    }

    public function down(): void
    {
        Schema::table('sale_payments', fn (Blueprint $t) => $t->dropForeign(['voucher_code_id']));
        Schema::dropIfExists('voucher_codes');
        Schema::dropIfExists('voucher_template_services');
        Schema::dropIfExists('voucher_template_branches');
        Schema::dropIfExists('voucher_templates');
    }
};
