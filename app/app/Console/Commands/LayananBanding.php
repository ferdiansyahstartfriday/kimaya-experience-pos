<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;

// Hanya membaca: membandingkan katalog layanan POS tiap cabang dengan buku menu di contact.kimayaexperience.com
// (hasil transkripsi di docs/menu-web/*.json). Tidak mengubah data apa pun.
class LayananBanding extends Command
{
    protected $signature = 'layanan:banding {--cabang=* : kode cabang (default: semua cabang di berkas menu)}';

    protected $description = 'Bandingkan layanan, durasi, harga, dan bahan pilihan POS dengan buku menu web (hanya baca)';

    private array $csv = [];

    public function handle(): int
    {
        $dir = base_path('../docs/menu-web');
        $pilih = array_filter((array) $this->option('cabang'));
        foreach (glob($dir.'/*.json') as $file) {
            $menu = json_decode(file_get_contents($file), true);
            foreach ($menu['cabang'] as $kode) {
                if ($pilih && ! in_array($kode, $pilih, true)) {
                    continue;
                }
                $cabang = DB::selectOne('SELECT id, name FROM branches WHERE code = ?', [$kode]);
                if (! $cabang) {
                    $this->warn("Cabang $kode tidak ada di database, dilewati.");

                    continue;
                }
                $this->banding($kode, $cabang, $menu);
            }
        }

        $f = storage_path('app/layanan-banding-'.now()->format('Ymd-His').'.csv');
        $h = fopen($f, 'w');
        fputcsv($h, ['cabang', 'jenis', 'layanan', 'menit', 'harga_menu', 'harga_pos', 'catatan'], ';');
        foreach ($this->csv as $r) {
            fputcsv($h, $r, ';');
        }
        fclose($h);
        $this->info("Rincian lengkap: $f");

        return self::SUCCESS;
    }

    // "Hand Spa + Mask By La Palm 90"" -> kunci tanpa tanda baca dan tanpa durasi di ujung nama
    private function kunci(string $s): string
    {
        $s = mb_strtolower($s);
        $s = preg_replace('/\s*\d+\s*("|”|\'|menit|min)?\s*$/u', '', $s);
        $s = str_replace(['&', 'cleaning'], ['and', 'cleansing'], $s);

        return preg_replace('/[^a-z0-9]+/', '', $s);
    }

    private function rp(?int $n): string
    {
        return $n === null ? '-' : number_format($n, 0, ',', '.');
    }

