<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;

// Lengkapi katalog: layanan + varian aktif yang ada di cabang mana pun ditambahkan ke cabang outlet yang belum punya.
// Kunci pencocokan: nama layanan (tanpa beda huruf besar/kecil) + durasi varian.
// Harga varian baru diambil dari cabang sumber yang tarifnya paling mirip dengan cabang tujuan (paling banyak harga sama pada varian
// yang sama-sama dimiliki), supaya cabang bertarif tinggi tidak menerima tarif cabang lain. Imbang: cabang dengan id terkecil.
// Yang sudah aktif tidak pernah diubah. Layanan/varian NONAKTIF dengan nama+durasi sama (mis. riwayat Zenwel) diaktifkan ulang dan
// harganya mengikuti sumber. Bahan layanan baru disalin dari sumber. Aman diulang (hasil kedua = tidak ada perubahan).
class LayananLengkapi extends Command
{
    protected $signature = 'layanan:lengkapi {--dry-run : hitung dan tulis laporan tanpa menyimpan} {--kecuali=TEST : kode cabang yang dilewati, pisah koma} {--lewati= : potongan nama layanan yang tidak disebar, pisah koma (mis. "(New Customer)")}';

    protected $description = 'Lengkapi layanan dan varian semua cabang outlet dari gabungan katalog (tidak menimpa harga yang ada)';

