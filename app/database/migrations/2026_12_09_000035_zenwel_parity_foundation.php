<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

// Fondasi kecocokan Zenwel (9 Des):
// - origin: 'zenwel' = riwayat hasil impor Zenwel. Ikut semua laporan, tapi terkunci (tidak bisa void/refund/koreksi, tidak ikut settlement,
//   tidak menambah agregat customer karena customers.zenwel_* sudah berisi angka Zenwel).
// - tip terapis per faktur (Zenwel: Tips dikumpulkan / Tip berdasarkan staff). Tip dibayar bersama tagihan, di luar grand_total.
// - kehadiran staf (clock-in/out dicatat CS, staf tidak punya akun) dan kas masuk/keluar laci (ikut total sistem Tunai di settlement).
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('sales', function (Blueprint $t) {
            $t->enum('origin', ['pos', 'zenwel'])->default('pos')->after('channel');
            $t->unsignedBigInteger('tip_total')->default(0)->after('grand_total');
        });
        Schema::table('appointments', fn (Blueprint $t) => $t->enum('origin', ['pos', 'zenwel'])->default('pos')->after('source'));

        // total sistem Tunai = tunai penjualan + kas masuk - kas keluar, bisa negatif bila kas keluar lebih besar
        Schema::table('settlement_lines', fn (Blueprint $t) => $t->bigInteger('system_total')->change());

        Schema::create('sale_tips', function (Blueprint $t) {
            $t->id();
            $t->foreignId('sale_id')->constrained('sales');
            $t->foreignId('therapist_id')->constrained('therapists');
            $t->unsignedBigInteger('amount');
            $t->index('sale_id');
            $t->index('therapist_id');
        });

        Schema::create('staff_attendances', function (Blueprint $t) {
            $t->id();
            $t->foreignId('therapist_id')->constrained('therapists');
            $t->foreignId('branch_id')->constrained('branches');
            $t->date('work_date');                       // tanggal kerja WIB
            $t->time('shift_start')->nullable();         // snapshot jadwal hari itu; NULL = tidak terjadwal
            $t->time('shift_end')->nullable();
            $t->dateTime('clock_in')->nullable();        // UTC
            $t->dateTime('clock_out')->nullable();       // UTC
            $t->string('note')->nullable();
            $t->enum('origin', ['pos', 'zenwel'])->default('pos');
            $t->foreignId('updated_by')->nullable()->constrained('users');
            $t->timestamps();
            $t->unique(['therapist_id', 'work_date']);
            $t->index(['branch_id', 'work_date']);
        });

        Schema::create('cash_movements', function (Blueprint $t) {
            $t->id();
            $t->foreignId('branch_id')->constrained('branches');
            $t->enum('type', ['in', 'out']);
            $t->unsignedBigInteger('amount');
            $t->string('description');
            $t->dateTime('occurred_at');                 // UTC
            $t->enum('origin', ['pos', 'zenwel'])->default('pos');
            $t->foreignId('user_id')->nullable()->constrained('users');
            $t->timestamps();
            $t->index(['branch_id', 'occurred_at']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('cash_movements');
        Schema::dropIfExists('staff_attendances');
        Schema::dropIfExists('sale_tips');
        Schema::table('settlement_lines', fn (Blueprint $t) => $t->unsignedBigInteger('system_total')->change());
        Schema::table('appointments', fn (Blueprint $t) => $t->dropColumn('origin'));
        Schema::table('sales', fn (Blueprint $t) => $t->dropColumn(['origin', 'tip_total']));
    }
};
