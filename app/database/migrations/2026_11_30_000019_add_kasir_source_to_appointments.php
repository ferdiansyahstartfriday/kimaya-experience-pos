<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

// Agenda yang dibuat otomatis dari pembayaran kasir diberi sumber sendiri, supaya void faktur bisa membatalkannya
// (agenda dari sumber lain tetap kembali ke status Hadir seperti semula).
return new class extends Migration
{
    public function up(): void
    {
        DB::statement("ALTER TABLE appointments MODIFY source ENUM('walk_in','phone','wa','other','kasir') NOT NULL DEFAULT 'walk_in'");
    }

    public function down(): void
    {
        DB::statement("UPDATE appointments SET source = 'walk_in' WHERE source = 'kasir'");
        DB::statement("ALTER TABLE appointments MODIFY source ENUM('walk_in','phone','wa','other') NOT NULL DEFAULT 'walk_in'");
    }
};
