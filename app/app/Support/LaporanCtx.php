<?php

namespace App\Support;

// Konteks satu laporan: cabang (NULL = semua), rentang tanggal WIB beserta batas UTC-nya, pencarian dan filter.
class LaporanCtx
{
    public function __construct(
        public ?int $cabang, public string $dari, public string $sampai, public string $a, public string $b,
        public string $q = '', public string $filter = '', public int $pilih = 0,
    ) {}

    // " AND kolom = ?" untuk cabang terpilih, kosong bila semua cabang
    public function cab(string $kolom): array
    {
        return $this->cabang ? [" AND $kolom = ?", [$this->cabang]] : ['', []];
    }
}
