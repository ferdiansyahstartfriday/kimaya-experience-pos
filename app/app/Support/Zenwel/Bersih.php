<?php

namespace App\Support\Zenwel;

use Closure;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use RuntimeException;

// Lapisan 2: staging raw_* -> tabel POS untuk SATU cabang (satu folder). Semua data bertanda origin = 'zenwel' (terkunci, tidak menyentuh
// point_ledger, stock_movements, maupun Settlement). Idempotent: faktur dan agenda di-upsert lewat nomor ZW-<kode cabang>-<nomor Zenwel>,
// anak-anaknya (item, pembayaran, tip) dibangun ulang; pelanggan lewat Client ID; poin lewat source_key.
// Aturan lengkap: docs/zenwel-import/erd.md
class Bersih
{
    public array $stat = [];

    private int $cabangId;
    private string $kode;
    private int $sistem;
    private string $lokasi;
    private array $lokasiCabang = [];   // nama lokasi Zenwel (kunci) => [id, kode]
    private array $staf = [];           // nama (kunci) => id terapis
    private array $metode = [];         // nama (kunci) => [id, type]
    private array $diskon = [];         // nama (kunci) => id discount_types
    private array $alasan = [];         // nama (kunci) => id cancellation_reasons
    private array $varian = [];         // nama layanan (kunci) => id service_variants
    private ?array $katalogAktif = null; // "nama induk|durasi" => [id varian aktif, [id produk bahan pilihan => nama]]
    private array $produk = [];
    private array $paket = [];
    private array $zid = [];            // Client ID Zenwel => id customer
    private array $telp = [];           // telepon => [id customer, zenwel_id]
    private array $nama = [];           // nama (kunci) => id customer, atau 0 bila ambigu (hanya dari daftar pelanggan Zenwel)
    private array $fakturPelanggan = []; // invoice_no POS => id customer (dipakai agenda dan poin)

    // Metode bayar Zenwel yang tidak sama dengan nama metode POS
    private const METODE = ['cash' => 'Tunai', 'voucher (redemption)' => 'Voucher', 'loyalty point' => 'Poin'];
    private const STATUS_AGENDA = ['NEW' => 'booked', 'CONFIRMED' => 'booked', 'STARTED' => 'in_progress', 'COMPLETED' => 'done', 'NO SHOW' => 'no_show'];

    public function __construct(private string $cab, private Closure $log) {}

    public function idCabang(): int
    {
        return $this->cabangId;
    }

    public function jalankan(bool $dry): array
    {
        $kerja = function () {
            $this->siapkan();
            $this->pelanggan();
            $this->penjualan();
            $this->belumLunas();
            $this->void();
            $this->member();
            $this->agenda();
            $this->poin();
            $this->voucher();
        };
        if ($dry) {
            DB::beginTransaction();   // dry-run = jalankan semuanya lalu batalkan, jadi angkanya nyata
            try {
                $kerja();
            } finally {
                DB::rollBack();
            }
        } else {
            $kerja();
        }

        return $this->stat;
    }

    private function tambah(string $k, int $n = 1): void
    {
        $this->stat[$k] = ($this->stat[$k] ?? 0) + $n;
    }

    private function catat(string $m): void
    {
        ($this->log)($m);
    }

    // ---------------------------------------------------------------- persiapan

    private function siapkan(): void
    {
        // Lokasi Zenwel folder ini = nilai kolom Location yang paling sering di data penjualannya
        $l = DB::selectOne("SELECT location, COUNT(*) n FROM raw_salesitembydate WHERE branch = ? AND location IS NOT NULL AND receipt_no <> 'Total' GROUP BY location ORDER BY n DESC LIMIT 1", [$this->cab]);
        if (! $l) {
            throw new RuntimeException("Tidak ada data penjualan di staging untuk cabang '{$this->cab}'. Jalankan tahap staging dulu.");
        }
        $this->lokasi = $l->location;
        foreach (DB::select('SELECT id, code, zenwel_name FROM branches WHERE zenwel_name IS NOT NULL') as $b) {
            $this->lokasiCabang[Norm::kunci($b->zenwel_name)] = [(int) $b->id, $b->code];
        }
        $cb = $this->lokasiCabang[Norm::kunci($this->lokasi)] ?? null;
        if (! $cb) {
            throw new RuntimeException("Lokasi Zenwel '{$this->lokasi}' belum dipetakan. Isi dulu: UPDATE branches SET zenwel_name = '{$this->lokasi}' WHERE code = '<kode cabang POS>';");
        }
        [$this->cabangId, $this->kode] = $cb;
        $this->catat("cabang POS: {$this->kode} (id {$this->cabangId}) <- lokasi Zenwel '{$this->lokasi}'");

        // Akun sistem pencatat riwayat (tidak aktif, tidak bisa login)
        $u = DB::table('users')->where('email', 'zenwel@sistem.local')->value('id')
            ?? DB::table('users')->insertGetId(['name' => 'Zenwel (riwayat)', 'email' => 'zenwel@sistem.local', 'password' => Hash::make(Str::random(40)), 'role' => 'admin', 'is_active' => 0, 'created_at' => now(), 'updated_at' => now()]);
        $this->sistem = (int) $u;

        foreach (DB::select('SELECT id, name FROM therapists WHERE branch_id = ? ORDER BY is_active DESC, id', [$this->cabangId]) as $t) {
            $this->staf[Norm::kunci($t->name)] ??= (int) $t->id;
        }
        foreach (DB::select('SELECT id, name, type FROM payment_methods') as $m) {
            $this->metode[Norm::kunci($m->name)] = [(int) $m->id, $m->type];
        }
        foreach (DB::select('SELECT id, name FROM discount_types') as $d) {
            $this->diskon[Norm::kunci($d->name)] = (int) $d->id;
        }
        foreach (DB::select('SELECT id, name FROM cancellation_reasons') as $a) {
            $this->alasan[Norm::kunci($a->name)] = (int) $a->id;
        }
        foreach (DB::select('SELECT id, name FROM products') as $p) {
            $this->produk[Norm::kunci($p->name)] ??= (int) $p->id;
        }
        foreach (DB::select('SELECT id, name FROM service_packages WHERE branch_id = ?', [$this->cabangId]) as $p) {
            $this->paket[Norm::kunci($p->name)] = (int) $p->id;
        }
        // Layanan POS cabang ini: "Layanan - Varian"; layanan bervarian tunggal juga dikenali dengan nama layanan saja
        $jumlah = [];
        foreach (DB::select('SELECT v.id, s.name sname, v.name vname FROM service_variants v JOIN services s ON s.id = v.service_id WHERE s.branch_id = ? ORDER BY v.is_active DESC, v.id', [$this->cabangId]) as $v) {
            $this->varian[Norm::kunci($v->sname.' - '.$v->vname)] ??= (int) $v->id;
            $jumlah[Norm::kunci($v->sname)][] = (int) $v->id;
        }
        foreach ($jumlah as $k => $ids) {
            if (count($ids) === 1) {
                $this->varian[$k] ??= $ids[0];
            }
        }
    }

