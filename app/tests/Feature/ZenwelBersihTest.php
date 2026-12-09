<?php

namespace Tests\Feature;

use App\Support\Zenwel\Bersih;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use RuntimeException;
use Tests\TestCase;

// Lapisan 2 (staging raw_* -> tabel POS): faktur, refund sebagai faktur kredit, komisi, tip, pelanggan, agenda, poin, idempotensi, dry-run.
class ZenwelBersihTest extends TestCase
{
    use RefreshDatabase;

    private const CAB = 'kimaya surabaya';

    protected function setUp(): void
    {
        parent::setUp();
        DB::table('branches')->insert(['code' => 'SBY', 'name' => 'Kimaya Surabaya', 'zenwel_name' => 'Kimaya SPA Surabaya', 'created_at' => now(), 'updated_at' => now()]);
        $this->isiStaging();
    }

    private function raw(string $jenis, array $baris): void
    {
        static $no = 0;
        foreach ($baris as $b) {
            DB::table("raw_$jenis")->insert(['branch' => self::CAB, 'source_file' => "$jenis.csv", 'row_no' => ++$no] + $b);
        }
    }

    private function isiStaging(): void
    {
        $this->raw('clientlist', [['client_id' => 'C1', 'name' => 'Rina', 'mobile_number' => '0812-3456-7890', 'gender' => 'F', 'appointments' => '3', 'no_shows' => '0', 'total_sales' => '180.000,00']]);
        $dasar = ['location' => 'Kimaya SPA Surabaya', 'receipt_no' => 'R', 'date' => '2026-01-05', 'time' => '10:00', 'sales_by' => 'Intan', 'serve_by' => 'Nabila', 'source' => 'POS', 'sales_type' => 'Service', 'customer_mobile' => '081234567890', 'sales_discount' => '0', 'tax' => '0', 'sales_by_voucher_redemption' => '0'];
        $this->raw('salesitembydate', [
            $dasar + ['invoice_no' => '100', 'sales_status' => 'PAID', 'item' => '&ldquo;Divine&rdquo; Massage - Oil', 'qty' => '1.00', 'gross_sales' => '200000.00', 'discount' => '20000.00', 'discount_name' => 'Promo Jan', 'total_sales' => '180000.00'],
            // refund = faktur kredit: baris minus
            $dasar + ['invoice_no' => '101', 'sales_status' => 'REFUNDED', 'item' => 'Body Scrub', 'qty' => '-1.00', 'gross_sales' => '-100000.00', 'discount' => '0.00', 'total_sales' => '-100000.00'],
            // total ringkasan Zenwel tidak boleh ikut
            ['location' => 'Kimaya SPA Surabaya', 'receipt_no' => 'Total', 'invoice_no' => null, 'gross_sales' => '100000.00'],
        ]);
        $this->raw('staffcommissidetailed', [
            ['invoice_no' => '100', 'staff_member' => 'Nabila', 'item' => '"Divine" Massage', 'variant_name' => 'Oil', 'commission_rate' => '5%', 'commission_amount' => '9000'],
            ['invoice_no' => '101', 'staff_member' => 'Nabila', 'item' => 'Body Scrub', 'variant_name' => null, 'commission_rate' => '-5%', 'commission_amount' => '-5000'],
        ]);
        $this->raw('tipscollected', [['invoice_no' => '100', 'staff_name' => 'Nabila', 'amount' => '10000.00']]);
        $this->raw('paymentlog', [
            ['invoice_no' => '100', 'transaction' => 'Sales', 'amount' => '200000.00', 'change_amount' => '10000.00', 'net_amount' => '190000.00', 'payment_method' => 'CASH'],
            ['invoice_no' => '101', 'transaction' => 'Refund', 'amount' => '-100000.00', 'net_amount' => '-100000.00', 'payment_method' => 'QRIS BCA'],
        ]);
        $this->raw('outstandinginvoice', [['invoice' => '102', 'location' => 'Kimaya SPA Surabaya', 'invoice_date' => '2026-01-06', 'due_date' => '2026-02-06', 'customer' => 'Rina', 'gross_total' => '75000.00']]);
        $this->raw('salesvoided', [
            ['invoice_number' => '103', 'invoice_date' => '2026-01-07', 'location_name' => 'Kimaya SPA Surabaya', 'customer_name' => 'Rina', 'amount' => '50000.00', 'modified_by_name' => 'Intan'],
            ['invoice_number' => '104', 'invoice_date' => '2026-01-07', 'location_name' => 'Kimaya SPA Surabaya', 'customer_name' => 'Rina', 'amount' => '0.00'],
        ]);
        $this->raw('appointmentdetail', [['ref' => 'AP1', 'client' => 'Rina', 'staff' => 'Nabila', 'service' => 'Layanan Baru - Varian X', 'scheduled_date' => '2026-01-05', 'start_time' => '10:00', 'end_time' => '11:00', 'price' => '200.000,00', 'invoice_number' => '100', 'status' => 'COMPLETED', 'created' => '2026-01-05 09:00:00']]);
        $this->raw('appointmentcancellation', [['ref' => 'AP2', 'client' => 'Tamu Baru', 'service' => 'Layanan Baru - Varian X', 'scheduled_date' => '01 Peb 2026', 'cancelled_date' => '01 Peb 2026', 'reason' => 'Rebooking', 'price' => '100.000,00']]);
        $v = ['invoice_no' => '100', 'date' => '2026-01-05', 'customer' => 'Rina', 'location' => 'Kimaya SPA Surabaya'];
        $this->raw('vouchersales', [
            $v + ['type' => 'Service Voucher', 'code' => 'abc12345', 'display_name' => 'Service Voucher (Flash Sale TM 60&quot;) ', 'expiry' => '2027-01-31 23:59:59', 'status' => 'Valid', 'total_sales' => '500000.00', 'total' => '5x', 'redemeed' => '1x', 'remaining' => '4x'],
            $v + ['type' => 'Service Voucher', 'code' => 'PAKET001', 'display_name' => 'Service Voucher (Voucher Signature Lymphatic Massage Basic 3x) ', 'expiry' => 'No Expiry', 'status' => 'Valid', 'total_sales' => '0.00', 'total' => '3x', 'redemeed' => '0x', 'remaining' => '3x'],
            $v + ['type' => 'Gift Voucher', 'code' => 'GIFT0001', 'display_name' => 'Gift Voucher (GIFT VOUCHER 300K)', 'expiry' => '2027-02-11 23:59:59', 'status' => 'Valid', 'total_sales' => '300000.00', 'total' => '300000.00', 'redemeed' => '222000.00', 'remaining' => '78000.00'],
            $v + ['type' => 'Service Voucher', 'code' => 'HABIS001', 'display_name' => 'Service Voucher (Flash Sale TM 60&quot;) ', 'expiry' => '2026-12-31 23:59:59', 'status' => 'Redeemed', 'total_sales' => '100000.00', 'total' => '1x', 'redemeed' => '1x', 'remaining' => '0x'],
            $v + ['type' => 'Service Voucher', 'code' => 'KEMBALI1', 'display_name' => 'Service Voucher (Flash Sale TM 60&quot;) ', 'expiry' => '2027-01-31 23:59:59', 'status' => 'Refunded', 'total_sales' => '100000.00', 'total' => '1x', 'redemeed' => '0x', 'remaining' => '1x'],
        ]);
        // faktur 105 membayar dengan voucher HABIS001; REDONLY1 dibeli sebelum rentang ekspor penjualan (hanya ada di penukaran)
        $this->raw('salesitembydate', [['location' => 'Kimaya SPA Surabaya', 'receipt_no' => 'R', 'invoice_no' => '105', 'date' => '2026-03-02', 'time' => '14:00', 'sales_by' => 'Intan', 'serve_by' => 'Nabila', 'source' => 'POS', 'sales_type' => 'Service',
            'customer_mobile' => '081234567890', 'sales_status' => 'PAID', 'item' => 'Body Scrub', 'qty' => '1.00', 'gross_sales' => '100000.00', 'discount' => '0.00', 'tax' => '0', 'sales_by_voucher_redemption' => '100000', 'total_sales' => '0.00']]);
        $this->raw('paymentlog', [['invoice_no' => '105', 'transaction' => 'Sales', 'amount' => '100000.00', 'net_amount' => '0.00', 'payment_method' => 'VOUCHER (Redemption)']]);
        $this->raw('voucherredemption', [
            ['invoice_no' => '105', 'date' => '2026-03-02', 'customer' => 'Rina', 'type' => 'Service Voucher', 'code' => 'HABIS001', 'display_name' => 'x', 'expiry' => '2026-12-31 23:59:59', 'redeemtion_time' => '2026-03-02 14:00:00', 'status' => 'Redeemed', 'total' => '1x', 'redemeed' => '1x', 'remaining' => '0x'],
            ['invoice_no' => '200', 'date' => '2026-01-20', 'customer' => 'Rina', 'type' => 'Gift Voucher', 'code' => 'REDONLY1', 'display_name' => 'Gift Voucher (GIFT E-VOUCHER)', 'expiry' => '2026-05-21 23:59:59', 'redeemtion_time' => '2026-01-20 10:00:00', 'status' => 'Expired', 'total' => '300000.00', 'redemeed' => '180000.00', 'remaining' => '120000.00'],
        ]);
        $this->raw('pointredemable', [
            ['date' => '2026-01-05', 'invoice_no' => '100', 'customer' => 'Rina', 'status' => 'Earned', 'point' => '180.00'],
            ['date' => '2026-01-05', 'invoice_no' => '101', 'customer' => 'Rina', 'status' => 'Refund', 'point' => '-100.00'],
        ]);
    }

