<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

// Form template voucher ala Kimaya Reserve: syarat (deskripsi), harga coret, kuota terjual, dan periode jual di kasir.
// Kuota & periode hanya untuk penjualan di kasir; Toko Online punya harga coret dan stok sendiri di shop_variants.
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('voucher_templates', function (Blueprint $t) {
            $t->text('description')->nullable()->after('name');                     // syarat, tampil di struk dan Cek voucher
            $t->unsignedBigInteger('normal_price')->nullable()->after('sell_price'); // harga coret
            $t->unsignedInteger('quota')->nullable()->after('normal_price');         // maks kode terjual di kasir; NULL = tanpa batas
            $t->date('sale_start_date')->nullable()->after('quota');                 // periode jual (tanggal WIB); NULL = tanpa batas
            $t->date('sale_end_date')->nullable()->after('sale_start_date');
        });
    }

    public function down(): void
    {
        Schema::table('voucher_templates', fn (Blueprint $t) => $t->dropColumn(['description', 'normal_price', 'quota', 'sale_start_date', 'sale_end_date']));
    }
};
