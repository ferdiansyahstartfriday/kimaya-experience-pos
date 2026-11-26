<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Resep bahan: bahan yang selalu terpakai tiap treatment, per varian dan per cabang. qty dalam satuan produk.
        // product_id tanpa cascade: produk yang dipakai resep tidak bisa dihapus, hanya dinonaktifkan.
        Schema::create('service_materials', function (Blueprint $t) {
            $t->id();
            $t->foreignId('variant_id')->constrained('service_variants')->cascadeOnDelete();
            $t->foreignId('branch_id')->constrained('branches')->cascadeOnDelete();
            $t->foreignId('product_id')->constrained('products');
            $t->unsignedInteger('qty');
            $t->unique(['variant_id', 'branch_id', 'product_id']);
        });

        // Grup pilihan produk yang wajib dipilih CS di kasir (mis. "Aroma Scrub": Avocado / Gayo Coffee / Aloe) beserta takarannya.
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
    }

    public function down(): void
    {
        Schema::dropIfExists('service_option_products');
        Schema::dropIfExists('service_option_groups');
        Schema::dropIfExists('service_materials');
    }
};