    private function jalan(bool $dry = false): array
    {
        return (new Bersih(self::CAB, fn () => null))->jalankan($dry);
    }

    private function hitung(): array
    {
        return [DB::table('customers')->count(), DB::table('sales')->count(), DB::table('sale_items')->count(), DB::table('appointments')->count(), DB::table('zenwel_points')->count(), DB::table('sale_payments')->count()];
    }

    public function test_faktur_normal_lengkap_dengan_item_komisi_tip_dan_pembayaran(): void
    {
        $this->jalan();
        $c = DB::table('customers')->where('zenwel_id', 'C1')->first();
        $s = DB::table('sales')->where('invoice_no', 'ZW-SBY-100')->first();
        $this->assertSame('zenwel', $s->origin);
        $this->assertSame('completed', $s->status);
        $this->assertSame($c->id, $s->customer_id);   // dicocokkan lewat telepon
        $this->assertSame([200000, 20000, 180000, 10000], [(int) $s->subtotal, (int) $s->discount_total, (int) $s->grand_total, (int) $s->tip_total]);
        $i = DB::table('sale_items')->where('sale_id', $s->id)->first();
        $this->assertSame('"Divine" Massage - Oil', $i->item_name);   // entitas HTML dirapikan
        $this->assertSame(9000, (int) $i->commission_amount);
        $this->assertSame('preset', $i->discount_kind);
        $this->assertSame(180000, (int) $i->net_amount);
        $p = DB::table('sale_payments')->where('sale_id', $s->id)->first();
        $this->assertSame(190000, (int) $p->amount);   // Net Amount
        $this->assertSame(10000, (int) DB::table('sale_tips')->where('sale_id', $s->id)->value('amount'));
        $this->assertSame(0, DB::table('point_ledger')->count());   // riwayat Zenwel tidak menyentuh buku poin
        $this->assertSame(0, DB::table('stock_movements')->count());
    }

