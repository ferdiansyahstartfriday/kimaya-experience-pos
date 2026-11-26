<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('payment_methods', function (Blueprint $t) {
            $t->id();
            $t->string('name')->unique();
            $t->enum('type', ['cash', 'qris', 'edc', 'transfer', 'voucher', 'point']);
            $t->boolean('is_active')->default(true);
            $t->timestamps();
        });

        // Tanpa baris di tabel ini = berlaku di semua cabang. ponytail: bila satu-satunya cabang pembatas dihapus,
        // metode itu jadi berlaku di semua cabang (jarang terjadi; tambah pengecekan bila perlu).
        Schema::create('payment_method_branches', function (Blueprint $t) {
            $t->foreignId('payment_method_id')->constrained('payment_methods')->cascadeOnDelete();
            $t->foreignId('branch_id')->constrained('branches')->cascadeOnDelete();
            $t->primary(['payment_method_id', 'branch_id']);
        });

        // Metode bawaan sistem: kasir butuh Voucher & Poin (PRD M6, M14), jadi ada di semua lingkungan.
        foreach ([['Tunai', 'cash'], ['QRIS', 'qris'], ['Voucher', 'voucher'], ['Poin', 'point']] as [$name, $type]) {
            DB::table('payment_methods')->insert(['name' => $name, 'type' => $type, 'created_at' => now(), 'updated_at' => now()]);
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('payment_method_branches');
        Schema::dropIfExists('payment_methods');
    }
};
