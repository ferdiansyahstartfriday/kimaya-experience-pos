<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;

// Hasil perbandingan layanan:banding (11 Des 2026), keputusan user: samakan dengan buku menu.
// Idempotent: aman dijalankan ulang, tidak mengubah baris aktif yang sudah benar.
class LayananSelaraskanMenu extends Command
{
    protected $signature = 'layanan:selaraskan-menu {--dry-run : tampilkan saja, tidak disimpan}';

    protected $description = 'Tambah add-on kuku + Mask By La Palm di Aceh, ganti nama Cleaning di Surabaya, tambah pilihan Creambath All Hair Type';

    // [nama, menit, harga] menurut buku menu Aceh
    private const ACEH = [
        ['Accessories Nail 1', 15, 5000],
        ['Accessories Nail 2', 15, 10000],
        ['Ombre / French', 15, 10000],
        ['Marble', 15, 5000],
        ['Mask By La Palm', 60, 130000],
        ['Nail Art 250.000', 90, 250000],   // menu: Nail Art 200-250rb; aplikasi menolak 2 varian semenit, jadi layanan terpisah
    ];

    public function handle(): int
    {
        DB::beginTransaction();

        $this->aceh();
        $this->surabaya();
        $this->creambath();

        $this->option('dry-run') ? DB::rollBack() : DB::commit();
        $this->info($this->option('dry-run') ? 'DRY-RUN (tidak disimpan).' : 'Tersimpan.');

        return self::SUCCESS;
    }

    private function aceh(): void
    {
        $cab = DB::selectOne("SELECT id FROM branches WHERE code = 'KMYACH'");
        $kat = $cab ? DB::selectOne("SELECT category_id AS id FROM services WHERE branch_id = ? AND name = 'Remove Nail Art' AND is_active = 1", [$cab->id]) : null;
        if (! $kat) {
            $this->warn('Aceh: cabang atau layanan acuan "Remove Nail Art" tidak ditemukan, dilewati.');

            return;
        }
        foreach (self::ACEH as [$nama, $menit, $harga]) {
            $s = DB::selectOne('SELECT id, is_active FROM services WHERE branch_id = ? AND name = ?', [$cab->id, $nama]);
            if ($s) {
                $this->line("Aceh: $nama sudah ada".($s->is_active ? '.' : ' (nonaktif, tidak diubah).'));

                continue;
            }
            $id = DB::table('services')->insertGetId(['branch_id' => $cab->id, 'category_id' => $kat->id, 'name' => $nama, 'is_active' => 1, 'created_at' => now(), 'updated_at' => now()]);
            DB::table('service_variants')->insert(['service_id' => $id, 'name' => "$nama $menit menit", 'duration_min' => $menit, 'base_price' => $harga, 'is_active' => 1, 'created_at' => now(), 'updated_at' => now()]);
            $this->info("Aceh: + $nama $menit mnt Rp".number_format($harga, 0, ',', '.'));
        }
    }

    private function surabaya(): void
    {
        $cab = DB::selectOne("SELECT id FROM branches WHERE code = 'KMYSBY'");
        $s = $cab ? DB::selectOne("SELECT id FROM services WHERE branch_id = ? AND name = 'Gel Polish + Cleaning'", [$cab->id]) : null;
        if (! $s) {
            $this->line('Surabaya: "Gel Polish + Cleaning" tidak ada (mungkin sudah diganti).');

            return;
        }
        if (DB::selectOne("SELECT 1 AS x FROM services WHERE branch_id = ? AND name = 'Gel Polish + Cleansing'", [$cab->id])) {
            $this->warn('Surabaya: "Gel Polish + Cleansing" sudah ada, nama tidak diganti.');

            return;
        }
        DB::update("UPDATE services SET name = 'Gel Polish + Cleansing', updated_at = NOW() WHERE id = ?", [$s->id]);
        DB::update("UPDATE service_variants SET name = REPLACE(name, 'Cleaning', 'Cleansing'), updated_at = NOW() WHERE service_id = ?", [$s->id]);
        $this->info('Surabaya: "Gel Polish + Cleaning" -> "Gel Polish + Cleansing"');
    }

    // produk baru disalin dari Creambath Kiwi, lalu jadi pilihan di tiap Hair Creambath yang sudah memilih Kiwi
    private function creambath(): void
    {
        $kiwi = DB::selectOne("SELECT id FROM products WHERE name = 'Creambath Kiwi'");
        if (! $kiwi) {
            $this->warn('Creambath: produk "Creambath Kiwi" tidak ada, dilewati.');

            return;
        }
        $p = DB::selectOne("SELECT id FROM products WHERE name = 'Creambath All Hair Type'");
        if (! $p) {
            DB::insert("INSERT INTO products (sku, name, unit, price, cost, is_sellable, min_stock, is_active, created_at, updated_at) SELECT 'CB-ALLHAIR', 'Creambath All Hair Type', unit, price, cost, is_sellable, min_stock, 1, NOW(), NOW() FROM products WHERE id = ?", [$kiwi->id]);
            $p = DB::selectOne("SELECT id FROM products WHERE name = 'Creambath All Hair Type'");
            $this->info('Creambath: + produk "Creambath All Hair Type"');
        }
        $n = DB::affectingStatement('INSERT IGNORE INTO service_materials (service_id, product_id, qty, is_choice, choice_group) SELECT service_id, ?, qty, 1, choice_group FROM service_materials WHERE product_id = ? AND is_choice = 1', [$p->id, $kiwi->id]);
        $this->info("Creambath: pilihan All Hair Type ditambahkan ke $n layanan.");
    }
}