    public function test_refund_menjadi_faktur_kredit(): void
    {
        $this->jalan();
        $s = DB::table('sales')->where('invoice_no', 'ZW-SBY-101')->first();
        $this->assertSame(['void', 'refunded'], [$s->status, $s->refund_status]);
        $i = DB::table('sale_items')->where('sale_id', $s->id)->first();
        $this->assertSame([0, 100000, 1, 5000], [(int) $i->price, (int) $i->net_amount, (int) $i->qty, (int) $i->commission_amount]);   // harga 0, net = jumlah refund, komisi positif
        $this->assertSame(100000, (int) DB::table('sale_payments')->where('sale_id', $s->id)->value('amount'));   // baris Refund, bukan Sales
    }

    public function test_belum_lunas_void_agenda_dan_poin(): void
    {
        $this->jalan();
        $u = DB::table('sales')->where('invoice_no', 'ZW-SBY-102')->first();
        $this->assertSame(['unpaid', '2026-02-06', 75000], [$u->status, $u->due_on, (int) $u->grand_total]);
        $this->assertSame(0, DB::table('sale_items')->where('sale_id', $u->id)->count());
        $this->assertSame('void', DB::table('sales')->where('invoice_no', 'ZW-SBY-103')->value('status'));
        $this->assertSame(0, DB::table('sales')->where('invoice_no', 'ZW-SBY-104')->count());   // void bernilai 0 dilewati

        $a = DB::table('appointments')->where('number', 'ZW-SBY-AP1')->first();
        $this->assertSame(['done', 'zenwel'], [$a->status, $a->origin]);
        $this->assertSame($a->id, DB::table('sales')->where('invoice_no', 'ZW-SBY-100')->value('appointment_id'));   // agenda tertaut ke faktur
        $b = DB::table('appointments')->where('number', 'ZW-SBY-AP2')->first();
        $this->assertSame('cancelled', $b->status);
        $this->assertSame('2026-02-01 03:00:00', $b->start_at);   // "01 Peb 2026" terbaca; agenda batal tanpa jam = 10:00 WIB = 03:00 UTC
        $this->assertSame(1, DB::table('service_variants')->where('name', 'Varian X')->count());   // layanan riwayat dibuat sekali

        $this->assertSame([180, -100], DB::table('zenwel_points')->orderBy('id')->pluck('points')->map(fn ($p) => (int) $p)->all());
    }