    private function banding(string $kode, object $cabang, array $menu): void
    {
        $this->newLine();
        $this->info("=== $kode ({$cabang->name}) - menu {$menu['menu']} ===");
        $temuan = [];
        $catat = function (string $jenis, string $nama, ?int $menit, ?int $hm, ?int $hp, string $cat = '') use (&$temuan, $kode) {
            $temuan[$jenis][] = sprintf('%s%s | menu %s | POS %s%s', $nama, $menit ? " $menit mnt" : '', $this->rp($hm), $this->rp($hp), $cat ? " | $cat" : '');
            $this->csv[] = [$kode, $jenis, $nama, $menit, $hm, $hp, $cat];
        };

        // katalog POS cabang ini: kunci nama -> daftar layanan (aktif lebih dulu)
        $svc = DB::select('SELECT s.id, s.name, s.is_active, c.name AS kat FROM services s LEFT JOIN service_categories c ON c.id = s.category_id WHERE s.branch_id = ? ORDER BY s.is_active DESC, s.id', [$cabang->id]);
        $ids = array_column($svc, 'id') ?: [0];
        $in = implode(',', array_fill(0, count($ids), '?'));
        $var = [];
        foreach (DB::select("SELECT service_id, duration_min, base_price, is_active FROM service_variants WHERE service_id IN ($in)", $ids) as $v) {
            $var[$v->service_id][] = $v;
        }
        $bahan = [];
        foreach (DB::select("SELECT m.service_id, p.name FROM service_materials m JOIN products p ON p.id = m.product_id WHERE m.is_choice = 1 AND m.service_id IN ($in)", $ids) as $m) {
            $bahan[$m->service_id][] = $this->kunci($m->name);
        }
        $peta = [];
        foreach ($svc as $s) {
            $peta[$this->kunci($s->name)][] = $s;
        }

        $dipakai = [];
        // nama beda tapi harga dan durasi persis sama: layanan aktif POS lain (mis. "Mom & Kids Package Massage" untuk "Mom & Kids Package 60 mnt 275.000")
        $cariHarga = function (string $nama, ?int $menit, int $harga) use ($svc, $var, &$dipakai): ?string {
            $k = $this->kunci($nama);
            $terbaik = null;
            $skor = -1;
            foreach ($svc as $s) {
                if (! $s->is_active || ($s->kat ?? '') === 'Riwayat Zenwel') {
                    continue;
                }
                foreach ($var[$s->id] ?? [] as $x) {
                    if ($x->is_active && (int) $x->base_price === $harga && (! $menit || (int) $x->duration_min === $menit)) {
                        similar_text($k, $this->kunci($s->name), $p);
                        if ($p > $skor) {
                            [$terbaik, $skor] = [$s, $p];
                        }
                    }
                }
            }
            if ($terbaik) {
                $dipakai[$terbaik->id] = true;
            }

            return $terbaik?->name;
        };
        foreach ($menu['item'] as $it) {
            $kunci = $this->kunci($it['nama']);
            $cocok = $peta[$kunci] ?? [];
            if (! $cocok) {
                $mirip = $this->mirip($kunci, $peta);
                foreach ($it['varian'] as $v) {
                    if ($alt = $cariHarga($it['nama'], $v['menit'], (int) $v['harga'])) {
                        $catat('nama_beda_harga_cocok', $it['nama'], $v['menit'], $v['harga'], $v['harga'], 'di POS bernama: '.$alt);
                    } else {
                        $catat('tidak_ada_di_pos', $it['nama'], $v['menit'], $v['harga'], null, $mirip ? "mirip: {$mirip}" : '');
                    }
                }

                continue;
            }
            foreach ($cocok as $s) {
                $dipakai[$s->id] = true;
            }
            $aktif = array_values(array_filter($cocok, fn ($s) => $s->is_active));
            $s = $aktif[0] ?? $cocok[0];
            if (! $s->is_active) {
                $catat('layanan_nonaktif', $it['nama'], null, null, null, 'ada di POS tapi NONAKTIF (kategori '.($s->kat ?? '-').')');
            }
            $vs = $var[$s->id] ?? [];
            foreach ($it['varian'] as $v) {
                $hm = (int) $v['harga'];
                if ($v['menit']) {
                    $kena = array_values(array_filter($vs, fn ($x) => (int) $x->duration_min === (int) $v['menit']));
                    $hidup = array_values(array_filter($kena, fn ($x) => $x->is_active));
                    if (! $kena) {
                        if ($alt = $cariHarga($it['nama'], (int) $v['menit'], $hm)) {
                            $catat('nama_beda_harga_cocok', $it['nama'], $v['menit'], $hm, $hm, 'di POS bernama: '.$alt);
                        } else {
                            $catat('durasi_tidak_ada_di_pos', $it['nama'], $v['menit'], $hm, null, $v['ket'] ?? '');
                        }
                    } elseif (! $hidup) {
                        $catat('durasi_nonaktif', $it['nama'], $v['menit'], $hm, (int) $kena[0]->base_price);
                    } elseif (! array_filter($hidup, fn ($x) => (int) $x->base_price === $hm)) {
                        $catat('harga_beda', $it['nama'], $v['menit'], $hm, (int) $hidup[0]->base_price, $v['ket'] ?? '');
                    }
                } elseif (! array_filter($vs, fn ($x) => (int) $x->base_price === $hm)) {
                    // menu tanpa durasi (atau rentang): cukup salah satu varian berharga sama
                    $catat('harga_beda', $it['nama'], null, $hm, $vs ? (int) $vs[0]->base_price : null, 'menu tanpa durasi tunggal');
                }
            }
            // durasi aktif di POS yang tidak tertulis di menu
            $menitMenu = array_filter(array_column($it['varian'], 'menit'));
            if ($menitMenu) {
                foreach ($vs as $x) {
                    if ($x->is_active && ! in_array((int) $x->duration_min, array_map('intval', $menitMenu), true)) {
                        $catat('durasi_pos_tidak_di_menu', $it['nama'], (int) $x->duration_min, null, (int) $x->base_price);
                    }
                }
            }
            // bahan pilihan yang tertulis di menu harus ada sebagai bahan pilihan layanannya
            foreach ($it['pilihan'] ?? [] as $grup => $opsi) {
                $punya = $bahan[$s->id] ?? [];
                foreach ($opsi as $o) {
                    $label = $this->kunci(preg_replace('/\s*\(.*$/', '', $o));
                    if ($label !== '' && ! array_filter($punya, fn ($p) => str_contains($p, $label))) {
                        $catat('bahan_pilihan_kurang', $it['nama'], null, null, null, "pilihan $grup: $o");
                    }
                }
            }
        }

        // layanan aktif di POS yang tidak ada di menu
        foreach ($svc as $s) {
            if ($s->is_active && empty($dipakai[$s->id]) && ($s->kat ?? '') !== 'Riwayat Zenwel') {
                $hid = array_filter($var[$s->id] ?? [], fn ($x) => $x->is_active);
                $catat('pos_tidak_di_menu', $s->name, null, null, $hid ? (int) min(array_column($hid, 'base_price')) : null, count($hid).' durasi aktif');
            }
        }

        // bahan umum di buku menu (oil, scrub, mask, lotion) ada sebagai produk?
        foreach ($menu['pilihan_umum'] ?? [] as $grup => $opsi) {
            foreach ($opsi as $o) {
                $k = $this->kunci($o);
                $ada = DB::selectOne("SELECT 1 AS x FROM products WHERE REPLACE(REPLACE(LOWER(name), ' ', ''), '-', '') LIKE ? LIMIT 1", ["%$k%"]);
                if (! $ada) {
                    $catat('produk_bahan_umum_tidak_ada', $o, null, null, null, "grup $grup di buku menu");
                }
            }
        }

        $judul = [
            'tidak_ada_di_pos' => 'ADA DI MENU, TIDAK ADA DI POS',
            'nama_beda_harga_cocok' => 'NAMA BEDA DI POS, TAPI HARGA DAN DURASI COCOK (aman, hanya penamaan)',
            'layanan_nonaktif' => 'ADA DI POS TAPI NONAKTIF',
            'durasi_tidak_ada_di_pos' => 'DURASI DI MENU TIDAK ADA DI POS',
            'durasi_nonaktif' => 'DURASI ADA TAPI NONAKTIF',
            'harga_beda' => 'HARGA BEDA',
            'durasi_pos_tidak_di_menu' => 'DURASI AKTIF DI POS, TIDAK DI MENU',
            'pos_tidak_di_menu' => 'LAYANAN AKTIF DI POS, TIDAK DI MENU',
            'bahan_pilihan_kurang' => 'BAHAN PILIHAN DI MENU BELUM ADA DI POS',
            'produk_bahan_umum_tidak_ada' => 'PRODUK BAHAN UMUM TIDAK ADA DI KATALOG PRODUK',
        ];
        foreach ($judul as $j => $t) {
            if (empty($temuan[$j])) {
                continue;
            }
            $this->line("-- $t (".count($temuan[$j]).')');
            foreach ($temuan[$j] as $l) {
                $this->line("   $l");
            }
        }
        if (! $temuan) {
            $this->line('Cocok semua.');
        }
    }

    // saran nama POS yang paling mirip (>= 80%)
    private function mirip(string $kunci, array $peta): ?string
    {
        $best = null;
        $skor = 0;
        foreach ($peta as $k => $daftar) {
            similar_text($kunci, $k, $p);
            if ($p >= 80 && $p > $skor) {
                [$best, $skor] = [$daftar[0]->name, $p];
            }
        }

        return $best ? "$best (".round($skor).'%)' : null;
    }
}
