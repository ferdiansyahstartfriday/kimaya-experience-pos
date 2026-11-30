<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

// Resep bahan kembali SATU tabel (keputusan user 30 Nov): durasi dengan 1 bahan terpotong otomatis,
// durasi dengan 2+ bahan = CS memilih satu di kasir dan hanya itu yang terpotong. Pembeda tetap/pilihan tidak dipakai.
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('service_materials', fn (Blueprint $t) => $t->dropColumn('is_choice'));
    }

    public function down(): void
    {
        Schema::table('service_materials', fn (Blueprint $t) => $t->boolean('is_choice')->default(false)->after('qty'));
    }
};