    public function test_semua_voucher_zenwel_diimpor_dengan_kode_asli_status_sisa_dan_riwayat_pemakaian(): void
    {
        $cat = DB::table('service_categories')->insertGetId(['name' => 'Massage', 'created_at' => now(), 'updated_at' => now()]);
        $svc = DB::table('services')->insertGetId(['branch_id' => DB::table('branches')->value('id'), 'category_id' => $cat, 'name' => 'Traditional Massage 60"', 'created_at' => now(), 'updated_at' => now()]);
        $stat = $this->jalan();
        $v = fn (string $k) => DB::table('voucher_codes')->where('code', $k)->first();

        $this->assertSame(6, DB::table('voucher_codes')->count());   // 5 dari penjualan + 1 yang hanya ada di penukaran
        $a = $v('ABC12345');   // kode apa adanya (huruf besar)
        $this->assertSame(['active', 4, null, '2027-01-31', 'sold', 500000], [$a->status, (int) $a->uses_left, $a->balance, $a->expires_on, $a->source, (int) $a->price]);
        $this->assertSame(DB::table('customers')->where('zenwel_id', 'C1')->value('id'), $a->customer_id);   // lewat faktur penjualannya
        $this->assertSame([['service_id' => $svc, 'variant_ids' => null]], json_decode($a->terms, true)['services']);   // "Flash Sale TM 60" = Traditional Massage 60"
        $p = $v('PAKET001');
        $this->assertSame(['2030-12-31', 3, 'free'], [$p->expires_on, (int) $p->uses_left, $p->source]);   // No Expiry; harga 0 = gratis
        $this->assertNull(json_decode($p->terms, true)['services']);   // paket: tanpa batas layanan, dilaporkan
        $this->assertSame(['Voucher Signature Lymphatic Massage Basic 3x'], $stat['voucher_tanpa_layanan']);
        $g = $v('GIFT0001');
        $this->assertSame([78000, null, 'active'], [(int) $g->balance, $g->uses_left, $g->status]);

        $h = $v('HABIS001');   // sisa 0 = terpakai, dengan faktur dan waktu penukaran terakhir
        $sale = DB::table('sales')->where('invoice_no', 'ZW-SBY-105')->value('id');
        $this->assertSame(['used', 0, $sale, '2026-03-02 07:00:00'], [$h->status, (int) $h->uses_left, $h->used_sale_id, $h->used_at]);
        $this->assertSame($h->id, DB::table('sale_payments')->where('sale_id', $sale)->value('voucher_code_id'));   // riwayat pemakaian tertaut
        $k = $v('KEMBALI1');
        $this->assertSame(['cancelled', 'Refund di Zenwel'], [$k->status, $k->cancel_reason]);
        $r = $v('REDONLY1');   // dibeli sebelum rentang ekspor: dari baris penukaran terakhir, Expired tapi masih bersisa
        $this->assertSame(['active', 120000, '2026-05-21'], [$r->status, (int) $r->balance, $r->expires_on]);
        $this->assertSame(1, $stat['voucher_dari_penukaran']);

        // kode yang sudah dipakai di POS: sisa tidak boleh naik lagi; kode yang sudah used tidak dihidupkan
        DB::table('voucher_codes')->where('code', 'ABC12345')->update(['uses_left' => 2]);
        DB::table('voucher_codes')->where('code', 'GIFT0001')->update(['status' => 'used', 'balance' => 0]);
        $this->jalan();
        $this->assertSame(2, (int) $v('ABC12345')->uses_left);
        $this->assertSame(['used', 0], [$v('GIFT0001')->status, (int) $v('GIFT0001')->balance]);
        $this->assertSame(6, DB::table('voucher_codes')->count());
    }