    private function cabangDari(?string $lokasi): int
    {
        $cb = $this->lokasiCabang[Norm::kunci($lokasi)] ?? null;

        return $cb ? $cb[0] : $this->cabangId;
    }

    // Terapis/CS lewat nama di cabang ini; nama yang tidak dikenal dibuat nonaktif (dilaporkan)
    private function staf(?string $nama): ?int
    {
        $n = Norm::teks($nama);
        if ($n === '' || $n === '-') {
            return null;
        }
        $k = mb_strtolower($n);
        if (! isset($this->staf[$k])) {
            $this->staf[$k] = (int) DB::table('therapists')->insertGetId(['branch_id' => $this->cabangId, 'category' => 'terapis', 'name' => $n, 'is_active' => 0, 'created_at' => now(), 'updated_at' => now()]);
            $this->stat['staf_baru'][] = $n;
        }

        return $this->staf[$k];
    }

    // [id, type] metode bayar; yang belum ada dibuat nonaktif (tidak muncul di Kasir, tetap terbaca di laporan)
    private function metode(string $nama): array
    {
        $k = Norm::kunci($nama);
        $k = Norm::kunci(self::METODE[$k] ?? $nama);
        if (! isset($this->metode[$k])) {
            $tipe = match (true) {
                str_starts_with($k, 'qris') => 'qris', str_starts_with($k, 'edc') => 'edc', str_starts_with($k, 'transfer') => 'transfer', str_contains($k, 'voucher') => 'voucher', str_contains($k, 'point') || str_contains($k, 'poin') => 'point', str_starts_with($k, 'cash'), str_starts_with($k, 'tunai') => 'cash', default => 'transfer',
            };
            $this->metode[$k] = [(int) DB::table('payment_methods')->insertGetId(['name' => Norm::teks($nama), 'type' => $tipe, 'is_active' => 0, 'created_at' => now(), 'updated_at' => now()]), $tipe];
            $this->stat['metode_baru'][] = Norm::teks($nama);
        }

        return $this->metode[$k];
    }

    private function jenisDiskon(string $nama): int
    {
        $k = Norm::kunci($nama);

        return $this->diskon[$k] ??= (int) DB::table('discount_types')->insertGetId(['name' => $nama, 'type' => 'nominal', 'value' => 0, 'all_branches' => 1, 'is_active' => 0, 'created_at' => now(), 'updated_at' => now()]);
    }

    // ---------------------------------------------------------------- pelanggan

    private function pelanggan(): void
    {
        foreach (DB::select('SELECT id, zenwel_id, phone FROM customers WHERE zenwel_id IS NOT NULL OR phone IS NOT NULL') as $c) {
            if ($c->zenwel_id !== null) {
                $this->zid[$c->zenwel_id] = (int) $c->id;
            }
            if ($c->phone !== null) {
                $this->telp[$c->phone] = [(int) $c->id, $c->zenwel_id];
            }
        }
        $jumlahNama = [];
        DB::table('raw_clientlist')->where('branch', $this->cab)->orderBy('row_no')->chunk(500, function ($baris) use (&$jumlahNama) {
            DB::transaction(function () use ($baris, &$jumlahNama) {
                foreach ($baris as $r) {
                    $id = $this->satuPelanggan($r);
                    $k = Norm::kunci($r->name);
                    $jumlahNama[$k] = isset($jumlahNama[$k]) ? 0 : $id;   // nama kembar = ambigu, tidak dipakai untuk menebak
                }
            });
        });
        $this->nama = $jumlahNama;
        $this->catat(sprintf('pelanggan: %d baru, %d diperbarui, %d digabung ke pelanggan POS bertelepon sama, %d telepon bentrok (dikosongkan)', $this->stat['pelanggan_baru'] ?? 0, $this->stat['pelanggan_diperbarui'] ?? 0, $this->stat['pelanggan_digabung'] ?? 0, $this->stat['telepon_bentrok'] ?? 0));
    }

