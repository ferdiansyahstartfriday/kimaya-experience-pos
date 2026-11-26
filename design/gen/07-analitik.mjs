// Layar 7: Analitik tab Laporan (Admin). KPI dengan delta + katalog laporan per kategori. 1440 x 1024.
import { C, frame, rect, text, icon, I, screen, badge, pill, SH } from './lib.mjs';

const root = screen('07 Analitik - Laporan (Admin)', 9240, SH, 'Analitik');
text(root, 128, 24, 'Analitik', 26, 'SemiBold', C.ink);
text(root, 128, 62, 'Laporan dan settlement harian  ·  persentase dibanding periode sebelumnya yang sama panjang', 13, 'Regular', C.mute);
pill(root, 948, 26, 220, I.store, 'Semua cabang');
pill(root, 1184, 26, 224, I.agenda, '1 - 24 Nov 2026');

const tabs = frame(root, 'Tab', 128, 96, 284, 44, { fill: C.card, cornerRadius: 22 });
['Laporan', 'Settlement'].forEach((t, i) => {
  if (!i) rect(tabs, 4, 4, 136, 36, C.pri, 18);
  text(tabs, 4 + i * 140, 12, t, 14, i ? 'Medium' : 'SemiBold', i ? C.ink2 : '#FFFFFF', { width: 136, align: 'center' });
});

// KPI + delta vs periode sebelumnya yang sama panjang
[['Penjualan bersih', 'Rp 412,8 jt', '+12,4%', 1], ['Jumlah faktur', '1.986', '+8,1%', 1], ['Rata-rata per faktur', 'Rp 207.850', '+3,9%', 1], ['Agenda selesai', '1.742', '-2,3%', 0], ['Member baru', '214', '+18,6%', 1]].forEach(([t, v, d, up], i) => {
  const k = frame(root, 'KPI / ' + t, 128 + i * 260, 156, 240, 88, { fill: C.card, cornerRadius: 20 });
  text(k, 18, 16, t, 13, 'Medium', C.ink2);
  text(k, 18, 42, v, 20, 'SemiBold', C.ink);
  badge(k, 158, 46, 64, d, up ? C.up : C.dn, up ? C.upT : C.dnT, 22);
});

// katalog laporan (PRD M11)
text(root, 128, 262, 'Katalog laporan', 17, 'SemiBold', C.ink);
text(root, 1108, 264, 'Semua laporan bisa diekspor CSV', 12, 'Regular', C.mute, { width: 300, align: 'right' });
const KAT = [
  ['Keuangan', I.cash, C.pri, ['Laporan harian', 'Laporan rentang tanggal', 'Ringkasan keuangan', 'Ringkasan pembayaran', 'Ringkasan diskon']],
  ['Penjualan', I.kasir, C.sage, ['Performa treatment & terapis', 'Penjualan produk', 'Penjualan per CS', 'Penjualan per jam', 'Penjualan di-void', 'Daftar faktur']],
  ['Inventori', I.produk, C.gold, ['Stok produk', 'Log pergerakan stok', 'Konsumsi produk']],
  ['Voucher', I.voucher, C.rose, ['Penjualan voucher', 'Penukaran voucher', 'Saldo voucher tersisa']],
  ['Agenda', I.agenda, C.vio, ['Pembatalan agenda', 'Detail agenda']],
  ['Pelanggan', I.customer, C.pri, ['Pembelanja teratas', 'Retensi pelanggan']],
  ['Member & Poin', I.star, C.gold, ['Member baru', 'Saldo poin', 'Klaim ulang tahun']],
  ['Staf', I.komisi, C.sage, ['Koreksi komisi per faktur', 'Laporan komisi']],
];
KAT.forEach(([name, ic, col, list], i) => {
  const k = frame(root, 'Kategori / ' + name, 128 + (i % 4) * 325, 296 + Math.floor(i / 4) * 248, 305, 236, { fill: C.card, cornerRadius: 24 });
  frame(k, 'ikon bg', 18, 16, 40, 40, { fill: col, cornerRadius: 20 }); icon(k, 26, 24, ic, '#FFFFFF');
  text(k, 70, 16, name, 15, 'SemiBold', C.ink);
  text(k, 70, 36, list.length + ' laporan', 11, 'Regular', C.mute);
  list.forEach((l, j) => {
    const y = 68 + j * 27;
    rect(k, 18, y, 269, 1, C.line);
    text(k, 18, y + 6, l, 12, 'Medium', C.ink2);
    icon(k, 267, y + 3, I.arrowR, C.mute);
  });
});