    public function test_pemilik_voucher_tanpa_faktur_dicocokkan_lewat_nama_dan_tidak_menebak_nama_ganda(): void
    {
        $v = ['invoice_no' => '900', 'date' => '2026-01-05', 'location' => 'Kimaya SPA Surabaya', 'type' => 'Gift Voucher', 'display_name' => 'Gift Voucher (X)', 'expiry' => '2027-01-31 23:59:59', 'status' => 'Valid', 'total_sales' => '100000.00', 'total' => '100000.00', 'redemeed' => '0.00', 'remaining' => '100000.00'];
        $this->raw('vouchersales', [
            $v + ['code' => 'NAMA0001', 'customer' => 'rina'],         // cocok satu pelanggan asli (huruf besar/kecil diabaikan)
            $v + ['code' => 'NAMA0002', 'customer' => 'Budi Baru'],    // tidak ada di mana pun: pelanggan tanpa telepon dibuat
            $v + ['code' => 'NAMA0003', 'customer' => 'Budi Baru'],    // pemilik yang sama, jangan dibuat dua kali
        ]);
        DB::table('customers')->insert([['name' => 'Ganda', 'phone' => '0811', 'created_at' => now(), 'updated_at' => now()], ['name' => 'Ganda', 'phone' => '0822', 'created_at' => now(), 'updated_at' => now()]]);
        $this->raw('vouchersales', [$v + ['code' => 'NAMA0004', 'customer' => 'Ganda']]);   // dua pelanggan berbeda: tidak ditebak

        $this->jalan();
        $this->jalan();   // jalankan ulang tidak menggandakan pelanggan
        $c = fn (string $k) => DB::table('voucher_codes')->where('code', $k)->value('customer_id');
        $this->assertSame(DB::table('customers')->where('zenwel_id', 'C1')->value('id'), $c('NAMA0001'));
        $this->assertNotNull($c('NAMA0002'));
        $this->assertSame($c('NAMA0002'), $c('NAMA0003'));
        $this->assertSame(1, DB::table('customers')->where('name', 'Budi Baru')->count());
        $this->assertNull($c('NAMA0004'));
    }

    public function test_agenda_riwayat_yang_hilang_dari_ekspor_terbaru_dihapus_dan_agenda_pos_aman(): void
    {
        $this->jalan();
        $cab = DB::table('branches')->where('code', 'SBY')->value('id');
        $base = ['branch_id' => $cab, 'customer_id' => DB::table('customers')->value('id'), 'created_by' => DB::table('users')->value('id'), 'start_at' => now(), 'status' => 'booked', 'source' => 'other', 'created_at' => now(), 'updated_at' => now()];
        DB::table('appointments')->insert([$base + ['number' => 'ZW-SBY-USANG', 'origin' => 'zenwel'], $base + ['number' => 'APT-POS-1', 'origin' => 'pos']]);
        $sebelum = DB::table('appointments')->count();
        $stat = $this->jalan();
        $this->assertSame(1, $stat['agenda_dihapus']);
        $this->assertSame($sebelum - 1, DB::table('appointments')->count());
        $this->assertTrue(DB::table('appointments')->where('number', 'APT-POS-1')->exists());   // agenda POS tidak disentuh
    }