    private function satuPelanggan(object $r): int
    {
        $zid = trim((string) $r->client_id);
        $telp = Norm::telp($r->mobile_number) ?? Norm::telp($r->telephone);
        $agregat = [
            'zenwel_visits' => (int) $r->appointments, 'zenwel_no_shows' => (int) $r->no_shows, 'zenwel_total_sales' => max(0, Norm::uang($r->total_sales)),
            'zenwel_last_visit_at' => Norm::utc($r->last_appointment), 'updated_at' => now(),
        ];
        $isi = [
            'gender' => match ($r->gender) { 'F' => 'F', 'M' => 'M', default => null }, 'birth_date' => Norm::tanggal($r->date_of_birth),
            'email' => filter_var(trim((string) $r->email), FILTER_VALIDATE_EMAIL) ?: null, 'address' => Norm::teks($r->address) ?: null,
        ];

        $id = $this->zid[$zid] ?? null;
        $digabung = false;
        if (! $id && $telp && isset($this->telp[$telp]) && $this->telp[$telp][1] === null) {
            $id = $this->telp[$telp][0];   // pelanggan POS bertelepon sama yang belum punya Client ID: dipakai, bukan digandakan
            $digabung = true;
        }
        if ($id) {
            DB::update('UPDATE customers SET zenwel_id = COALESCE(zenwel_id, ?), zenwel_visits = ?, zenwel_no_shows = ?, zenwel_total_sales = ?, zenwel_last_visit_at = ?, updated_at = ?,
                gender = COALESCE(gender, ?), birth_date = COALESCE(birth_date, ?), email = COALESCE(email, ?), address = COALESCE(address, ?) WHERE id = ?',
                [$zid, ...array_values($agregat), ...array_values($isi), $id]);
            $this->tambah($digabung ? 'pelanggan_digabung' : 'pelanggan_diperbarui');
        } else {
            if ($telp && isset($this->telp[$telp])) {
                $telp = null;   // telepon sudah dipakai pelanggan lain (nomor yang sama dipakai beberapa Client ID Zenwel): jangan menebak
                $this->tambah('telepon_bentrok');
            }
            $id = (int) DB::table('customers')->insertGetId([
                'name' => Norm::teks($r->name) ?: 'Tanpa nama', 'phone' => $telp, 'notes' => Norm::teks($r->note) ?: null, 'branch_id' => $this->cabangId, 'zenwel_id' => $zid, 'created_at' => now(), ...$isi, ...$agregat,
            ]);
            $this->tambah('pelanggan_baru');
        }
        $this->zid[$zid] = $id;
        if ($telp) {
            $this->telp[$telp] = [$id, $zid];
        }

        return $id;
    }

    // Pelanggan dari telepon penjualan; tanpa telepon = null ("Umum"), tidak ditebak dari nama
    private function pelangganDariTelp(?string $hp): ?int
    {
        $t = Norm::telp($hp);

        return $t ? ($this->telp[$t][0] ?? null) : null;
    }

    // ---------------------------------------------------------------- penjualan

    private function penjualan(): void
    {
        $item = DB::table('raw_salesitembydate')->where('branch', $this->cab)->where('receipt_no', '<>', 'Total')->orderBy('row_no')->get()->groupBy('invoice_no');
        $kom = DB::table('raw_staffcommissidetailed')->where('branch', $this->cab)->orderBy('row_no')->get()->groupBy('invoice_no');
        $tip = DB::table('raw_tipscollected')->where('branch', $this->cab)->where('invoice_no', '<>', 'Total')->orderBy('row_no')->get()->groupBy('invoice_no');
        $bayar = DB::table('raw_paymentlog')->where('branch', $this->cab)->where('invoice_no', '<>', 'Total')->orderBy('row_no')->get()->groupBy('invoice_no');
        $poin = DB::table('raw_pointredemption')->where('branch', $this->cab)->whereNotNull('invoice_no')->get()->groupBy('invoice_no')
            ->map(fn ($g) => (int) abs($g->sum(fn ($x) => (float) $x->redeemed_point_pts)));

        foreach ($item->chunk(100) as $paket) {
            DB::transaction(function () use ($paket, $kom, $tip, $bayar, $poin) {
                foreach ($paket as $inv => $baris) {
                    $this->satuFaktur((string) $inv, $baris, $kom[$inv] ?? collect(), $tip[$inv] ?? collect(), $bayar[$inv] ?? collect(), (int) ($poin[$inv] ?? 0));
                }
            });
        }
        $this->catat(sprintf('penjualan: %d faktur baru, %d diperbarui, %d item', $this->stat['faktur_baru'] ?? 0, $this->stat['faktur_diperbarui'] ?? 0, $this->stat['item'] ?? 0));
        if (! empty($this->stat['komisi_tak_cocok'])) {
            $this->catat("PERINGATAN: {$this->stat['komisi_tak_cocok']} baris komisi tidak cocok ke item faktur (total Rp".number_format($this->stat['komisi_tak_cocok_rp'] ?? 0, 0, ',', '.').')');
        }
    }

