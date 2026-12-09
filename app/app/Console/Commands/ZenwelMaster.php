<?php

namespace App\Console\Commands;

use App\Support\Zenwel\Norm;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;

// Pembaruan data induk dari ekspor Zenwel: pelanggan (halaman Customers) dan staf (halaman Staffs). Aman diulang.
// Pelanggan: dicocokkan lewat ID Zenwel, lalu HP. Berlaku untuk semua cabang (branch_id kosong). Bukan member Kimaya Reserve (member_id tidak diisi).
// Poin: pelanggan baru dapat saldo awal (type migration); pelanggan lama dengan --lama=<ekspor sebelumnya> dapat penyesuaian sebesar selisih.
class ZenwelMaster extends Command
{
    protected $signature = 'zenwel:master {--pelanggan= : CSV Customers} {--lama= : CSV Customers ekspor sebelumnya (dasar selisih poin)} {--staf= : CSV Staffs} {--cabang= : kode cabang POS untuk staf, mis. SBY} {--dry-run}';

    protected $description = 'Perbarui pelanggan dan staf POS dari ekspor Zenwel (aman diulang; --dry-run = rollback)';

    private array $stat = [];

    public function handle(): int
    {
        DB::beginTransaction();
        try {
            if ($f = $this->option('pelanggan')) {
                $this->pelanggan($this->baca($f), $this->option('lama') ? array_column($this->baca($this->option('lama')), null, 'ID') : []);
            }
            if ($f = $this->option('staf')) {
                $cab = DB::table('branches')->where('code', $this->option('cabang'))->value('id');
                if (! $cab) {
                    throw new \RuntimeException('Isi --cabang dengan kode cabang POS yang ada (mis. SBY).');
                }
                $this->staf($this->baca($f), (int) $cab);
            }
        } catch (\Throwable $e) {
            DB::rollBack();
            $this->error($e->getMessage());

            return self::FAILURE;
        }
        $this->option('dry-run') ? DB::rollBack() : DB::commit();
        foreach ($this->stat as $k => $v) {
            $this->line(sprintf('%-28s %s', $k, is_array($v) ? implode(', ', $v) : $v));
        }
        $this->info($this->option('dry-run') ? 'dry-run: semua perubahan dibatalkan' : 'selesai');

        return self::SUCCESS;
    }

    private function baca(string $path): array
    {
        $h = fopen($path, 'r') ?: throw new \RuntimeException("File tidak bisa dibuka: $path");
        $kepala = array_map(fn ($k) => trim($k, "\xEF\xBB\xBF \t"), fgetcsv($h));
        $rows = [];
        while (($r = fgetcsv($h)) !== false) {
            if (count($r) === count($kepala)) {
                $rows[] = array_combine($kepala, $r);
            }
        }
        fclose($h);

        return $rows;
    }

    private function tambah(string $k, int $n = 1): void
    {
        $this->stat[$k] = ($this->stat[$k] ?? 0) + $n;
    }

    private function pelanggan(array $rows, array $lama): void
    {
        $zid = $telp = [];
        foreach (DB::select('SELECT id, zenwel_id, phone FROM customers WHERE zenwel_id IS NOT NULL OR phone IS NOT NULL') as $c) {
            $c->zenwel_id !== null && $zid[$c->zenwel_id] = (int) $c->id;
            $c->phone !== null && $telp[$c->phone] = [(int) $c->id, $c->zenwel_id];
        }
        foreach (array_chunk($rows, 300) as $paket) {
            foreach ($paket as $r) {
                $id = $this->satuPelanggan($r, $lama[$r['ID']] ?? null, $zid, $telp);
                $zid[trim($r['ID'])] = $id;
            }
        }
    }

