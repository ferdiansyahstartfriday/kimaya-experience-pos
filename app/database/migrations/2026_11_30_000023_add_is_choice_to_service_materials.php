<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

// Bahan layanan mengikuti data Zenwel: bahan tetap (welcome drink, tissue, candle) selalu terpotong, bahan pilihan (oil/scrub) dipilih satu oleh CS.
// Data lama tetap berperilaku sama: layanan yang sudah punya 2+ bahan = semuanya pilihan.
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('service_materials', fn (Blueprint $t) => $t->boolean('is_choice')->default(false)->after('qty'));
        DB::statement('UPDATE service_materials m JOIN (SELECT service_id FROM service_materials GROUP BY service_id HAVING COUNT(*) > 1) k ON k.service_id = m.service_id SET m.is_choice = 1');
    }

    public function down(): void
    {
        Schema::table('service_materials', fn (Blueprint $t) => $t->dropColumn('is_choice'));
    }
};