    private function satuFaktur(string $inv, $baris, $kom, $tip, $bayar, int $poinDipakai): void
    {
        $r0 = $baris->first();
        $refund = $r0->sales_status === 'REFUNDED';
        $noInv = "ZW-{$this->kode}-$inv";
        $cs = $this->staf($r0->sales_by);
        $items = [];
        $sub = $dsk = $pjk = 0;
        foreach ($baris as $r) {
            $qty = max(1, (int) round(abs((float) $r->qty)));
            // Refund Zenwel = faktur kredit berisi baris minus. Diimpor sebagai faktur void-refund: harga dan diskon 0, net = jumlah refund
            // (rumus laporan: bersih = net - refund = 0, refund = net), sama dengan kolom Gross 0 dan Refunds negatif di laporan Zenwel.
            $gross = $refund ? 0 : max(0, Norm::uang($r->gross_sales));
            $disc = $refund ? 0 : min($gross, max(0, Norm::uang($r->discount)));
            $net = $refund ? abs(Norm::uang($r->total_sales)) : $gross - $disc;
            $vch = abs(Norm::uang($r->sales_by_voucher_redemption));
            $tax = Norm::uang($r->tax);
            if ($gross % $qty !== 0) {
                $this->tambah('harga_tidak_bulat');
            }
            if (! $refund && $net + $tax - $vch !== Norm::uang($r->total_sales)) {
                $this->tambah('baris_total_beda');
            }
            $nama = Norm::teks($r->item);
            $tipe = match ($r->sales_type) { 'Product' => 'product', 'Voucher' => 'voucher', default => 'service' };
            $dn = Norm::teks($r->discount_name);
            $sub += $refund ? $net : $gross;
            $dsk += $disc;
            $pjk += $tax;
            $items[] = [
                'item_type' => $tipe, 'item_id' => $tipe === 'service' ? ($this->varian[Norm::kunci($nama)] ?? null) : ($tipe === 'product' ? ($this->produk[Norm::kunci($nama)] ?? null) : null),
                'package_id' => $r->sales_type === 'Service Package' ? ($this->paket[Norm::kunci($nama)] ?? null) : null, 'item_name' => mb_substr($nama, 0, 255),
                'therapist_id' => $this->staf($r->serve_by), 'qty' => $qty, 'price' => (int) round($gross / $qty), 'discount' => $disc,
                'discount_kind' => $disc > 0 ? ($dn !== '' ? 'preset' : 'manual') : 'none', 'discount_type_id' => $disc > 0 && $dn !== '' ? $this->jenisDiskon($dn) : null,
                'net_amount' => $net, 'voucher_amount' => $vch, 'commission_amount' => 0, 'commission_label' => null, 'cs_commission_amount' => 0, 'cs_commission_label' => null,
                '_k' => Norm::kunci($nama), '_t' => false, '_c' => false,
            ];
        }
        $this->komisi($items, $kom, $cs, $refund);

        $tips = [];
        foreach ($tip as $t) {
            $sid = $this->staf($t->staff_name);
            if ($sid && Norm::uang($t->amount) > 0) {
                $tips[] = ['therapist_id' => $sid, 'amount' => Norm::uang($t->amount)];
            }
        }
        if (! in_array($r0->sales_status, ['PAID', 'REFUNDED'], true)) {
            $this->tambah('status_tak_dikenal');
        }
        $pelanggan = $this->pelangganDariTelp($r0->customer_mobile);
        if (! $pelanggan) {
            $this->tambah('faktur_tanpa_pelanggan');
        }
        $data = [
            'branch_id' => $this->cabangDari($r0->location), 'channel' => strtoupper((string) $r0->source) === 'ONLINE' ? 'online' : 'pos', 'origin' => 'zenwel', 'customer_id' => $pelanggan,
            'cashier_id' => $this->sistem, 'cs_id' => $cs, 'subtotal' => $sub, 'discount_total' => $dsk, 'tax_total' => $pjk, 'grand_total' => $sub - $dsk + $pjk, 'tip_total' => array_sum(array_column($tips, 'amount')),
            'status' => $refund ? 'void' : 'completed', 'refund_status' => $refund ? 'refunded' : 'none', 'sold_at' => Norm::utc($r0->date, $r0->time),
            'note' => mb_substr('Riwayat Zenwel | diterima oleh '.(Norm::teks($r0->received_by) ?: '-').($r0->invoice_notes ? ' | '.Norm::teks($r0->invoice_notes) : ''), 0, 60000), 'due_on' => null, 'updated_at' => now(),
        ];
        $sid = $this->simpanFaktur($noInv, $data);
        $this->fakturPelanggan[$noInv] = $pelanggan;

        foreach (array_chunk(array_map(fn ($i) => ['sale_id' => $sid] + array_diff_key($i, ['_k' => 1, '_t' => 1, '_c' => 1]), $items), 200) as $p) {
            DB::table('sale_items')->insert($p);
        }
        $this->tambah('item', count($items));
        $byr = [];
        foreach ($bayar->where('transaction', $refund ? 'Refund' : 'Sales') as $p) {
            [$mid, $tipe] = $this->metode(Norm::teks($p->payment_method));
            $net = $p->net_amount !== null && $p->net_amount !== '' ? Norm::uang($p->net_amount) : Norm::uang($p->amount) - Norm::uang($p->change_amount);
            $jml = $tipe === 'voucher' ? abs(Norm::uang($p->amount)) : abs($net);
            $byr[] = ['sale_id' => $sid, 'payment_method_id' => $mid, 'points_used' => $tipe === 'point' ? $poinDipakai : 0, 'amount' => $jml, 'tendered' => $tipe === 'cash' ? max(0, Norm::uang($p->amount)) : null, 'reference' => Norm::teks($p->reference_number) ?: null];
        }
        $byr && DB::table('sale_payments')->insert($byr);
        $tips && DB::table('sale_tips')->insert(array_map(fn ($t) => ['sale_id' => $sid] + $t, $tips));
    }

    // Upsert faktur lewat invoice_no; anak-anaknya dibangun ulang. Faktur milik POS (origin pos) tidak boleh tertimpa.
    private function simpanFaktur(string $noInv, array $data): int
    {
        $ada = DB::table('sales')->where('invoice_no', $noInv)->first(['id', 'origin']);
        if ($ada) {
            if ($ada->origin !== 'zenwel') {
                throw new RuntimeException("Faktur $noInv sudah ada sebagai transaksi POS, tidak boleh ditimpa");
            }
            DB::table('sale_items')->where('sale_id', $ada->id)->delete();
            DB::table('sale_payments')->where('sale_id', $ada->id)->delete();
            DB::table('sale_tips')->where('sale_id', $ada->id)->delete();
            DB::table('sales')->where('id', $ada->id)->update($data);
            $this->tambah('faktur_diperbarui');

            return (int) $ada->id;
        }
        $this->tambah('faktur_baru');

        return (int) DB::table('sales')->insertGetId(['invoice_no' => $noInv, 'created_at' => now()] + $data);
    }

