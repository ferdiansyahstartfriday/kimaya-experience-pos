<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

// E-Gift Compliment: voucher gratis untuk customer, isinya saldo (type gift) atau 1x treatment (type free_treatment).
// Tidak pernah dijual (kasir & toko online); diterbitkan Admin atau CS dari halaman Customer, alasan wajib.
// Aturan pakai di kasir sama dengan tipe dasarnya, jadi cukup penanda di template (ikut tersalin ke terms kode).
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('voucher_templates', fn (Blueprint $t) => $t->boolean('is_compliment')->default(false)->after('type'));
    }

    public function down(): void
    {
        Schema::table('voucher_templates', fn (Blueprint $t) => $t->dropColumn('is_compliment'));
    }
};
