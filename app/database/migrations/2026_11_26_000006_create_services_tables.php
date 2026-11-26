<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('service_categories', function (Blueprint $t) {
            $t->id();
            $t->string('name')->unique();
            $t->unsignedInteger('sort_order')->default(0);
            $t->timestamps();
        });

        Schema::create('services', function (Blueprint $t) {
            $t->id();
            $t->foreignId('category_id')->constrained('service_categories');
            $t->string('name')->unique();
            $t->boolean('is_active')->default(true);
            $t->timestamps();
        });

        // Yang dijual, dijadwalkan, dan dihitung di kasir adalah varian.
        Schema::create('service_variants', function (Blueprint $t) {
            $t->id();
            $t->foreignId('service_id')->constrained('services')->cascadeOnDelete();
            $t->string('name');
            $t->unsignedSmallInteger('duration_min');
            $t->unsignedBigInteger('base_price');
            $t->boolean('is_active')->default(true);
            $t->timestamps();
            $t->unique(['service_id', 'name']);
        });

        // Baris hanya ada bila harga cabang beda dari harga dasar (price terisi) atau varian dimatikan di cabang itu.
        Schema::create('variant_branch_prices', function (Blueprint $t) {
            $t->foreignId('variant_id')->constrained('service_variants')->cascadeOnDelete();
            $t->foreignId('branch_id')->constrained('branches')->cascadeOnDelete();
            $t->unsignedBigInteger('price')->nullable(); // null = harga dasar
            $t->boolean('is_available')->default(true);
            $t->primary(['variant_id', 'branch_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('variant_branch_prices');
        Schema::dropIfExists('service_variants');
        Schema::dropIfExists('services');
        Schema::dropIfExists('service_categories');
    }
};