    // Komisi Zenwel per (faktur, item, staf) -> kolom komisi pada item: staf = terapis item -> komisi terapis; staf = CS faktur -> komisi CS
    private function komisi(array &$items, $rows, ?int $cs, bool $refund): void
    {
        foreach ($rows as $k) {
            $nama = Norm::kunci($k->item.(trim((string) $k->variant_name) !== '' ? ' - '.$k->variant_name : ''));
            $staf = $this->staf($k->staff_member);
            $jml = abs(Norm::uang($k->commission_amount));   // faktur kredit: komisi minus disimpan positif, laporan yang membalik tandanya
            $label = mb_substr(ltrim(Norm::teks($k->commission_rate), '-'), 0, 40) ?: null;
            $pasang = false;
            foreach ([0, 1] as $lewat) {   // lewat 0: staf cocok dengan terapis/CS item; lewat 1: sisa slot terapis
                foreach ($items as &$it) {
                    if ($it['_k'] !== $nama) {
                        continue;
                    }
                    if ($lewat === 0 && $staf !== null && $staf === $it['therapist_id'] && ! $it['_t'] || $lewat === 1 && ! $it['_t']) {
                        [$it['commission_amount'], $it['commission_label'], $it['_t'], $pasang] = [$jml, $label, true, true];
                    } elseif ($lewat === 0 && $staf !== null && $staf === $cs && ! $it['_c']) {
                        [$it['cs_commission_amount'], $it['cs_commission_label'], $it['_c'], $pasang] = [$jml, $label, true, true];
                    }
                    if ($pasang) {
                        break;
                    }
                }
                unset($it);
                if ($pasang) {
                    break;
                }
            }
            if (! $pasang && $items) {
                // Nama tak cocok (komisi isi paket/voucher memakai nama komponen): tempelkan ke item milik staf itu, atau item pertama, supaya total komisi tetap utuh
                $idx = 0;
                foreach ($items as $i => $it) {
                    if ($staf !== null && $staf === $it['therapist_id']) {
                        $idx = $i;
                        break;
                    }
                }
                $kolom = $staf !== null && $staf === $cs && $items[$idx]['therapist_id'] !== $staf ? 'cs_commission' : 'commission';
                $items[$idx][$kolom.'_amount'] += $jml;
                $items[$idx][$kolom.'_label'] ??= $label;
                $this->tambah('komisi_nama_beda');
                $this->tambah('komisi_nama_beda_rp', $jml);
            } elseif (! $pasang) {
                $this->tambah('komisi_tak_cocok');
                $this->tambah('komisi_tak_cocok_rp', $jml);
            }
        }
    }

    // Faktur belum lunas: hanya ada di laporan "Faktur belum lunas", tanpa item
    private function belumLunas(): void
    {
        $n = 0;
        foreach (DB::table('raw_outstandinginvoice')->where('branch', $this->cab)->where('invoice', '<>', 'Total')->orderBy('row_no')->get() as $r) {
            // laporan belum lunas yang lebih tua dari file penjualan: faktur yang sudah lunas/void di file penjualan tidak dikembalikan ke belum lunas
            if (DB::table('sales')->where('invoice_no', "ZW-{$this->kode}-{$r->invoice}")->whereIn('status', ['completed', 'void'])->exists()) {
                $this->tambah('belum_lunas_basi');
                continue;
            }
            $total = max(0, Norm::uang($r->gross_total));
            $data = [
                'branch_id' => $this->cabangDari($r->location), 'channel' => 'online', 'origin' => 'zenwel', 'customer_id' => $this->namaUnik($r->customer), 'cashier_id' => $this->sistem, 'subtotal' => $total, 'discount_total' => 0,
                'grand_total' => $total, 'status' => 'unpaid', 'refund_status' => 'none', 'sold_at' => Norm::utc($r->invoice_date), 'due_on' => Norm::tanggal($r->due_date),
                'note' => 'Riwayat Zenwel | belum lunas | pelanggan: '.Norm::teks($r->customer), 'updated_at' => now(),
            ];
            DB::transaction(fn () => $this->simpanFaktur("ZW-{$this->kode}-{$r->invoice}", $data));
            $n++;
        }
        $this->catat("faktur belum lunas: $n".(($this->stat['belum_lunas_basi'] ?? 0) ? " ({$this->stat['belum_lunas_basi']} dilewati: sudah lunas di file penjualan, laporan belum lunas lebih tua)" : ''));
    }

    // Faktur void yang bernilai (dibatalkan sebelum dibayar, tanpa item); yang bernilai 0 tidak diimpor
    private function void(): void
    {
        $n = $nol = 0;
        foreach (DB::table('raw_salesvoided')->where('branch', $this->cab)->where('invoice_number', '<>', 'Total')->orderBy('row_no')->get() as $r) {
            $total = max(0, Norm::uang($r->amount));
            $no = "ZW-{$this->kode}-{$r->invoice_number}";
            if ($total === 0 || DB::table('sales')->where('invoice_no', $no)->exists()) {
                $nol++;

                continue;
            }
            $data = [
                'branch_id' => $this->cabangDari($r->location_name), 'channel' => strtoupper((string) $r->source_by_name) === 'ONLINE' ? 'online' : 'pos', 'origin' => 'zenwel', 'customer_id' => $this->namaUnik($r->customer_name), 'cashier_id' => $this->sistem,
                'subtotal' => $total, 'discount_total' => 0, 'grand_total' => $total, 'status' => 'void', 'refund_status' => 'none', 'sold_at' => Norm::utc($r->invoice_date),
                'note' => 'Riwayat Zenwel | void oleh '.(Norm::teks($r->modified_by_name) ?: '-').' | pelanggan: '.Norm::teks($r->customer_name), 'updated_at' => now(),
            ];
            DB::transaction(fn () => $this->simpanFaktur($no, $data));
            $n++;
        }
        $this->catat("faktur void bernilai: $n (dilewati: $nol, bernilai 0 atau sudah ada sebagai faktur)");
    }

