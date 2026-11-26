<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('discount_types', function (Blueprint $t) {
            $t->id();
            $t->string('name')->unique();
            $t->enum('type', ['percent', 'nominal']);
            $t->unsignedBigInteger('value'); // persen 1-100, atau rupiah
            $t->boolean('all_branches')->default(true);
            $t->boolean('is_active')->default(true);
            $t->timestamps();
        });

        // hanya terisi bila all_branches = false
        Schema::create('discount_type_branches', function (Blueprint $t) {
            $t->foreignId('discount_type_id')->constrained('discount_types')->cascadeOnDelete();
            $t->foreignId('branch_id')->constrained('branches')->cascadeOnDelete();
            $t->primary(['discount_type_id', 'branch_id']);
        });

        Schema::create('cancellation_reasons', function (Blueprint $t) {
            $t->id();
            $t->string('name')->unique();
            $t->boolean('is_active')->default(true);
            $t->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('cancellation_reasons');
        Schema::dropIfExists('discount_type_branches');
        Schema::dropIfExists('discount_types');
    }
};
