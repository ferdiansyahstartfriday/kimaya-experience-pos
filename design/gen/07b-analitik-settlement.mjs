// Layar 7b: Analitik tab Settlement (CS). Tanggal belum di-settle kiri, rekap per metode kanan. 1440 x 1024.
import { C, cmds, frame, rect, text, icon, I, rp, screen, badge, thead, stripe, BAND, SH } from './lib.mjs';

const H = 900;
const root = screen('07b Analitik - Settlement (CS)', 9240, H, 'Analitik', 'CS');
cmds.push({ command: 'node.set', params: { ids: [root], props: { y: 1124 } } });
text(root, 128, 24, 'Analitik', 26, 'SemiBold', C.ink);
text(root, 128, 62, 'Kimaya Experience Surabaya  ·  settlement per tanggal transaksi', 13, 'Regular', C.mute);
const tabs = frame(root, 'Tab', 128, 96, 284, 44, { fill: C.card, cornerRadius: 22 });
['Laporan', 'Settlement'].forEach((t, i) => {
  if (i) rect(tabs, 144, 4, 136, 36, C.pri, 18);
  text(tabs, 4 + i * 140, 12, t, 14, i ? 'SemiBold' : 'Medium', i ? '#FFFFFF' : C.ink2, { width: 136, align: 'center' });
});

// ---------- daftar tanggal ----------
const L = frame(root, 'Tanggal', 128, 156, 300, H - 180, { fill: C.card, cornerRadius: 24 });
text(L, 20, 20, 'Belum di-settle', 16, 'SemiBold', C.ink);
badge(L, 248, 20, 32, '3', C.dn, C.dnT);
[['Selasa, 24 Nov 2026', '42 faktur', 9206500, 1], ['Senin, 23 Nov 2026', '38 faktur', 7915000], ['Minggu, 22 Nov 2026', '51 faktur', 11204000]].forEach(([d, f, tot, on], i) => {
  const r = frame(L, 'Tanggal / ' + d, 12, 60 + i * 80, 276, 72, { fill: on ? C.priTint : C.card, cornerRadius: 16, ...(on ? { stroke: C.pri, strokeWeight: 1.5, strokeAlign: 'inside' } : {}) });
  text(r, 14, 12, d, 14, 'SemiBold', C.ink);
  text(r, 14, 36, f, 12, 'Regular', C.mute);
  text(r, 120, 34, rp(tot), 13, 'SemiBold', on ? C.pri : C.ink, { width: 142, align: 'right' });
});
text(L, 20, 316, 'Sudah di-settle', 13, 'SemiBold', C.mute);
['21 Nov 2026', '20 Nov 2026', '19 Nov 2026', '18 Nov 2026'].forEach((d, i) => {
  const y = 346 + i * 52;
  icon(L, 20, y, 'M9 16.2 L4.8 12 L3.4 13.4 L9 19 L21 7 L19.6 5.6 Z', C.up);
  text(L, 52, y + 3, d, 13, 'Medium', C.ink2);
  text(L, 200, y + 3, 'Cetak', 13, 'Medium', C.pri, { width: 80, align: 'right' });
});