    public function test_faktur_belum_lunas_basi_yang_sudah_lunas_di_file_penjualan_tidak_dikembalikan(): void
    {
        // faktur 100 sudah lunas di file penjualan, tapi laporan belum lunas yang lebih tua masih menuliskannya
        $this->raw('outstandinginvoice', [['invoice' => '100', 'location' => 'Kimaya SPA Surabaya', 'invoice_date' => '2026-01-05', 'due_date' => '2026-01-05', 'customer' => 'Rina', 'gross_total' => '180000.00']]);
        $stat = $this->jalan();
        $this->assertSame(1, $stat['belum_lunas_basi']);
        $this->assertSame('completed', DB::table('sales')->where('invoice_no', 'ZW-SBY-100')->value('status'));
    }

    public function test_kode_voucher_baru_berformat_zenwel_dan_kode_lama_tetap_dikenali(): void
    {
        $this->assertSame('KEV-AB12-CD34', \App\Support\Voucher::normal('kev ab12 cd34'));
        $this->assertSame('61HGTPCI', \App\Support\Voucher::normal(' 61hgtpci '));
    }

    public function test_jalankan_ulang_tidak_menggandakan(): void
    {
        $this->jalan();
        $awal = $this->hitung();
        $this->jalan();
        $this->assertSame($awal, $this->hitung());
    }

    public function test_rekonsiliasi_cocok_untuk_fixture(): void
    {
        $bersih = new Bersih(self::CAB, fn () => null);
        $stat = $bersih->jalankan(false);
        $md = (new \App\Support\Zenwel\Rekon(self::CAB, $bersih->idCabang(), $stat))->markdown();
        $this->assertStringContainsString('| Tip | 10.000 | 10.000 | sama |', $md);
        $this->assertStringContainsString('| Refund | 100.000 | 100.000 | sama |', $md);
        $this->assertStringContainsString('| Voucher semua status (jumlah kode) | 6 | 6 | sama |', $md);
        $this->assertStringContainsString('| Gift voucher: saldo sisa | 198.000 | 198.000 | sama |', $md);   // termasuk kode yang hanya ada di penukaran
        // satu-satunya selisih: faktur penukaran 200 (REDONLY1) tidak punya faktur di fixture, jadi tak tertaut
        $this->assertSame(1, substr_count(explode('## Perlu dilihat', $md)[0], '**') / 2);
    }

    public function test_dry_run_dibatalkan(): void
    {
        $stat = $this->jalan(true);
        $this->assertGreaterThan(0, $stat['faktur_baru']);   // angka nyata
        $this->assertSame(0, DB::table('sales')->count());
        $this->assertSame(0, DB::table('customers')->count());
    }

    public function test_lokasi_belum_dipetakan_gagal_jelas(): void
    {
        DB::table('branches')->update(['zenwel_name' => null]);
        $this->expectException(RuntimeException::class);
        $this->expectExceptionMessage('belum dipetakan');
        $this->jalan();
    }

    public function test_faktur_pos_tidak_boleh_tertimpa(): void
    {
        $kasir = DB::table('users')->insertGetId(['name' => 'Kasir', 'email' => 'k@tes.local', 'password' => 'x', 'role' => 'admin', 'created_at' => now(), 'updated_at' => now()]);
        DB::table('sales')->insert(['invoice_no' => 'ZW-SBY-100', 'branch_id' => DB::table('branches')->value('id'), 'origin' => 'pos', 'cashier_id' => $kasir, 'subtotal' => 1, 'discount_total' => 0, 'grand_total' => 1, 'status' => 'completed', 'sold_at' => now(), 'created_at' => now(), 'updated_at' => now()]);
        $this->expectException(RuntimeException::class);
        $this->jalan();
    }
}
