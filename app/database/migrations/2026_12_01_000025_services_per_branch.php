<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

// Layanan jadi milik satu cabang (tiap cabang punya daftar layanan, durasi, harga, bahan, dan paket sendiri).
// Data lama dipindah ke cabang Surabaya; harga & status khusus Surabaya dilipat ke durasinya, tabel harga per cabang dihapus.
return new class extends Migration
{
    public function up(): void
    {
        $adaData = DB::table('services')->exists() || DB::table('service_packages')->exists();
        $cabang = DB::table('branches')->where('kind', 'outlet')->where('name', 'like', '%Surabaya%')->orderBy('id')->value('id')
            ?? DB::table('branches')->where('kind', 'outlet')->orderBy('id')->value('id');
        if ($adaData && ! $cabang) {
            throw new RuntimeException('Ada layanan tapi belum ada cabang outlet untuk menampungnya.');
        }

        Schema::table('services', fn (Blueprint $t) => $t->foreignId('branch_id')->nullable()->after('id')->constrained('branches'));
        Schema::table('service_packages', fn (Blueprint $t) => $t->foreignId('branch_id')->nullable()->after('id')->constrained('branches'));

        if ($adaData) {
            DB::update('UPDATE services SET branch_id = ?', [$cabang]);
            DB::update('UPDATE service_packages SET branch_id = ?', [$cabang]);
            // harga/nonaktif khusus Surabaya jadi data durasinya; pengaturan cabang lain ikut hilang (cabang lain mulai kosong)
            DB::update('UPDATE service_variants v JOIN variant_branch_prices p ON p.variant_id = v.id AND p.branch_id = ?
                SET v.base_price = COALESCE(p.price, v.base_price), v.is_active = v.is_active AND p.is_available', [$cabang]);
        }
        Schema::dropIfExists('variant_branch_prices');

        // nama unik per cabang (Surabaya dan Malang boleh sama-sama punya "Balinese Massage")
        DB::statement('ALTER TABLE services MODIFY branch_id BIGINT UNSIGNED NOT NULL');
        DB::statement('ALTER TABLE service_packages MODIFY branch_id BIGINT UNSIGNED NOT NULL');
        Schema::table('services', function (Blueprint $t) {
            $t->unique(['branch_id', 'name']);
            $t->dropUnique(['name']);
        });
        Schema::table('service_packages', function (Blueprint $t) {
            $t->unique(['branch_id', 'name']);
            $t->dropUnique(['name']);
        });
    }

    // Kembali ke katalog global: harga durasi tetap (jadi harga dasar), tabel harga cabang dibuat kosong.
    // Gagal bila ada nama layanan/paket yang sama di dua cabang; hapus atau ganti nama dulu.
    public function down(): void
    {
        foreach (['services', 'service_packages'] as $tabel) {
            Schema::table($tabel, function (Blueprint $t) {
                $t->dropForeign(['branch_id']);
                $t->dropUnique(['branch_id', 'name']);
                $t->dropColumn('branch_id');
                $t->unique('name');
            });
        }
        Schema::create('variant_branch_prices', function (Blueprint $t) {
            $t->foreignId('variant_id')->constrained('service_variants')->cascadeOnDelete();
            $t->foreignId('branch_id')->constrained('branches')->cascadeOnDelete();
            $t->unsignedBigInteger('price')->nullable();
            $t->boolean('is_available')->default(true);
            $t->primary(['variant_id', 'branch_id']);
        });
    }
};
