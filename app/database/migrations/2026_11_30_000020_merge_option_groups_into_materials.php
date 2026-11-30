<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

// Satu konsep bahan: resep per durasi per cabang, tiap baris "tetap" (selalu terpotong) atau "pilihan" (CS memilih satu di kasir).
// Grup Pilihan produk lama (per layanan) dilebur: tiap pilihan menjadi baris is_choice di SEMUA durasi layanan itu di SEMUA outlet,
// takarannya mengikuti takaran pilihan; baris resep yang sudah ada untuk produk itu berubah jenis menjadi pilihan.
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('service_materials', fn (Blueprint $t) => $t->boolean('is_choice')->default(false)->after('qty'));

        DB::statement("INSERT INTO service_materials (variant_id, branch_id, product_id, qty, is_choice)
            SELECT v.id, b.id, op.product_id, op.qty, 1
            FROM service_option_products op JOIN service_option_groups g ON g.id = op.group_id
            JOIN service_variants v ON v.service_id = g.service_id JOIN branches b ON b.kind = 'outlet'
            ON DUPLICATE KEY UPDATE is_choice = 1, qty = VALUES(qty)");

        Schema::drop('service_option_products');
        Schema::drop('service_option_groups');
    }

    public function down(): void
    {
        Schema::create('service_option_groups', function (Blueprint $t) {
            $t->id();
            $t->foreignId('service_id')->constrained('services')->cascadeOnDelete();
            $t->string('name');
            $t->unique(['service_id', 'name']);
        });
        Schema::create('service_option_products', function (Blueprint $t) {
            $t->foreignId('group_id')->constrained('service_option_groups')->cascadeOnDelete();
            $t->foreignId('product_id')->constrained('products');
            $t->unsignedInteger('qty');
            $t->primary(['group_id', 'product_id']);
        });
        Schema::table('service_materials', fn (Blueprint $t) => $t->dropColumn('is_choice'));
    }
};
