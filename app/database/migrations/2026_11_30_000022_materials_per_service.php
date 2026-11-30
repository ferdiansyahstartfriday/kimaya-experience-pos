<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

// Keputusan user 30 Nov:
// 1. Bahan menempel ke LAYANAN (bukan per durasi, bukan per cabang): satu qty per bahan, berlaku di semua cabang,
//    stok dipotong di cabang transaksi. 1 bahan = otomatis terpotong, 2+ bahan = CS memilih satu di kasir.
//    Data lama dilebur: satu baris per layanan + produk (baris dengan id terkecil dipertahankan).
// 2. Durasi tanpa nama isian: nama dibentuk otomatis "<layanan> <menit> menit" (dipakai daftar agenda/komisi/laporan).
//    Unik (service_id, name) dibuang karena data lama bisa punya dua durasi bermenit sama; aplikasi menolak menit ganda untuk data baru.
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('service_materials', fn (Blueprint $t) => $t->foreignId('service_id')->nullable()->after('id')->constrained('services')->cascadeOnDelete());
        DB::statement('UPDATE service_materials m JOIN service_variants v ON v.id = m.variant_id SET m.service_id = v.service_id');
        DB::statement('DELETE m FROM service_materials m JOIN service_materials k ON k.service_id = m.service_id AND k.product_id = m.product_id AND k.id < m.id');
        Schema::table('service_materials', function (Blueprint $t) {
            $t->dropForeign(['variant_id']);
            $t->dropForeign(['branch_id']);
            $t->dropUnique(['variant_id', 'branch_id', 'product_id']);
            $t->dropColumn(['variant_id', 'branch_id']);
            $t->unique(['service_id', 'product_id']);
        });
        DB::statement('ALTER TABLE service_materials MODIFY service_id BIGINT UNSIGNED NOT NULL');

        Schema::table('service_variants', function (Blueprint $t) {
            $t->index('service_id');   // pengganti indeks unik di bawah yang selama ini dipakai foreign key service_id
            $t->dropUnique(['service_id', 'name']);
        });
        DB::statement("UPDATE service_variants v JOIN services s ON s.id = v.service_id SET v.name = CONCAT(s.name, ' ', v.duration_min, ' menit')");
    }

    // Struktur dikembalikan, isi resep tidak (per durasi/cabang tidak bisa dibentuk ulang dari data per layanan).
    public function down(): void
    {
        DB::table('service_materials')->delete();
        Schema::table('service_materials', function (Blueprint $t) {
            $t->dropForeign(['service_id']);
            $t->dropUnique(['service_id', 'product_id']);
            $t->dropColumn('service_id');
            $t->foreignId('variant_id')->after('id')->constrained('service_variants')->cascadeOnDelete();
            $t->foreignId('branch_id')->after('variant_id')->constrained('branches')->cascadeOnDelete();
            $t->unique(['variant_id', 'branch_id', 'product_id']);
        });
    }
};
