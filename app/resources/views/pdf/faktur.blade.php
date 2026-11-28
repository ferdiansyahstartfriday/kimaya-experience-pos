<!doctype html>
<html lang="id">
<head>
<meta charset="utf-8">
<style>
    body { font-family: DejaVu Sans, sans-serif; font-size: 11px; color: #2B2B2B; }
    h1 { font-size: 18px; margin: 0; }
    h2 { font-size: 13px; margin: 22px 0 6px; }
    .muted { color: #8C8C8C; }
    table { width: 100%; border-collapse: collapse; }
    th { text-align: left; background: #F1F1F1; padding: 6px 8px; font-size: 10px; }
    td { padding: 6px 8px; border-bottom: 1px solid #E4E4E4; }
    .r { text-align: right; }
    .total td { font-weight: bold; font-size: 12px; border-bottom: 0; }
    .kode { font-family: DejaVu Sans Mono, monospace; font-size: 13px; font-weight: bold; letter-spacing: 1px; }
    .box { border: 1px solid #E4E4E4; padding: 8px 10px; margin-top: 6px; }
</style>
</head>
<body>
    <h1>Kimaya Experience</h1>
    <div class="muted">Faktur pembelian online</div>

    <table style="margin-top: 14px;">
        <tr>
            <td style="border: 0; padding-left: 0;">
                <b>No. faktur</b><br>{{ $faktur->invoice_no }}<br><br>
                <b>No. pesanan</b><br>{{ $o->order_no }}
            </td>
            <td style="border: 0;">
                <b>Tanggal bayar</b><br>{{ $tgl }}<br><br>
                <b>Cabang</b><br>{{ $cabang }}
            </td>
            <td style="border: 0;">
                <b>Pembeli</b><br>{{ $o->buyer_name }}<br>{{ $o->buyer_phone }}<br><br>
                <b>Pembayaran</b><br>Transfer bank
            </td>
        </tr>
    </table>

    <h2>Rincian</h2>
    <table>
        <thead><tr><th>Item</th><th class="r">Jumlah</th><th class="r">Harga</th><th class="r">Subtotal</th></tr></thead>
        <tbody>
        @foreach ($items as $i)
            <tr><td>{{ $i->item_name }}</td><td class="r">{{ $i->qty }}</td><td class="r">Rp {{ number_format($i->price, 0, ',', '.') }}</td><td class="r">Rp {{ number_format($i->price * $i->qty, 0, ',', '.') }}</td></tr>
        @endforeach
            @if ($o->discount_total > 0)
                <tr><td colspan="3" class="r">Diskon kupon</td><td class="r">-Rp {{ number_format($o->discount_total, 0, ',', '.') }}</td></tr>
            @endif
            <tr><td colspan="3" class="r">Kode unik</td><td class="r">Rp {{ number_format($o->unique_code, 0, ',', '.') }}</td></tr>
            <tr class="total"><td colspan="3" class="r">Total dibayar</td><td class="r">Rp {{ number_format($o->payable_total, 0, ',', '.') }}</td></tr>
        </tbody>
    </table>

    @if ($memberId)
        <h2>Magic Card</h2>
        <div class="box">Member ID: <span class="kode">{{ $memberId }}</span></div>
    @endif

    @if (count($kode))
        <h2>Data voucher</h2>
        <table>
            <thead><tr><th>Kode</th><th>Voucher</th><th>Berlaku sampai</th><th>Status</th></tr></thead>
            <tbody>
            @foreach ($kode as $c)
                <tr><td class="kode">{{ $c->code }}</td><td>{{ $c->name }}</td><td>{{ $c->berlaku }}</td><td>{{ $c->status === 'used' ? 'Sudah dipakai' : 'Aktif' }}</td></tr>
            @endforeach
            </tbody>
        </table>
        <p class="muted">Tunjukkan kode ke kasir di cabang Kimaya. Satu kode untuk satu kali pakai. Status di atas sesuai saat faktur ini diunduh.</p>
    @endif
</body>
</html>
