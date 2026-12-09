<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

// Jadwal per tanggal (8 Des): therapist_leaves kini juga menampung "kerja" dengan jam sendiri (tukar shift / roster bulanan).
// Satu baris per tanggal tetap menimpa jadwal mingguan; libur/cuti tanpa jam.
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('therapist_leaves', function (Blueprint $t) {
            $t->enum('kind', ['kerja', 'libur', 'cuti'])->change();
            $t->time('start_time')->nullable()->after('kind');
            $t->time('end_time')->nullable()->after('start_time');
        });
    }

    public function down(): void
    {
        DB::table('therapist_leaves')->where('kind', 'kerja')->delete();
        Schema::table('therapist_leaves', function (Blueprint $t) {
            $t->dropColumn(['start_time', 'end_time']);
            $t->enum('kind', ['libur', 'cuti'])->change();
        });
    }
};
