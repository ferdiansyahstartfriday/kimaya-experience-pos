<?php

namespace App\Console\Commands;

use App\Support\Zenwel\Staging;
use Illuminate\Console\Command;

// Impor ekspor CSV Zenwel Biz. Folder root berisi satu subfolder per cabang (atau langsung berisi CSV = satu cabang).
// Lapisan 1 (staging raw_*): tiap file satu transaksi, aman dijalankan ulang. Lapisan 2 (tabel POS) ditambah di langkah berikutnya.
class ZenwelImpor extends Command
{
    protected $signature = 'zenwel:impor {root : folder data (berisi subfolder per cabang, atau CSV langsung)}
        {--branch= : hanya folder cabang ini (nama folder, tidak peka huruf besar/kecil)}
        {--dry-run : baca dan cocokkan file, tanpa menulis ke database}';

    protected $description = 'Impor data ekspor Zenwel Biz ke staging dan tabel POS';

    private string $logFile;

    public function handle(): int
    {
        $root = rtrim($this->argument('root'), '/\\');
        if (! is_dir($root)) {
            $this->error("Folder tidak ada: $root");

            return self::FAILURE;
        }
        $dry = (bool) $this->option('dry-run');
        @mkdir(storage_path('logs/zenwel'), 0775, true);
        $this->logFile = storage_path('logs/zenwel/impor-'.date('Ymd-His').'.log');
        $this->catat('mulai'.($dry ? ' (dry-run)' : '')." root=$root");

        $gagal = 0;
        foreach ($this->cabang($root) as $nama => $folder) {
            $this->info("== Cabang: $nama");
            foreach (glob("$folder/*.csv") as $path) {
                $h = Staging::muat($nama, $path, $dry);
                if (! $h['tabel']) {
                    $gagal++;
                    $this->catat("GAGAL {$h['file']}: {$h['error']}", 'error');

                    continue;
                }
                $this->catat(sprintf('%s -> %s: %d baris%s%s', $h['file'], $h['tabel'], $h['baris'], $h['enc'] !== 'UTF-8' ? ", enc {$h['enc']}" : '', $h['lebih'] ? ", PERINGATAN {$h['lebih']} baris punya sel di luar kolom katalog" : ''));
            }
        }
        $this->catat($gagal ? "selesai dengan $gagal file gagal" : 'selesai tanpa error');
        $this->line("Log: {$this->logFile}");

        return $gagal ? self::FAILURE : self::SUCCESS;
    }

    // nama cabang (= nama folder) => path folder
    private function cabang(string $root): array
    {
        $filter = mb_strtolower((string) $this->option('branch'));
        if (glob("$root/*.csv")) {
            $dirs = [$root];
        } else {
            $dirs = array_filter(glob("$root/*", GLOB_ONLYDIR));
        }
        $hasil = [];
        foreach ($dirs as $d) {
            $nama = basename($d);
            if ($filter === '' || str_contains(mb_strtolower($nama), $filter)) {
                $hasil[$nama] = $d;
            }
        }

        return $hasil;
    }

    private function catat(string $pesan, string $level = 'info'): void
    {
        file_put_contents($this->logFile, '['.date('Y-m-d H:i:s')."] $pesan\n", FILE_APPEND);
        $level === 'error' ? $this->error($pesan) : $this->line($pesan);
    }
}
