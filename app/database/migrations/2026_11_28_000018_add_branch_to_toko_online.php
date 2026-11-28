<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

// Toko Online per cabang (keputusan 28 Nov): produk, pesanan, dan keranjang tertinggal milik satu cabang outlet.
// Pesanan lunas menjadi faktur di cabang itu, jadi settlement-nya per cabang. CS hanya mengelola cabangnya.
// Baris yang sudah ada (hanya mungkin di database lokal) dipindahkan ke cabang outlet pertama supaya kolom bisa NOT NULL.
return new class extends Migration
{
    private const TABEL = ['shop_products', 'shop_orders', 'shop_carts'];

    public function up(): void
    {
        $awal = DB::table('branches')->where('kind', 'outlet')->orderBy('id')->value('id') ?? DB::table('branches')->orderBy('id')->value('id');
        foreach (self::TABEL as $tabel) {
            Schema::table($tabel, fn (Blueprint $t) => $t->unsignedBigInteger('branch_id')->nullable()->after('id'));
            if ($awal) {
                DB::table($tabel)->update(['branch_id' => $awal]);
            }
            DB::statement("ALTER TABLE $tabel MODIFY branch_id BIGINT UNSIGNED NOT NULL");
            Schema::table($tabel, fn (Blueprint $t) => $t->foreign('branch_id')->references('id')->on('branches'));   // FK sekaligus membuat indeks
        }
    }

    public function down(): void
    {
        foreach (self::TABEL as $tabel) {
            Schema::table($tabel, function (Blueprint $t) {
                $t->dropForeign(['branch_id']);
                $t->dropColumn('branch_id');
            });
        }
    }
};
