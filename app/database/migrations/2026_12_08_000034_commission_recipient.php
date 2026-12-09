<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

// Penerima komisi produk (8 Des): terapis (lama) atau CS bertugas. Aturan CS yang cocok menang, terapis tidak dapat.
// Hanya dipakai cakupan product; voucher & Magic Card selalu CS, layanan selalu terapis.
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('commission_rules', function (Blueprint $t) {
            $t->enum('recipient', ['terapis', 'cs'])->default('terapis')->after('scope');
        });
        DB::update("UPDATE commission_rules SET recipient = 'cs' WHERE scope IN ('voucher', 'membership')");
    }

    public function down(): void
    {
        Schema::table('commission_rules', fn (Blueprint $t) => $t->dropColumn('recipient'));
    }
};
