<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

// Toko Online (PRD M15, bagian 6.7g). Semua FK RESTRICT: data yang sudah punya riwayat tidak bisa terhapus.
// Aturan konsistensi 1-21 di PRD diwujudkan di sini lewat kunci unik, CHECK, dan kolom turunan.
return new class extends Migration
{
    public function up(): void
    {
        // ---- perubahan tabel POS yang sudah ada
        Schema::table('branches', fn (Blueprint $t) => $t->enum('kind', ['outlet', 'online'])->default('outlet')->after('code'));
        Schema::table('sales', function (Blueprint $t) {
            $t->enum('channel', ['pos', 'online'])->default('pos')->after('branch_id');
            $t->unsignedInteger('unique_code')->default(0)->after('tax_total');   // kode unik transfer; ikut grand_total (aturan 21)
        });
        DB::statement("ALTER TABLE sale_items MODIFY discount_kind ENUM('none','member','preset','manual','birthday','coupon') NOT NULL DEFAULT 'none'");
        // tanggal expired wajib (keputusan PIC): mode days butuh validity_days > 0, mode date butuh valid_until
        DB::statement("ALTER TABLE voucher_templates ADD CONSTRAINT voucher_templates_masa_chk CHECK ((validity_mode = 'days' AND validity_days > 0) OR (validity_mode = 'date' AND valid_until IS NOT NULL))");

        // ---- etalase
        Schema::create('shop_products', function (Blueprint $t) {
            $t->id();
            $t->string('name');
            $t->string('category', 60)->nullable();
            $t->text('description')->nullable();
            $t->text('terms')->nullable();
            $t->json('images')->nullable();                       // daftar path gambar, yang pertama = sampul
            $t->unsignedInteger('sort_order')->default(0);
            $t->boolean('is_active')->default(true);
            $t->timestamps();
        });

        // Varian = durasi. voucher: menunjuk satu template POS (aturan pakai dan tanggal expired ikut template). membership: Magic Card.
        Schema::create('shop_variants', function (Blueprint $t) {
            $t->id();
            $t->foreignId('product_id')->constrained('shop_products');
            $t->enum('kind', ['voucher', 'membership'])->default('voucher');
            $t->foreignId('voucher_template_id')->nullable()->constrained('voucher_templates');
            $t->unsignedSmallInteger('duration_min')->nullable();   // NULL = tanpa durasi (nominal, Magic Card)
            $t->unsignedBigInteger('price');
            $t->unsignedBigInteger('normal_price')->nullable();     // harga coret
            $t->unsignedInteger('stock')->nullable();                // NULL = tanpa batas; unsigned = database menolak minus (aturan 11)
            $t->boolean('is_active')->default(true);
            $t->timestamps();
            $t->index('product_id');
        });
        DB::statement("ALTER TABLE shop_variants ADD CONSTRAINT shop_variants_kind_chk CHECK ((kind = 'voucher' AND voucher_template_id IS NOT NULL) OR (kind = 'membership' AND voucher_template_id IS NULL))");

        Schema::create('shop_coupons', function (Blueprint $t) {
            $t->id();
            $t->string('code', 32)->unique();
            $t->enum('type', ['percent', 'nominal']);
            $t->unsignedBigInteger('value');
            $t->unsignedBigInteger('max_discount')->nullable();     // khusus percent
            $t->unsignedBigInteger('min_order')->nullable();
            $t->unsignedInteger('max_uses')->nullable();             // NULL = tanpa batas
            $t->unsignedInteger('used_count')->default(0);           // naik hanya lewat UPDATE bersyarat (aturan 12)
            $t->date('valid_until')->nullable();
            $t->boolean('is_active')->default(true);
            $t->timestamps();
        });
        DB::statement('ALTER TABLE shop_coupons ADD CONSTRAINT shop_coupons_nilai_chk CHECK (value > 0 AND (type = \'nominal\' OR value <= 100))');

        // ---- pesanan
        Schema::create('shop_orders', function (Blueprint $t) {
            $t->id();
            $t->string('order_no', 30)->unique();                    // KO-yymmdd-NNNN
            $t->string('token', 64)->unique();                       // alamat halaman status pesanan, acak
            $t->string('buyer_name');
            $t->string('buyer_phone', 20);                           // 62...
            $t->date('buyer_birth_date')->nullable();                // wajib bila ada Magic Card
            $t->foreignId('coupon_id')->nullable()->constrained('shop_coupons');
            $t->unsignedBigInteger('subtotal');
            $t->unsignedBigInteger('discount_total')->default(0);
            $t->unsignedSmallInteger('unique_code');                 // 1-999
            $t->unsignedBigInteger('payable_total');                 // subtotal - diskon + kode unik
            // hanya pesanan unpaid yang punya nilai; indeks unik ini mencegah dua pesanan terbuka dengan total bayar sama (aturan 8)
            $t->unsignedBigInteger('open_payable')->nullable()->virtualAs("IF(status = 'unpaid', payable_total, NULL)")->unique();
            $t->enum('status', ['unpaid', 'paid', 'completed', 'expired', 'review', 'cancelled', 'refunded'])->default('unpaid');
            $t->dateTime('expires_at');
            // 1 selama stok dan kuota kupon pesanan ini sedang ditahan; dilepas tepat sekali saat expired/batal (aturan 11, 12)
            $t->boolean('stock_held')->default(true);
            $t->dateTime('paid_at')->nullable();
            $t->enum('paid_via', ['moota', 'manual'])->nullable();
            $t->foreignId('paid_by')->nullable()->constrained('users');
            $t->string('paid_note')->nullable();
            $t->foreignId('sale_id')->nullable()->unique()->constrained('sales');   // satu pesanan = satu faktur (aturan 7)
            $t->foreignId('customer_id')->nullable()->constrained('customers');     // terisi saat Magic Card diaktifkan
            $t->timestamps();
            $t->index(['status', 'created_at']);
            $t->index('buyer_phone');
        });

        Schema::create('shop_order_items', function (Blueprint $t) {
            $t->id();
            $t->foreignId('order_id')->constrained('shop_orders');
            $t->foreignId('variant_id')->constrained('shop_variants');
            $t->enum('kind', ['voucher', 'membership']);
            $t->unsignedBigInteger('voucher_template_id')->nullable();
            $t->string('item_name');                                  // snapshot: "Free Balinese Massage 60 menit"
            $t->unsignedSmallInteger('duration_min')->nullable();
            $t->unsignedBigInteger('price');                          // snapshot harga satuan
            $t->unsignedInteger('qty');
            $t->unsignedBigInteger('discount')->default(0);          // bagian diskon kupon
            $t->json('terms')->nullable();                            // salinan syarat dan masa berlaku saat dipesan (aturan 10)
            $t->index('order_id');
        });

        // keranjang yang ditinggalkan: tab "Belum selesai". Satu baris per nomor HP.
        Schema::create('shop_carts', function (Blueprint $t) {
            $t->id();
            $t->string('phone', 20)->unique();
            $t->string('name');
            $t->json('items');
            $t->unsignedBigInteger('total');
            $t->dateTime('last_active_at');
            $t->dateTime('contacted_at')->nullable();
            $t->foreignId('contacted_by')->nullable()->constrained('users');
        });

        // ---- mutasi bank dari Moota
        Schema::create('moota_mutations', function (Blueprint $t) {
            $t->id();
            $t->string('bank_id', 64);
            $t->string('moota_id', 64);
            $t->unsignedBigInteger('amount');
            $t->dateTime('mutated_at');                               // UTC
            $t->date('business_date');                                // tanggal WIB, untuk settlement
            $t->string('description')->nullable();
            $t->json('raw_payload');
            $t->enum('status', ['unmatched', 'matched', 'ignored', 'review'])->default('unmatched');
            $t->foreignId('order_id')->nullable()->unique()->constrained('shop_orders');
            $t->foreignId('sale_payment_id')->nullable()->unique()->constrained('sale_payments');
            $t->foreignId('decided_by')->nullable()->constrained('users');
            $t->string('decision_note')->nullable();
            $t->timestamps();
            $t->unique(['bank_id', 'moota_id']);                      // webhook terkirim dua kali tidak jadi dua mutasi (aturan 7a)
            $t->index(['business_date', 'status']);
        });

        // ---- kode voucher yang terbit dari pesanan (aturan 9: tidak bisa terbit dobel)
        Schema::table('voucher_codes', function (Blueprint $t) {
            $t->foreignId('shop_order_item_id')->nullable()->after('sale_id')->constrained('shop_order_items');
            $t->unsignedSmallInteger('unit_no')->nullable()->after('shop_order_item_id');
            $t->unique(['shop_order_item_id', 'unit_no']);
        });
    }

    public function down(): void
    {
        Schema::table('voucher_codes', function (Blueprint $t) {
            $t->dropUnique(['shop_order_item_id', 'unit_no']);
            $t->dropConstrainedForeignId('shop_order_item_id');
            $t->dropColumn('unit_no');
        });
        Schema::dropIfExists('moota_mutations');
        Schema::dropIfExists('shop_carts');
        Schema::dropIfExists('shop_order_items');
        Schema::dropIfExists('shop_orders');
        Schema::dropIfExists('shop_coupons');
        Schema::dropIfExists('shop_variants');
        Schema::dropIfExists('shop_products');
        DB::statement('ALTER TABLE voucher_templates DROP CHECK voucher_templates_masa_chk');
        DB::statement("ALTER TABLE sale_items MODIFY discount_kind ENUM('none','member','preset','manual','birthday') NOT NULL DEFAULT 'none'");
        Schema::table('sales', fn (Blueprint $t) => $t->dropColumn(['channel', 'unique_code']));
        Schema::table('branches', fn (Blueprint $t) => $t->dropColumn('kind'));
    }
};
