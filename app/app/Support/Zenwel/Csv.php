<?php

namespace App\Support\Zenwel;

// Pembaca CSV ekspor Zenwel Biz. Menangani BOM, file berblok (header bukan di baris 1), dan laporan bentuk bebas tanpa header tabel.
class Csv
{
    // Jenis laporan dari nama file: "itemsales (2026-01-01 2026-12-31) (1).csv" -> "itemsales"
    public static function jenis(string $namaFile): string
    {
        return preg_replace('/ \(.*$/', '', preg_replace('/\.csv$/i', '', $namaFile));
    }

    // Mengembalikan ['header' => [...], 'baris' => [[...], ...], 'enc' => 'UTF-8'|'Windows-1252']. $bebas = tanpa header, semua baris disimpan.
    public static function baca(string $path, bool $bebas = false): array
    {
        $isi = file_get_contents($path);
        $enc = 'UTF-8';
        if (str_starts_with($isi, "\xEF\xBB\xBF")) {
            $isi = substr($isi, 3);
        }
        if (! mb_check_encoding($isi, 'UTF-8')) {
            $isi = mb_convert_encoding($isi, 'UTF-8', 'Windows-1252');
            $enc = 'Windows-1252 (dikonversi)';
        }

        $fh = fopen('php://memory', 'r+');
        fwrite($fh, $isi);
        rewind($fh);
        $semua = [];
        while (($r = fgetcsv($fh, 0, ',', '"', '')) !== false) {
            if ($r === [null] || self::kosong($r)) {
                continue;   // baris kosong dan baris "\n" pemisah blok
            }
            $semua[] = array_map(fn ($c) => $c ?? '', $r);
        }
        fclose($fh);

        if ($bebas) {
            return ['header' => [], 'baris' => $semua, 'enc' => $enc];
        }

        // header = baris dengan sel terisi terbanyak di 10 baris pertama (file berblok punya judul blok di atasnya)
        $hi = 0;
        $maks = -1;
        foreach (array_slice($semua, 0, 10, true) as $i => $r) {
            $n = count(array_filter($r, fn ($c) => trim($c) !== ''));
            if ($n > $maks) {
                [$maks, $hi] = [$n, $i];
            }
        }
        $header = array_map('trim', $semua[$hi] ?? []);
        while ($header && end($header) === '') {
            array_pop($header);
        }

        return ['header' => $header, 'baris' => array_slice($semua, $hi + 1), 'enc' => $enc];
    }

    private static function kosong(array $r): bool
    {
        foreach ($r as $c) {
            if (trim((string) $c) !== '') {
                return false;
            }
        }

        return true;
    }
}
