<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // is_sellable: true = produk jual (tampil di kasir), false = bahan treatment (dipotong lewat resep).
        // Stok dan resep memakai satuan produk yang sama; mengganti satuan tidak mengonversi stok.
        Schema::create('products', function (Blueprint $t) {
            $t->id();
            $t->string('sku', 50)->unique();
            $t->string('name');
            $t->enum('unit', ['pcs', 'lembar', 'pasang', 'sachet', 'botol', 'tube', 'pot', 'pack', 'box', 'ml', 'liter', 'gr', 'kg']);
            $t->unsignedBigInteger('price')->nullable(); // NULL untuk bahan treatment
            $t->unsignedBigInteger('cost')->default(0);  // per satuan produk
            $t->boolean('is_sellable')->default(true);
            $t->unsignedInteger('min_stock')->nullable(); // NULL = tidak dipantau
            $t->boolean('is_active')->default(true);
            $t->timestamps();
        });

        // Baris dibuat saat pergerakan pertama; tanpa baris = stok 0. Stok boleh minus.
        Schema::create('product_stocks', function (Blueprint $t) {
            $t->foreignId('product_id')->constrained('products')->cascadeOnDelete();
            $t->foreignId('branch_id')->constrained('branches')->cascadeOnDelete();
            $t->integer('qty')->default(0);
            $t->primary(['product_id', 'branch_id']);
        });

        // qty bertanda (+ masuk, - keluar); balance = stok sesudah pergerakan; user_id NULL = sistem.
        Schema::create('stock_movements', function (Blueprint $t) {
            $t->id();
            $t->foreignId('product_id')->constrained('products');
            $t->foreignId('branch_id')->constrained('branches');
            $t->enum('type', ['restock', 'sale', 'usage', 'void', 'adjust', 'opname']);
            $t->integer('qty');
            $t->integer('balance');
            $t->unsignedBigInteger('sale_id')->nullable(); // FK ke transaksi ditambah saat tabel transaksi dibuat
            $t->foreignId('user_id')->nullable()->constrained('users');
            $t->string('note')->nullable();
            $t->timestamp('created_at')->useCurrent();
            $t->index(['product_id', 'branch_id', 'id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('stock_movements');
        Schema::dropIfExists('product_stocks');
        Schema::dropIfExists('products');
    }
};
