// Layar 7c: Analitik - Laporan harian (PRD M11 Keuangan): ringkasan 1 hari, per metode bayar, daftar faktur, ekspor CSV.
import { C, cmds, frame, rect, text, icon, I, rp, screen, badge, pill, thead, stripe, pager, back, btn, kpi, BAND, SH } from './lib.mjs';

const root = screen('07c Analitik - Laporan harian (CS)', 9240, SH, 'Analitik', 'CS');
cmds.push({ command: 'node.set', params: { ids: [root], props: { y: 2248 } } });
back(root, 128, 20, 'Analitik');
text(root, 128, 46, 'Laporan harian', 26, 'SemiBold', C.ink);
text(root, 128, 84, 'Keuangan  ·  Kimaya Experience Surabaya  ·  faktur void tidak dihitung', 13, 'Regular', C.mute);
pill(root, 924, 30, 272, I.agenda, 'Selasa, 24 Nov 2026');
const ex = frame(root, 'Ekspor', 1212, 30, 196, 44, { fill: C.card, cornerRadius: 22, stroke: C.pri, strokeWeight: 1.5, strokeAlign: 'inside' });
icon(ex, 20, 10, 'M11 3 H13 V13 L16.6 9.4 L18 10.8 L12 16.8 L6 10.8 L7.4 9.4 L11 13 Z M4 18 H20 V21 H4 Z', C.pri); text(ex, 52, 12, 'Ekspor CSV', 14, 'SemiBold', C.pri);

[['Jumlah faktur', '42', '+5 dari Senin', I.kasir, C.pri], ['Penjualan bersih', rp(7902500), 'setelah diskon', I.cash, C.sage], ['Diskon', rp(612500), '18 baris', I.tag, C.gold], ['Total diterima', rp(9206500), 'termasuk pajak & SC', I.card, C.rose]].forEach(([t, v, sub, ic, col], i) => kpi(root, 128 + i * 325, 120, 305, t, v, sub, ic, col));

// per metode bayar
const P = frame(root, 'Per metode bayar', 128, 224, 420, 562, { fill: C.card, cornerRadius: 24, clip: true });
text(P, 24, 16, 'Per metode bayar', 17, 'SemiBold', C.ink);
text(P, 24, 42, 'Voucher dan poin (abu-abu) = penggunaan, bukan uang', 11, 'Regular', C.mute);
thead(P, 64, 420, [['No', 24], ['Metode', 64], ['Faktur', 200], ['Total', 280]]);
const pm = [['Tunai', 14, 2875500], ['QRIS', 11, 2310000], ['EDC BCA', 8, 1934000], ['EDC Mandiri', 4, 892000], ['Transfer', 0, 0], ['Voucher', 6, 1150000, 1], ['Poin', 3, 45000, 1]];
pm.forEach(([m, f, t, use], i) => {
  const y = 108 + i * 48;
  stripe(P, y, 420, 48, i);
  text(P, 24, y + 15, String(i + 1), 13, 'Medium', C.mute);
  text(P, 64, y + 15, m, 14, 'SemiBold', use ? C.mute : C.ink);
  text(P, 200, y + 15, String(f), 13, 'Regular', C.ink2);
  text(P, 260, y + 15, rp(t), 13, 'SemiBold', C.ink, { width: 136, align: 'right' });
});
rect(P, 0, 444, 420, 44, BAND);
text(P, 64, 457, 'Total', 14, 'SemiBold', C.ink);
text(P, 200, 457, '46', 13, 'SemiBold', C.ink);
text(P, 236, 457, rp(pm.reduce((a, r) => a + r[2], 0)), 14, 'SemiBold', C.ink, { width: 160, align: 'right' });
pager(P, 24, 506, 372, 'Menampilkan 1-7 dari 7 metode', 1);

// daftar faktur
const F = frame(root, 'Daftar faktur', 568, 224, 840, 562, { fill: C.card, cornerRadius: 24, clip: true });
text(F, 24, 22, 'Daftar faktur', 17, 'SemiBold', C.ink);
const s = frame(F, 'Cari', 556, 16, 260, 40, { fill: C.soft, cornerRadius: 20 }); icon(s, 12, 8, I.search, C.mute); text(s, 44, 10, 'Cari faktur atau customer', 13, 'Regular', C.mute);
thead(F, 72, 840, [['No', 24], ['Faktur', 64], ['Jam', 236], ['Customer', 304], ['Metode', 450], ['Total', 580], ['Aksi', 740]]);
[
  ['KE-SBY-261124-0042', '14.32', 'Rina Wijaya', 'Poin + Tunai', 738623],
  ['KE-SBY-261124-0041', '14.05', 'Hendra Saputra', 'QRIS', 402500],
  ['KE-SBY-261124-0040', '13.48', 'Lia Kurnia', 'EDC BCA', 161000],
  ['KE-SBY-261124-0039', '12.30', 'Sari Dewi', 'Voucher + QRIS', 552000],
  ['KE-SBY-261124-0038', '10.52', 'Andre Gunawan', 'Tunai', 287500],
  ['KE-SBY-261124-0037', '10.31', 'Bella Kartika', 'EDC Mandiri', 172500],
].forEach(([f, j, cu, m, t], i) => {
  const y = 116 + i * 60;
  stripe(F, y, 840, 60, i);
  text(F, 24, y + 20, String(i + 1), 13, 'Medium', C.mute);
  text(F, 64, y + 20, f, 13, 'SemiBold', C.pri);
  text(F, 236, y + 20, j, 13, 'Regular', C.ink2);
  text(F, 304, y + 20, cu, 13, 'Medium', C.ink);
  text(F, 450, y + 20, m, 13, 'Regular', C.ink2);
  text(F, 580, y + 20, rp(t), 13, 'SemiBold', C.ink);
  const b = frame(F, 'Struk', 740, y + 16, 76, 28, { fill: C.card, cornerRadius: 14, stroke: '#DDDDDD', strokeWeight: 1, strokeAlign: 'inside' }); text(b, 0, 5, 'Struk', 12, 'SemiBold', C.ink2, { width: 76, align: 'center' });
});
pager(F, 24, 506, 792, 'Menampilkan 1-6 dari 42 faktur', 7);
