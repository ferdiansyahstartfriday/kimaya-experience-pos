<?php

namespace App\Support\Zenwel;

use Illuminate\Support\Facades\DB;

// Lapisan 1: memuat satu file CSV Zenwel apa adanya ke tabel raw_* (katalog di config/zenwel.php).
// Idempotent: baris file itu (cabang + nama file) dihapus lalu diisi ulang dalam satu transaksi, jadi memuat dua kali tidak menggandakan,
// dan file yang menyusut tidak meninggalkan baris lama.
class Staging
{
    // Cari tabel katalog untuk file ini: jenis sama dan header persis sama (laporan bentuk bebas cukup jenisnya). null = jenis tidak dikenal.
    public static function tabelUntuk(string $jenis, array $header): ?string
    {
        foreach (config('zenwel.laporan') as $tabel => $d) {
            if ($d['jenis'] === $jenis && ($d['header'] === [] || $d['header'] === $header)) {
                return $tabel;
            }
        }

        return null;
    }

    // Jenis yang dikenal katalog, tanpa header tabel (semua baris disimpan)
    public static function bebas(string $jenis): bool
    {
        foreach (config('zenwel.laporan') as $d) {
            if ($d['jenis'] === $jenis) {
                return $d['header'] === [];
            }
        }

        return false;
    }

    // Hasil: ['tabel' => ..., 'baris' => n, 'lebar' => n, 'enc' => ..., 'lebih' => baris dengan sel melebihi kolom] atau ['tabel' => null, 'error' => '...']
    public static function muat(string $cabang, string $path, bool $dry = false): array
    {
        $nama = basename($path);
        $jenis = Csv::jenis($nama);
        $csv = Csv::baca($path, self::bebas($jenis));
        $tabel = self::tabelUntuk($jenis, $csv['header']);
        if (! $tabel) {
            return ['file' => $nama, 'tabel' => null, 'error' => 'jenis/header tidak dikenal di katalog: '.implode(' | ', array_slice($csv['header'], 0, 6))];
        }

        $kolom = config("zenwel.laporan.$tabel.kolom");
        $lebar = count($kolom);
        $lebih = 0;
        $baris = [];
        foreach ($csv['baris'] as $i => $r) {
            if (count($r) > $lebar && count(array_filter(array_slice($r, $lebar), fn ($c) => trim($c) !== '')) > 0) {
                $lebih++;   // ada isi di luar kolom katalog: dicatat, tidak dibuang diam-diam
            }
            $r = array_slice(array_pad($r, $lebar, ''), 0, $lebar);
            $baris[] = ['branch' => $cabang, 'source_file' => $nama, 'row_no' => $i + 1, ...array_combine($kolom, array_map(fn ($c) => $c === '' ? null : $c, $r))];
        }
        $hasil = ['file' => $nama, 'tabel' => $tabel, 'baris' => count($baris), 'lebar' => $lebar, 'enc' => $csv['enc'], 'lebih' => $lebih];
        if ($dry) {
            return $hasil;
        }

        DB::transaction(function () use ($tabel, $cabang, $nama, $baris) {
            DB::table($tabel)->where('branch', $cabang)->where('source_file', $nama)->delete();
            foreach (array_chunk($baris, 400) as $potong) {
                DB::table($tabel)->insert($potong);
            }
        });

        return $hasil;
    }
}