    // Pelanggan dari nama bila tepat satu di daftar pelanggan Zenwel; ambigu atau tak ada = null
    private function namaUnik(?string $nama): ?int
    {
        $id = $this->nama[Norm::kunci($nama)] ?? 0;

        return $id ?: null;
    }

    // Faktur riwayat "Magic Card Membership" tertua = pembelian member: ditautkan ke pelanggan yang member_id-nya sudah diisi zenwel:master (laporan Member baru membaca cabang dan penjual dari faktur ini)
    private function member(): void
    {
        $n = DB::update("UPDATE customers c JOIN (SELECT s.customer_id, MIN(s.id) AS sale_id FROM sales s JOIN sale_items i ON i.sale_id = s.id
            WHERE s.branch_id = ? AND s.origin = 'zenwel' AND s.status = 'completed' AND s.customer_id IS NOT NULL AND i.item_name LIKE 'Magic Card Membership%' GROUP BY s.customer_id) x ON x.customer_id = c.id
            SET c.member_sale_id = x.sale_id WHERE c.member_id IS NOT NULL AND c.member_sale_id IS NULL", [$this->cabangId]);
        $this->tambah('member_ditautkan', $n);
    }

    // ---------------------------------------------------------------- agenda

    private function agenda(): void
    {
        $detail = DB::table('raw_appointmentdetail')->where('branch', $this->cab)->orderBy('row_no')->get();
        $batal = DB::table('raw_appointmentcancellation')->where('branch', $this->cab)->orderBy('row_no')->get();
        $tanpa = $this->staf('Zenwel (tanpa terapis)');   // agenda batal tidak mencatat terapis
        foreach ($detail->chunk(200) as $paket) {
            DB::transaction(function () use ($paket) {
                foreach ($paket as $r) {
                    $this->satuAgenda($r->ref, $r->client, $r->service, $r->scheduled_date, $r->start_time, $r->end_time, Norm::uang($r->price), self::STATUS_AGENDA[$r->status] ?? 'booked', $this->staf($r->staff), $r->invoice_number, Norm::createdAgenda($r->created), null);
                    isset(self::STATUS_AGENDA[$r->status]) || $this->tambah('agenda_status_tak_dikenal');
                }
            });
        }
        foreach ($batal->chunk(200) as $paket) {
            DB::transaction(function () use ($paket, $tanpa) {
                foreach ($paket as $r) {
                    $a = Norm::teks($r->reason) ?: 'Tanpa alasan';
                    $alasan = $this->alasan[Norm::kunci($a)] ??= (int) DB::table('cancellation_reasons')->insertGetId(['name' => $a, 'is_active' => 0, 'created_at' => now(), 'updated_at' => now()]);
                    $this->satuAgenda($r->ref, $r->client, $r->service, $r->scheduled_date, null, null, Norm::uang($r->price), 'cancelled', $tanpa, null, Norm::utc($r->cancelled_date), $alasan);
                }
            });
        }
        // agenda riwayat yang sudah tidak ada di ekspor terbaru (dihapus/dipindah di Zenwel) ikut dihapus supaya cermin ekspor; hanya bila file detail terisi
        if ($detail->isNotEmpty()) {
            $masih = [];
            foreach ($detail->pluck('ref')->merge($batal->pluck('ref')) as $ref) {
                $masih["ZW-{$this->kode}-$ref"] = true;
            }
            $usang = array_filter(array_column(DB::select("SELECT id, number FROM appointments WHERE origin = 'zenwel' AND branch_id = ? AND number LIKE ?", [$this->cabangId, "ZW-{$this->kode}-%"]), 'number', 'id'), fn ($no) => ! isset($masih[$no]));
            foreach (array_chunk(array_keys($usang), 200) as $ids) {
                DB::table('appointments')->whereIn('id', $ids)->delete();   // item agenda ikut terhapus (cascade)
            }
            $this->tambah('agenda_dihapus', count($usang));
        }
        $this->catat(sprintf('agenda: %d baru, %d diperbarui, %d batal; %d pelanggan dibuat dari nama agenda; %d layanan riwayat dibuat', $this->stat['agenda_baru'] ?? 0, $this->stat['agenda_diperbarui'] ?? 0, $this->stat['agenda_batal'] ?? 0, $this->stat['pelanggan_dari_agenda'] ?? 0, $this->stat['layanan_riwayat'] ?? 0));
    }