    public function handle(): int
    {
        $kecuali = array_filter(array_map('trim', explode(',', (string) $this->option('kecuali'))));
        $cab = collect(DB::select("SELECT id, code FROM branches WHERE kind = 'outlet' ORDER BY id"))->reject(fn ($b) => in_array($b->code, $kecuali, true))->values();
        if ($cab->count() < 2) {
            $this->error('Butuh minimal 2 cabang outlet.');

            return self::FAILURE;
        }
        $lewatiNama = array_filter(array_map(fn ($p) => mb_strtolower(trim($p)), explode(',', (string) $this->option('lewati'))));
        $kode = $cab->pluck('code', 'id')->all();
        $ids = implode(',', array_keys($kode));

        // katalog[cabang][nama kecil] = layanan + var[durasi]; aktif[cabang]["nama|durasi"] = harga (layanan DAN varian aktif)
        $kat = [];
        foreach (DB::select("SELECT id, branch_id, category_id, name, is_active FROM services WHERE branch_id IN ($ids)") as $s) {
            $kat[$s->branch_id][mb_strtolower($s->name)] = ['id' => (int) $s->id, 'cat' => (int) $s->category_id, 'nama' => $s->name, 'aktif' => (int) $s->is_active, 'var' => []];
        }
        foreach (DB::select("SELECT v.id, v.name, v.duration_min, v.base_price, v.is_active, s.branch_id, s.name AS sname FROM service_variants v JOIN services s ON s.id = v.service_id WHERE s.branch_id IN ($ids)") as $v) {
            $kat[$v->branch_id][mb_strtolower($v->sname)]['var'][(int) $v->duration_min] = ['id' => (int) $v->id, 'nama' => $v->name, 'harga' => (int) $v->base_price, 'aktif' => (int) $v->is_active];
        }
        $aktif = [];
        $ada = [];   // ada["nama|durasi"][cabang] = harga
        foreach ($kat as $b => $layanan) {
            foreach ($layanan as $n => $s) {
                if (collect($lewatiNama)->contains(fn ($p) => str_contains($n, $p))) {
                    continue;   // dikecualikan: tidak ikut gabungan dan tidak disebar
                }
                foreach ($s['aktif'] ? $s['var'] : [] as $d => $v) {
                    if ($v['aktif']) {
                        $aktif[$b]["$n|$d"] = $v['harga'];
                        $ada["$n|$d"][$b] = $v['harga'];
                    }
                }
            }
        }
        ksort($ada);

        $stat = array_fill_keys(array_values($kode), ['layanan_baru' => 0, 'layanan_aktif_lagi' => 0, 'varian_baru' => 0, 'varian_aktif_lagi' => 0]);
        $csv = [];
        $lewat = [];
        $mirip = fn (int $t, int $s) => count(array_filter($aktif[$t] ?? [], fn ($h, $k) => ($aktif[$s][$k] ?? null) === $h, ARRAY_FILTER_USE_BOTH));

        DB::beginTransaction();
        try {
            foreach (array_keys($kode) as $t) {
                foreach ($ada as $k => $punya) {
                    if (isset($aktif[$t][$k])) {
                        continue;
                    }
                    [$nama, $dur] = explode('|', $k);
                    $dur = (int) $dur;
                    $sumber = array_keys($punya);
                    usort($sumber, fn ($a, $b) => [$mirip($t, $b), $a] <=> [$mirip($t, $a), $b]);   // paling mirip dulu, lalu id kecil
                    $s = $sumber[0];
                    $src = $kat[$s][$nama];
                    $sv = $src['var'][$dur];
                    $c = $kode[$t];

                    if (! isset($kat[$t][$nama])) {
                        $baru = DB::table('services')->insertGetId(['branch_id' => $t, 'category_id' => $src['cat'], 'name' => $src['nama'], 'is_active' => 1, 'created_at' => now(), 'updated_at' => now()]);
                        $kat[$t][$nama] = ['id' => $baru, 'cat' => $src['cat'], 'nama' => $src['nama'], 'aktif' => 1, 'var' => []];
                        $this->bahan($src['id'], $baru);
                        $stat[$c]['layanan_baru']++;
                    } elseif (! $kat[$t][$nama]['aktif']) {
                        DB::update('UPDATE services SET is_active = 1, updated_at = NOW() WHERE id = ?', [$kat[$t][$nama]['id']]);
                        $kat[$t][$nama]['aktif'] = 1;
                        if (! DB::selectOne('SELECT 1 AS x FROM service_materials WHERE service_id = ?', [$kat[$t][$nama]['id']])) {
                            $this->bahan($src['id'], $kat[$t][$nama]['id']);
                        }
                        $stat[$c]['layanan_aktif_lagi']++;
                    }

                    $ada_v = $kat[$t][$nama]['var'][$dur] ?? null;
                    if ($ada_v) {
                        DB::update('UPDATE service_variants SET is_active = 1, base_price = ?, updated_at = NOW() WHERE id = ?', [$sv['harga'], $ada_v['id']]);
                        $stat[$c]['varian_aktif_lagi']++;
                        $aksi = 'varian diaktifkan ulang';
                    } else {
                        if (collect($kat[$t][$nama]['var'])->contains(fn ($v) => $v['nama'] === $sv['nama'])) {
                            $lewat[] = "$c: {$src['nama']} $dur menit dilewati (nama varian '{$sv['nama']}' sudah dipakai varian lain)";

                            continue;
                        }
                        $vid = DB::table('service_variants')->insertGetId(['service_id' => $kat[$t][$nama]['id'], 'name' => $sv['nama'], 'duration_min' => $dur, 'base_price' => $sv['harga'], 'is_active' => 1, 'created_at' => now(), 'updated_at' => now()]);
                        $kat[$t][$nama]['var'][$dur] = ['id' => $vid, 'nama' => $sv['nama'], 'harga' => $sv['harga'], 'aktif' => 1];
                        $stat[$c]['varian_baru']++;
                        $aksi = 'varian baru';
                    }
                    $csv[] = [$c, $src['nama'], $dur, $sv['harga'], $kode[$s], count($punya), $aksi];
                }
            }
        } catch (\Throwable $e) {
            DB::rollBack();
            $this->error($e->getMessage());

            return self::FAILURE;
        }
        $this->option('dry-run') ? DB::rollBack() : DB::commit();

        $this->table(['Cabang', 'Layanan baru', 'Layanan diaktifkan lagi', 'Varian baru', 'Varian diaktifkan lagi'], collect($stat)->map(fn ($s, $c) => [$c, ...array_values($s)])->values()->all());
        $tunggal = array_filter($csv, fn ($r) => $r[5] === 1);
        if ($tunggal) {
            $this->line('Hanya ada di 1 cabang (ikut disebar ke cabang lain):');
            foreach (array_unique(array_map(fn ($r) => "  {$r[1]} {$r[2]} menit, asal {$r[4]}, Rp ".number_format($r[3], 0, ',', '.'), $tunggal)) as $l) {
                $this->line($l);
            }
        }
        foreach ($lewat as $l) {
            $this->warn($l);
        }
        $file = storage_path('app/layanan-lengkapi-'.now()->format('Ymd-His').'.csv');
        $h = fopen($file, 'w');
        fputcsv($h, ['cabang', 'layanan', 'durasi', 'harga', 'sumber', 'jumlah_cabang_asal', 'aksi'], ';');
        foreach ($csv as $r) {
            fputcsv($h, $r, ';');
        }
        fclose($h);
        $this->info(($this->option('dry-run') ? 'DRY-RUN (tidak disimpan). ' : 'Tersimpan. ')."Rincian: $file");

        return self::SUCCESS;
    }

    private function bahan(int $dari, int $ke): void
    {
        DB::insert('INSERT INTO service_materials (service_id, product_id, qty, is_choice, choice_group) SELECT ?, product_id, qty, is_choice, choice_group FROM service_materials WHERE service_id = ?', [$ke, $dari]);
    }
}
