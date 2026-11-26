<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Satu database customer untuk semua cabang. phone NULL hanya untuk hasil migrasi Zenwel tanpa nomor (unik, NULL boleh banyak).
        Schema::create('customers', function (Blueprint $t) {
            $t->id();
            $t->string('name');
            $t->string('phone', 20)->nullable()->unique();
            $t->enum('gender', ['F', 'M'])->nullable();
            $t->date('birth_date')->nullable();
            $t->string('email')->nullable();
            $t->string('address')->nullable();
            $t->text('notes')->nullable();
            $t->string('member_id', 30)->nullable()->unique();   // NULL = bukan member
            $t->dateTime('member_since')->nullable();
            $t->unsignedBigInteger('member_sale_id')->nullable(); // faktur penjualan Magic Card; FK menyusul bersama tabel sales
            // ringkasan riwayat Zenwel (transaksi lama tidak dimigrasi)
            $t->string('zenwel_id', 30)->nullable()->index();
            $t->unsignedInteger('zenwel_visits')->default(0);
            $t->unsignedInteger('zenwel_no_shows')->default(0);
            $t->unsignedBigInteger('zenwel_total_sales')->default(0);
            $t->dateTime('zenwel_last_visit_at')->nullable();
            $t->timestamps();
            $t->index('name');
        });

        // Ledger poin: saldo = SUM(points). Tanpa cascade: customer yang punya riwayat poin tidak bisa dihapus.
        Schema::create('point_ledger', function (Blueprint $t) {
            $t->id();
            $t->foreignId('customer_id')->constrained('customers');
            $t->enum('type', ['earn', 'redeem', 'void', 'adjust', 'migration']);
            $t->integer('points');                                // bertanda
            $t->unsignedBigInteger('sale_id')->nullable();        // FK menyusul bersama tabel sales
            $t->foreignId('user_id')->nullable()->constrained('users');
            $t->string('note')->nullable();
            $t->dateTime('created_at');
            $t->index('customer_id');
        });

        // Klaim free treatment ulang tahun: satu per customer per tahun ulang tahun.
        Schema::create('birthday_claims', function (Blueprint $t) {
            $t->foreignId('customer_id')->constrained('customers');
            $t->unsignedSmallInteger('year');
            $t->unsignedBigInteger('sale_id')->nullable();
            $t->primary(['customer_id', 'year']);
        });

        // Jejak tindakan sensitif (void, refund, poin manual, hapus/gabung customer, ...). Ditulis lewat App\Support\Audit.
        Schema::create('audit_logs', function (Blueprint $t) {
            $t->id();
            $t->foreignId('user_id')->nullable()->constrained('users');
            $t->string('action');
            $t->string('table_name');
            $t->unsignedBigInteger('record_id')->nullable();
            $t->json('old_values')->nullable();
            $t->json('new_values')->nullable();
            $t->dateTime('created_at');
            $t->index(['table_name', 'record_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('audit_logs');
        Schema::dropIfExists('birthday_claims');
        Schema::dropIfExists('point_ledger');
        Schema::dropIfExists('customers');
    }
};
