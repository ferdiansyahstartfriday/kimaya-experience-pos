<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Akun login member di etalase. Satu customer paling banyak satu akun; datanya (poin, voucher, pesanan) tetap di customer,
        // jadi akun hanya "kunci masuk". password NULL = akun hanya lewat Google. cascade: customer dihapus/digabung, akunnya ikut.
        Schema::create('member_accounts', function (Blueprint $t) {
            $t->id();
            $t->foreignId('customer_id')->unique()->constrained('customers')->cascadeOnDelete();
            $t->string('email')->unique();
            $t->string('password')->nullable();
            $t->string('google_id', 40)->nullable()->unique();
            $t->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('member_accounts');
    }
};