    private function satuAgenda(string $ref, ?string $klien, ?string $layanan, ?string $tgl, ?string $mulai, ?string $selesai, int $harga, string $status, ?int $terapis, ?string $inv, ?string $dibuat, ?int $alasan): void
    {
        $start = Norm::utc($tgl, $mulai ?: '10:00');
        $end = Norm::utc($tgl, $selesai ?: null) ?? $start;
        if ($end <= $start) {
            $end = date('Y-m-d H:i:s', strtotime($start.' +60 minutes'));
        }
        $menit = max(15, (int) ((strtotime($end) - strtotime($start)) / 60));
        $variant = $this->variant((string) $layanan, $harga, $menit);
        // agenda yang belum berjalan (booked) memakai layanan AKTIF katalog cabang + bahan, supaya langsung bisa dikerjakan dan dibayar di Kasir
        $aktif = $status === 'booked' ? $this->varianAktif((string) $layanan) : null;
        $noInv = $inv ? "ZW-{$this->kode}-$inv" : null;
        $pelanggan = ($noInv ? ($this->fakturPelanggan[$noInv] ?? null) : null) ?? $this->namaUnik($klien) ?? $this->pelangganDariNama($klien);
        $nomor = "ZW-{$this->kode}-$ref";
        $data = [
            'branch_id' => $this->cabangId, 'customer_id' => $pelanggan, 'start_at' => $start, 'status' => $status, 'source' => 'other', 'origin' => 'zenwel', 'cancel_reason_id' => $alasan,
            'cancelled_by' => $status === 'cancelled' ? $this->sistem : null, 'notes' => 'Riwayat Zenwel | klien: '.Norm::teks($klien), 'created_by' => $this->sistem, 'updated_at' => now(),
        ];
        $ada = DB::table('appointments')->where('number', $nomor)->first(['id', 'origin']);
        if ($ada && $ada->origin !== 'zenwel') {
            throw new RuntimeException("Agenda $nomor sudah ada sebagai agenda POS, tidak boleh ditimpa");
        }
        if ($ada) {
            DB::table('appointment_items')->where('appointment_id', $ada->id)->delete();
            DB::table('appointments')->where('id', $ada->id)->update($data);
            $aid = (int) $ada->id;
            $this->tambah('agenda_diperbarui');
        } else {
            $aid = (int) DB::table('appointments')->insertGetId(['number' => $nomor, 'created_at' => $dibuat ?? now()] + $data);
            $this->tambah('agenda_baru');
        }
        $status === 'cancelled' && $this->tambah('agenda_batal');
        DB::table('appointment_items')->insert(['appointment_id' => $aid, 'variant_id' => $aktif[0] ?? $variant, 'therapist_id' => $terapis ?? $this->staf('Zenwel (tanpa terapis)'), 'start_at' => $start, 'end_at' => $end, 'options' => ($aktif[1] ?? null) ? json_encode([['product_id' => $aktif[1]]]) : null]);
        $aktif && $this->tambah('agenda_ke_layanan_aktif');
        if ($noInv) {
            DB::update('UPDATE sales SET appointment_id = ? WHERE invoice_no = ? AND appointment_id IS NULL', [$aid, $noInv]);
        }
    }

