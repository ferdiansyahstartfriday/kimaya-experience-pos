<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

// Paket layanan (seperti Zenwel): beberapa layanan + durasi dijual bersama, tiap isi punya harga bagiannya sendiri.
// Harga paket = jumlah harga bagian. Bahan pilihan bisa ditentukan per isi (mis. Signature Body Scrub - Rose).
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('service_packages', function (Blueprint $t) {
            $t->id();
            $t->string('name')->unique();
            $t->boolean('is_active')->default(true);
            $t->timestamps();
        });
        Schema::create('service_package_items', function (Blueprint $t) {
            $t->id();
            $t->foreignId('package_id')->constrained('service_packages')->cascadeOnDelete();
            $t->foreignId('variant_id')->constrained('service_variants');
            $t->foreignId('product_id')->nullable()->constrained('products');   // bahan pilihan bawaan paket, null = dipilih CS
            $t->unsignedInteger('price');                                        // harga bagian di dalam paket
        });
        // agenda (Bayar nanti / dari kasir) membawa harga paket sampai dibayar
        Schema::table('appointment_items', fn (Blueprint $t) => $t->foreignId('package_item_id')->nullable()->after('variant_id')->constrained('service_package_items')->nullOnDelete());
    }

    public function down(): void
    {
        Schema::table('appointment_items', fn (Blueprint $t) => $t->dropConstrainedForeignId('package_item_id'));
        Schema::dropIfExists('service_package_items');
        Schema::dropIfExists('service_packages');
    }
};
