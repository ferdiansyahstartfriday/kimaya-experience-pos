<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Terapis tidak login; komisi dan agenda tercatat atas namanya, jadi tidak dihapus, hanya dinonaktifkan.
        Schema::create('therapists', function (Blueprint $t) {
            $t->id();
            $t->foreignId('branch_id')->constrained('branches');
            $t->string('name');
            $t->string('phone', 30)->nullable();
            $t->boolean('is_active')->default(true);
            $t->timestamps();
        });

        // Satu baris per hari kerja (weekday ISO: 1 = Senin ... 7 = Minggu). Tanpa baris = libur rutin.
        Schema::create('therapist_schedules', function (Blueprint $t) {
            $t->foreignId('therapist_id')->constrained('therapists')->cascadeOnDelete();
            $t->unsignedTinyInteger('weekday');
            $t->time('start_time');
            $t->time('end_time');
            $t->primary(['therapist_id', 'weekday']);
        });

        // Libur / cuti per tanggal (menimpa jadwal mingguan)
        Schema::create('therapist_leaves', function (Blueprint $t) {
            $t->foreignId('therapist_id')->constrained('therapists')->cascadeOnDelete();
            $t->date('date');
            $t->enum('kind', ['libur', 'cuti']);
            $t->string('reason')->nullable();
            $t->primary(['therapist_id', 'date']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('therapist_leaves');
        Schema::dropIfExists('therapist_schedules');
        Schema::dropIfExists('therapists');
    }
};
