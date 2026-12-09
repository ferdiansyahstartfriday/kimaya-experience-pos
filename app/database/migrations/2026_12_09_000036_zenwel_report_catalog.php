<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

// Katalog laporan ala Zenwel (9 Des): kolom yang dibutuhkan laporan dan riwayat impor Zenwel.
// - sale_items.package_id: baris layanan dari paket (laporan Penjualan berdasarkan paket layanan). Kasir mengisinya mulai sekarang.
// - sale_items.voucher_amount: potongan voucher per baris dari riwayat Zenwel. NULL = POS, laporan membagi voucher faktur secara proporsional.
// - sales.status 'unpaid' + due_on: riwayat Zenwel "Faktur yang belum diselesaikan". POS sendiri tidak membuat faktur unpaid.
// - zenwel_points: poin didapat di Zenwel (laporan Point yang bisa digunakan). Terpisah dari point_ledger supaya saldo member
//   (sudah dimigrasi 30 Nov sebagai satu baris 'migration') tidak terhitung dua kali.
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('sale_items', function (Blueprint $t) {
            $t->foreignId('package_id')->nullable()->after('item_id')->constrained('service_packages');
            $t->unsignedBigInteger('voucher_amount')->nullable()->after('net_amount');
        });
        DB::statement("ALTER TABLE sales MODIFY status ENUM('completed', 'void', 'unpaid') NOT NULL DEFAULT 'completed'");
        Schema::table('sales', fn (Blueprint $t) => $t->date('due_on')->nullable()->after('sold_at'));

        Schema::create('zenwel_points', function (Blueprint $t) {
            $t->id();
            $t->foreignId('customer_id')->constrained('customers');
            $t->foreignId('sale_id')->nullable()->constrained('sales');
            $t->enum('status', ['earned', 'refund']);
            $t->integer('points');
            $t->dateTime('occurred_at');   // UTC
            $t->index(['customer_id', 'occurred_at']);
            $t->index('occurred_at');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('zenwel_points');
        Schema::table('sales', fn (Blueprint $t) => $t->dropColumn('due_on'));
        DB::statement("ALTER TABLE sales MODIFY status ENUM('completed', 'void') NOT NULL DEFAULT 'completed'");
        Schema::table('sale_items', function (Blueprint $t) {
            $t->dropConstrainedForeignId('package_id');
            $t->dropColumn('voucher_amount');
        });
    }
};
