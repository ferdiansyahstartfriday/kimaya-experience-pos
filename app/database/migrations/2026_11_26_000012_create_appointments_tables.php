<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Penghitung nomor dokumen per awalan (mis. AG-SBY-261124). Dinaikkan atomik lewat App\Support\Nomor.
        Schema::create('sequences', function (Blueprint $t) {
            $t->string('name')->primary();
            $t->unsignedInteger('value');
        });

        // Waktu disimpan UTC. Tidak ada FK ke customers dengan cascade: customer yang punya agenda tidak bisa dihapus.
        Schema::create('appointments', function (Blueprint $t) {
            $t->id();
            $t->string('number', 30)->unique();                       // AG-SBY-261124-0018
            $t->foreignId('branch_id')->constrained('branches');
            $t->foreignId('customer_id')->constrained('customers');
            $t->dateTime('start_at');                                 // = mulai item pertama
            $t->enum('status', ['booked', 'arrived', 'in_progress', 'done', 'cancelled', 'no_show'])->default('booked');
            $t->enum('source', ['walk_in', 'phone', 'wa', 'other'])->default('walk_in');
            $t->text('notes')->nullable();
            $t->foreignId('cancel_reason_id')->nullable()->constrained('cancellation_reasons');
            $t->foreignId('cancelled_by')->nullable()->constrained('users');
            $t->dateTime('confirmation_sent_at')->nullable();
            $t->dateTime('reminder_sent_at')->nullable();
            $t->foreignId('created_by')->constrained('users');
            $t->timestamps();
            $t->index(['branch_id', 'start_at']);
            $t->index('customer_id');
        });

        // Satu baris per layanan; terapis per layanan; layanan berurutan (mulai item berikutnya = selesai item sebelumnya).
        Schema::create('appointment_items', function (Blueprint $t) {
            $t->id();
            $t->foreignId('appointment_id')->constrained('appointments')->cascadeOnDelete();
            $t->foreignId('variant_id')->constrained('service_variants');
            $t->foreignId('therapist_id')->constrained('therapists');
            $t->json('options')->nullable();                          // pilihan produk: [{group_id, product_id}]
            $t->dateTime('start_at');
            $t->dateTime('end_at');
            $t->index(['therapist_id', 'start_at']);
        });

        // Riwayat status (Dipesan, Hadir, Dikerjakan, ...) lengkap dengan siapa dan kapan, untuk detail agenda.
        Schema::create('appointment_logs', function (Blueprint $t) {
            $t->id();
            $t->foreignId('appointment_id')->constrained('appointments')->cascadeOnDelete();
            $t->enum('status', ['booked', 'arrived', 'in_progress', 'done', 'cancelled', 'no_show']);
            $t->foreignId('user_id')->nullable()->constrained('users');
            $t->dateTime('created_at');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('appointment_logs');
        Schema::dropIfExists('appointment_items');
        Schema::dropIfExists('appointments');
        Schema::dropIfExists('sequences');
    }
};
