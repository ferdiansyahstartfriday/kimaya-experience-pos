<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

// Treatment bisa butuh lebih dari satu bahan pilihan sekaligus (mis. pilih 1 Oil DAN 1 Scrub). choice_group mengelompokkan
// bahan pilihan per layanan (Bahan 1, Bahan 2, ...): tiap kelompok dengan 2+ produk wajib dipilih satu. Default 1 = perilaku
// lama (semua bahan pilihan satu kelompok), juga untuk command impor/salin yang tidak mengisi kolom ini. Bahan tetap mengabaikannya.
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('service_materials', fn (Blueprint $t) => $t->unsignedTinyInteger('choice_group')->default(1)->after('is_choice'));
    }

    public function down(): void
    {
        Schema::table('service_materials', fn (Blueprint $t) => $t->dropColumn('choice_group'));
    }
};