    // "Traditional Massage 90" - Oil jasmine" -> [id varian aktif katalog cabang (nama induk + durasi), id produk bahan atau null]; null bila tak ada padanan
    private function varianAktif(string $layanan): ?array
    {
        if ($this->katalogAktif === null) {
            $this->katalogAktif = [];
            $pil = [];
            foreach (DB::select('SELECT m.service_id, p.id, p.name FROM service_materials m JOIN products p ON p.id = m.product_id WHERE m.is_choice = 1') as $p) {
                $pil[$p->service_id][(int) $p->id] = $p->name;
            }
            foreach (DB::select("SELECT s.id, s.name, v.id AS vid, v.duration_min FROM services s JOIN service_variants v ON v.service_id = s.id JOIN service_categories k ON k.id = s.category_id
                WHERE s.branch_id = ? AND s.is_active = 1 AND v.is_active = 1 AND k.name <> 'Riwayat Zenwel' ORDER BY v.id", [$this->cabangId]) as $s) {
                $this->katalogAktif[str_replace('"', '', Norm::kunci($s->name)).'|'.$s->duration_min] ??= [(int) $s->vid, $pil[$s->id] ?? []];
            }
        }
        $nama = Norm::teks($layanan);
        $pos = mb_strrpos($nama, ' - ');
        [$sn, $vn] = $pos !== false ? [mb_substr($nama, 0, $pos), mb_substr($nama, $pos + 3)] : [$nama, ''];
        if (! preg_match('/^(.*?)\s*(\d+)\s*(?:"|menit)?\s*$/u', $sn, $m) || ! ($k = $this->katalogAktif[str_replace(['"', '“', '”'], '', Norm::kunci($m[1])).'|'.$m[2]] ?? null)) {
            return null;
        }
        // bahan: nama varian Zenwel ("Oil jasmine") dicocokkan ke pilihan bahan layanan itu; hanya bila ada 2+ pilihan (aturan Agenda)
        $kunci = fn (string $s) => preg_replace('/[^a-z]/', '', preg_replace('/^oil\s+/', '', mb_strtolower($s)));
        $oil = null;
        if ($vn !== '' && count($k[1]) >= 2) {
            foreach ($k[1] as $id => $n) {
                [$a, $b] = [$kunci($vn), $kunci($n)];
                if ($a !== '' && $b !== '' && (str_starts_with($a, $b) || str_starts_with($b, $a))) {
                    $oil = $id;
                    break;
                }
            }
        }

        return [$k[0], $oil];
    }

    // appointments.customer_id wajib: nama yang tidak bisa dicocokkan dibuat sebagai pelanggan tanpa telepon (satu per nama), dilaporkan
    private function pelangganDariNama(?string $nama): int
    {
        $n = Norm::teks($nama) ?: 'Tanpa nama';
        $k = 'agenda:'.mb_strtolower($n);

        return $this->zid[$k] ??= (function () use ($n) {
            // run ulang: pakai lagi pelanggan yang dulu dibuat dari nama ini (bukan dobel)
            $ada = DB::table('customers')->where('branch_id', $this->cabangId)->whereNull('zenwel_id')->whereNull('phone')->where('name', $n)->where('notes', 'like', 'Dibuat dari agenda riwayat Zenwel%')->value('id');
            if ($ada) {
                return (int) $ada;
            }
            $this->tambah('pelanggan_dari_agenda');

            return (int) DB::table('customers')->insertGetId(['name' => $n, 'branch_id' => $this->cabangId, 'notes' => 'Dibuat dari agenda riwayat Zenwel (tanpa telepon)', 'created_at' => now(), 'updated_at' => now()]);
        })();
    }

    // Varian layanan POS yang cocok dengan nama layanan Zenwel; bila tak ada dibuat layanan+varian nonaktif ("Riwayat Zenwel") supaya relasi tetap utuh
    private function variant(string $layanan, int $harga, int $menit): int
    {
        $nama = Norm::teks($layanan) ?: 'Layanan tanpa nama';
        $k = Norm::kunci($nama);
        if (isset($this->varian[$k])) {
            return $this->varian[$k];
        }
        $pos = mb_strrpos($nama, ' - ');
        [$sn, $vn] = $pos !== false ? [mb_substr($nama, 0, $pos), mb_substr($nama, $pos + 3)] : [$nama, 'Standar'];
        $kat = DB::table('service_categories')->where('name', 'Riwayat Zenwel')->value('id') ?? DB::table('service_categories')->insertGetId(['name' => 'Riwayat Zenwel', 'sort_order' => 999, 'created_at' => now(), 'updated_at' => now()]);
        $svc = DB::table('services')->where('branch_id', $this->cabangId)->where('name', $sn)->value('id')
            ?? DB::table('services')->insertGetId(['branch_id' => $this->cabangId, 'category_id' => $kat, 'name' => mb_substr($sn, 0, 255), 'is_active' => 0, 'created_at' => now(), 'updated_at' => now()]);
        $vid = DB::table('service_variants')->where('service_id', $svc)->where('name', $vn)->value('id')
            ?? DB::table('service_variants')->insertGetId(['service_id' => $svc, 'name' => mb_substr($vn, 0, 255), 'duration_min' => min($menit, 32000), 'base_price' => max(0, $harga), 'is_active' => 0, 'created_at' => now(), 'updated_at' => now()]);
        $this->tambah('layanan_riwayat');

        return $this->varian[$k] = (int) $vid;
    }

    // ---------------------------------------------------------------- voucher

    // Voucher yang masih valid di Zenwel -> voucher_codes (kode lama tetap bisa dipakai di Kasir)
    private function voucher(): void
    {
        $v = (new VoucherImpor($this->cab, $this->cabangId, $this->sistem))->jalankan();
        foreach ($v as $k => $n) {
            if (is_array($n)) {
                $this->stat[$k] = array_values(array_unique($n));
            } else {
                $this->tambah($k, $n);
            }
        }
        $this->catat(sprintf('voucher: %d aktif (sisa %d pemakaian layanan, saldo gift Rp%s), %d terpakai, %d dibatalkan (refund), %d diperbarui, %d dilewati; %d pemakaian tertaut ke kode; %d tanpa batas layanan',
            $v['voucher_active'] ?? 0, $v['voucher_sisa_pakai'] ?? 0, number_format($v['voucher_gift_saldo'] ?? 0, 0, ',', '.'), $v['voucher_used'] ?? 0, $v['voucher_cancelled'] ?? 0, $v['voucher_diperbarui'] ?? 0, $v['voucher_dilewati'] ?? 0,
            $v['voucher_pakai_tertaut'] ?? 0, count($this->stat['voucher_tanpa_layanan'] ?? [])));
    }

    // ---------------------------------------------------------------- poin

    // Riwayat poin Zenwel (didapat/refund). Saldo sudah dimigrasi 30 Nov, jadi point_ledger tidak disentuh. Kunci sumber = hash baris.
    private function poin(): void
    {
        $dilihat = [];
        $n = $tanpa = 0;
        DB::transaction(function () use (&$dilihat, &$n, &$tanpa) {
            foreach (DB::table('raw_pointredemable')->where('branch', $this->cab)->where('date', '<>', 'Total')->orderBy('row_no')->get() as $r) {
                $noInv = $r->invoice_no ? "ZW-{$this->kode}-{$r->invoice_no}" : null;
                $cid = ($noInv ? ($this->fakturPelanggan[$noInv] ?? null) : null) ?? $this->namaUnik($r->customer);
                if (! $cid) {
                    $cid = $this->pelangganDariNama($r->customer);   // riwayat poin jangan dibuang: pelanggan tanpa telepon dibuat dari nama
                    $tanpa++;
                }
                $status = strtolower($r->status) === 'refund' ? 'refund' : 'earned';
                $pt = (int) round((float) $r->point);
                $dasar = implode('|', [$this->cab, $r->date, $r->invoice_no, Norm::kunci($r->customer), $status, $pt]);
                $dilihat[$dasar] = ($dilihat[$dasar] ?? 0) + 1;   // baris yang persis sama diberi nomor urut
                $sid = $noInv ? DB::table('sales')->where('invoice_no', $noInv)->value('id') : null;
                DB::statement('INSERT INTO zenwel_points (customer_id, sale_id, status, points, occurred_at, source_key) VALUES (?, ?, ?, ?, ?, ?)
                    ON DUPLICATE KEY UPDATE customer_id = VALUES(customer_id), sale_id = VALUES(sale_id), status = VALUES(status), points = VALUES(points), occurred_at = VALUES(occurred_at)',
                    [$cid, $sid, $status, $pt, Norm::utc($r->date), sha1($dasar.'|'.$dilihat[$dasar])]);
                $n++;
                $this->tambah('poin_jumlah', $pt);   // dibandingkan di Rekon; pelanggan bisa lintas cabang, jadi tidak dihitung lewat cabang pelanggan
            }
        });
        $this->tambah('poin_baris', $n);
        $this->tambah('poin_pelanggan_dari_nama', $tanpa);
        $this->catat("riwayat poin: $n baris, $tanpa memakai pelanggan yang dibuat dari nama (tidak ada telepon/nama unik di daftar pelanggan)");
    }
}
