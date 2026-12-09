<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

// Fondasi kecocokan Zenwel (9 Des):
// - origin: 'zenwel' = riwayat hasil impor Zenwel. Ikut semua laporan, tapi terkunci (tidak bisa void/refund/koreksi, tidak ikut settlement,
//   tidak menambah agregat customer karena customers.zenwel_* sudah berisi angka Zenwel).
// - tip terapis per faktur (Zenwel: Tips dikumpulkan / Tip berdasarkan staff). Tip dibayar bersama tagihan, di luar grand_total.
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('sales', function (Blueprint $t) {
            $t->enum('origin', ['pos', 'zenwel'])->default('pos')->after('channel');
            $t->unsignedBigInteger('tip_total')->default(0)->after('grand_total');
        });
        Schema::table('appointments', fn (Blueprint $t) => $t->enum('origin', ['pos', 'zenwel'])->default('pos')->after('source'));

        Schema::create('sale_tips', function (Blueprint $t) {
            $t->id();
            $t->foreignId('sale_id')->constrained('sales');
            $t->foreignId('therapist_id')->constrained('therapists');
            $t->unsignedBigInteger('amount');
            $t->index('sale_id');
            $t->index('therapist_id');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('sale_tips');
        Schema::table('appointments', fn (Blueprint $t) => $t->dropColumn('origin'));
        Schema::table('sales', fn (Blueprint $t) => $t->dropColumn(['origin', 'tip_total']));
    }
};
