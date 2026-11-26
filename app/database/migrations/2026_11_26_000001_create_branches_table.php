<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('branches', function (Blueprint $t) {
            $t->id();
            $t->string('code', 10)->unique(); // dipakai di nomor invoice, mis. SBY
            $t->string('name');
            $t->string('address')->nullable();
            $t->string('phone', 20)->nullable();
            $t->string('opening_hours', 50)->nullable(); // teks bebas, mis. 10.00 - 21.00
            $t->boolean('tax_enabled')->default(false);
            $t->decimal('tax_percent', 5, 2)->default(0);
            $t->boolean('service_enabled')->default(false);
            $t->decimal('service_percent', 5, 2)->default(0);
            $t->enum('price_mode', ['exclusive', 'inclusive'])->default('exclusive');
            $t->boolean('is_active')->default(true);
            $t->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('branches');
    }
};