    private function satuPelanggan(array $r, ?array $lama, array &$zid, array &$telp): int
    {
        $z = trim($r['ID']);
        $hp = Norm::telp($r['Mobile Number'] ?? null) ?? Norm::telp($r['Telephone'] ?? null);
        $lahir = Norm::tanggal($r['Date of Birth'] ?? null);
        $isi = [
            'gender' => match ($r['Gender'] ?? '') { 'F' => 'F', 'M' => 'M', default => null },
            'birth_date' => $lahir && $lahir > '1900-01-01' ? $lahir : null,
            'email' => filter_var(trim($r['Email'] ?? ''), FILTER_VALIDATE_EMAIL) ?: null,
            'address' => Norm::teks($r['Adress'] ?? $r['Address'] ?? '') ?: null,
        ];
        $agregat = [
            'zenwel_visits' => (int) $r['Appointments'], 'zenwel_no_shows' => (int) $r['No Shows'], 'zenwel_total_sales' => max(0, Norm::uang($r['Total Sales'])),
            'zenwel_last_visit_at' => Norm::utc($r['Last Visit'] ?? null), 'updated_at' => now(),
        ];
        $catatan = trim(implode('. ', array_filter([Norm::teks($r['Note'] ?? ''), ($r['Membership ID'] ?? '') !== '' ? 'Membership Zenwel '.$r['Membership ID'] : null]))) ?: null;
        $poin = (int) round((float) ($r['Loyalty Point'] ?? 0));

        $id = $zid[$z] ?? null;
        if (! $id && $hp && isset($telp[$hp]) && $telp[$hp][1] === null) {
            $id = $telp[$hp][0];   // pelanggan POS bertelepon sama yang belum punya ID Zenwel: dipakai, bukan digandakan
            $this->tambah('pelanggan_digabung');
        }
        if ($id) {
            DB::update('UPDATE customers SET zenwel_id = COALESCE(zenwel_id, ?), zenwel_visits = ?, zenwel_no_shows = ?, zenwel_total_sales = ?, zenwel_last_visit_at = ?, updated_at = ?,
                gender = COALESCE(gender, ?), birth_date = COALESCE(birth_date, ?), email = COALESCE(email, ?), address = COALESCE(address, ?), notes = COALESCE(notes, ?) WHERE id = ?',
                [$z, ...array_values($agregat), ...array_values($isi), $catatan, $id]);
            $this->tambah('pelanggan_diperbarui');
            // selisih poin Zenwel sejak ekspor sebelumnya; satu kali per perubahan (catatan memuat nilai lama dan baru)
            $selisih = $lama === null ? 0 : $poin - (int) round((float) $lama['Loyalty Point']);
            if ($selisih !== 0) {
                $note = "Penyesuaian Loyalty Point Zenwel ({$lama['Loyalty Point']} ke $poin)";
                if (! DB::table('point_ledger')->where('customer_id', $id)->where('note', $note)->exists()) {
                    DB::table('point_ledger')->insert(['customer_id' => $id, 'type' => 'adjust', 'points' => $selisih, 'note' => $note, 'created_at' => now()]);
                    $this->tambah('poin_disesuaikan');
                }
            }
        } else {
            if ($hp && isset($telp[$hp])) {
                $catatan = trim($catatan.'. Telepon Zenwel '.$hp.' dipakai pelanggan lain', '. ');   // nomor asli tetap tercatat supaya bisa dicari manual
                $hp = null;   // telepon sudah dipakai pelanggan lain: kosongkan, jangan menebak
                $this->tambah('telepon_bentrok');
            }
            $id = (int) DB::table('customers')->insertGetId([
                'name' => Norm::teks($r['Name']) ?: 'Tanpa nama', 'phone' => $hp, 'notes' => $catatan, 'branch_id' => null, 'zenwel_id' => $z,
                'created_at' => Norm::utc($r['Added'] ?? null) ?? now(), ...$isi, ...$agregat,
            ]);
            $this->tambah('pelanggan_baru');
            if ($poin > 0) {
                DB::table('point_ledger')->insert(['customer_id' => $id, 'type' => 'migration', 'points' => $poin, 'note' => 'Saldo Loyalty Point Zenwel', 'created_at' => now()]);
                $this->tambah('saldo_poin_awal', $poin);
            }
        }
        if ($hp) {
            $telp[$hp] = [$id, $z];
        }

        return $id;
    }

    private function staf(array $rows, int $cab): void
    {
        $ada = [];
        foreach (DB::select('SELECT id, name, phone, is_active FROM therapists WHERE branch_id = ?', [$cab]) as $t) {
            $ada[Norm::kunci($t->name)] = $t;
        }
        foreach ($rows as $r) {
            $nama = Norm::teks($r['Name']);
            $k = Norm::kunci($nama);
            if ($nama === '' || $k === 'kimaya spa') {
                $this->tambah('staf_dilewati_generik');
                continue;
            }
            $hp = Norm::telp($r['Mobile Number'] ?? null);
            if ($t = $ada[$k] ?? null) {
                $t->phone === null && $hp && DB::table('therapists')->where('id', $t->id)->update(['phone' => $hp, 'updated_at' => now()]) && $this->tambah('staf_dilengkapi_hp');
                $this->tambah('staf_sudah_ada');
                // status di POS tidak diubah; yang berbeda dengan Zenwel hanya dilaporkan agar dicek manual
                if ((bool) $t->is_active !== (($r['Appointments'] ?? '') === 'enabled' && trim($r['Employment End Date'] ?? '') === '')) {
                    $this->stat['staf_status_beda'][] = $nama.($t->is_active ? ' (POS aktif, Zenwel nonaktif)' : ' (POS nonaktif, Zenwel aktif)');
                }
            } else {
                $aktif = ($r['Appointments'] ?? '') === 'enabled' && trim($r['Employment End Date'] ?? '') === '';
                $ada[$k] = (object) ['id' => DB::table('therapists')->insertGetId(['branch_id' => $cab, 'category' => 'terapis', 'name' => $nama, 'phone' => $hp, 'is_active' => (int) $aktif, 'created_at' => now(), 'updated_at' => now()]), 'phone' => $hp];
                $this->tambah($aktif ? 'staf_baru_aktif' : 'staf_baru_nonaktif');
            }
        }
    }
}