// ---------- rekap ----------
const R = frame(root, 'Rekap settlement', 448, 156, 960, H - 180, { fill: C.card, cornerRadius: 24, clip: true });
text(R, 24, 18, 'Selasa, 24 Nov 2026', 18, 'SemiBold', C.ink);
text(R, 24, 46, 'Isi total aktual dari laporan mesin EDC, dashboard QRIS, mutasi rekening, dan uang di laci', 12, 'Regular', C.mute);
badge(R, 836, 22, 100, 'Belum settle', C.goldInk, C.goldT, 26);
thead(R, 76, 960, [['No', 24], ['Metode', 64], ['Transaksi', 260], ['Total sistem', 360], ['Total aktual', 520], ['Perbedaan', 700], ['Catatan', 800]]);
const rows = [['Tunai', 14, 2875500, 2875500], ['QRIS', 11, 2310000, 2310000], ['EDC BCA', 8, 1934000, 1934000], ['EDC Mandiri', 4, 892000, 882000, 'Struk EDC 1 transaksi terlewat'], ['Transfer', 0, 0, 0]];
rows.forEach(([m, n, sys, act, note], i) => {
  const y = 120 + i * 52, diff = act - sys;
  stripe(R, y, 960, 52, i);
  text(R, 24, y + 16, String(i + 1), 13, 'Medium', C.mute);
  text(R, 64, y + 16, m, 14, 'SemiBold', C.ink);
  text(R, 260, y + 16, String(n), 13, 'Regular', C.ink2);
  text(R, 360, y + 16, rp(sys), 13, 'Medium', C.ink);
  const inp = frame(R, 'Aktual / ' + m, 520, y + 8, 160, 36, { fill: C.card, cornerRadius: 12, stroke: diff ? C.dn : C.line, strokeWeight: 1.5, strokeAlign: 'inside' });
  text(inp, 12, 8, rp(act), 13, 'SemiBold', C.ink);
  text(R, 700, y + 16, diff ? '-' + rp(-diff) : rp(0), 13, 'SemiBold', diff ? C.dn : C.up);
  if (note) { const nt = frame(R, 'Catatan', 800, y + 8, 136, 36, { fill: C.dnT, cornerRadius: 12 }); text(nt, 10, 3, note, 10, 'Medium', C.dn, { width: 118 }); }
  else text(R, 800, y + 16, '-', 13, 'Regular', C.mute);
});
// info voucher & poin (tidak dicocokkan)
let y = 120 + rows.length * 52;
rect(R, 0, y, 960, 30, BAND); text(R, 24, y + 7, 'Info saja, tidak dicocokkan', 12, 'SemiBold', C.ink); y += 30;
[['Voucher Redemption', 6, 1150000], ['Poin', 3, 45000]].forEach(([m, n, v], i) => {
  const yy = y + i * 44;
  stripe(R, yy, 960, 44, i);
  text(R, 24, yy + 12, String(rows.length + i + 1), 13, 'Medium', C.mute);
  text(R, 64, yy + 12, m, 14, 'Medium', C.ink2);
  text(R, 260, yy + 12, String(n), 13, 'Regular', C.ink2);
  text(R, 360, yy + 12, '-' + rp(v), 13, 'Medium', C.ink2);
});

// ringkasan penjualan + pencocokan, sama dengan isi struk cetak (lihat 07h): Sub total, Diskon, Pajak & SC, Total penjualan,
// lalu Total diharapkan, Total aktual, Total perbedaan
const RH = H - 180, Y = RH - 16 - 130;
const S = frame(R, 'Ringkasan penjualan', 24, Y, 560, 130, { fill: C.soft, cornerRadius: 18 });
text(S, 20, 12, 'Ringkasan penjualan', 13, 'SemiBold', C.ink);
[['Sub total', rp(8515000)], ['Diskon', '-' + rp(612500)], ['Pajak & SC', rp(1304000)], ['Total penjualan (42 trx)', rp(9206500), 1]].forEach(([l, v, b], i) => {
  text(S, 20, 38 + i * 22, l, 12, b ? 'SemiBold' : 'Regular', b ? C.ink : C.ink2);
  text(S, 20, 38 + i * 22, v, 12, 'SemiBold', C.ink, { width: 520, align: 'right' });
});
const T = frame(R, 'Pencocokan', 604, Y, 332, 76, { fill: C.dnT, cornerRadius: 14 });
[['Total diharapkan', rp(8011500)], ['Total aktual', rp(8001500)], ['Total perbedaan', '-' + rp(10000), 1]].forEach(([l, v, b], i) => {
  text(T, 16, 8 + i * 22, l, 12, b ? 'SemiBold' : 'Regular', C.ink);
  text(T, 16, 8 + i * 22, v, 12, 'SemiBold', b ? C.dn : C.ink, { width: 300, align: 'right' });
});
const b = frame(R, 'Simpan settlement', 604, Y + 84, 332, 46, { fill: C.pri, cornerRadius: 16 });
text(b, 0, 12, 'Simpan settlement', 15, 'SemiBold', '#FFFFFF', { width: 332, align: 'center' });
