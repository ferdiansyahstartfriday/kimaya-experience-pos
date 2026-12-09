<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

// Lapisan 1 impor Zenwel: satu tabel staging mentah (raw_*) per jenis laporan, semua kolom TEXT apa adanya dari CSV.
// Definisi tabel dibaca dari config/zenwel.php (digenerate dari header CSV Zenwel). Arsip: jangan diubah setelah dimuat.
// Idempotent: (branch, source_file, row_no) unik, memuat ulang file yang sama menimpa barisnya, bukan menggandakan.
return new class extends Migration
{
    public function up(): void
    {
        foreach (config('zenwel.laporan') as $tabel => $d) {
            Schema::create($tabel, function (Blueprint $t) use ($d) {
                $t->id();
                $t->string('branch', 60);                // nama folder cabang, mis. "kimaya surabaya"
                $t->string('source_file', 160);          // nama file CSV asal
                $t->unsignedInteger('row_no');           // nomor baris data di file (setelah header)
                $t->timestamp('imported_at')->useCurrent();
                foreach ($d['kolom'] as $k) {
                    $t->text($k)->nullable();
                }
                $t->unique(['branch', 'source_file', 'row_no'], 'uq_sumber');   // nama pendek: batas 64 karakter
            });
        }

        // Nama lokasi di Zenwel (mis. "Kimaya SPA Surabaya") -> cabang POS. Cabang baru cukup diisi di sini, tanpa ubah kode.
        Schema::table('branches', fn (Blueprint $t) => $t->string('zenwel_name', 120)->nullable()->unique()->after('name'));

        // Poin Zenwel tidak punya id; kunci sumber = hash (cabang, tanggal, faktur, pelanggan, status) supaya impor ulang tidak menggandakan.
        Schema::table('zenwel_points', fn (Blueprint $t) => $t->char('source_key', 40)->nullable()->unique()->after('occurred_at'));
    }

    public function down(): void
    {
        Schema::table('zenwel_points', function (Blueprint $t) {
            $t->dropUnique(['source_key']);
            $t->dropColumn('source_key');
        });
        Schema::table('branches', function (Blueprint $t) {
            $t->dropUnique(['zenwel_name']);
            $t->dropColumn('zenwel_name');
        });
        foreach (array_reverse(array_keys(config('zenwel.laporan'))) as $tabel) {
            Schema::dropIfExists($tabel);
        }
    }
};
