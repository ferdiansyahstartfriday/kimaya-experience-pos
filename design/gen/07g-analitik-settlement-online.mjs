// Layar 7g: Analitik tab Settlement untuk cabang Online (Admin). Sama dengan 7b, bedanya tidak ada input aktual:
// total bank diambil otomatis dari mutasi Moota, dan mutasi yang belum cocok harus diputuskan sebelum bisa disimpan.
import { C, cmds, frame, rect, text, icon, I, rp, screen, badge, thead, stripe, pill, field, SH, NAV_ADMIN } from './lib.mjs';
import { mini } from './toko-base.mjs';

const root = screen('07g Analitik - Settlement cabang Online (Admin)', 9240, SH, 'Analitik', 'Admin', NAV_ADMIN);
cmds.push({ command: 'node.set', params: { ids: [root], props: { y: 6744 } } });
text(root, 128, 24, 'Analitik', 26, 'SemiBold', C.ink);
text(root, 128, 62, 'Kimaya Experience Online  ·  settlement per tanggal transaksi', 13, 'Regular', C.mute);
const tabs = frame(root, 'Tab', 128, 96, 284, 44, { fill: C.card, cornerRadius: 22 });
['Laporan', 'Settlement'].forEach((t, i) => {
  if (i) rect(tabs, 144, 4, 136, 36, C.pri, 18);
  text(tabs, 4 + i * 140, 12, t, 14, i ? 'SemiBold' : 'Medium', i ? '#FFFFFF' : C.ink2, { width: 136, align: 'center' });
});
pill(root, 1100, 96, 308, I.bag, 'Cabang: Online', 44);

// ---------- daftar tanggal ----------
const L = frame(root, 'Tanggal', 128, 156, 300, 630, { fill: C.card, cornerRadius: 24 });
text(L, 20, 20, 'Belum di-settle', 16, 'SemiBold', C.ink);
badge(L, 248, 20, 32, '2', C.dn, C.dnT);
[['Jumat, 27 Nov 2026', '14 pesanan', 3250000, 1], ['Kamis, 26 Nov 2026', '11 pesanan', 2640000]].forEach(([d, f, tot, on], i) => {
  const r = frame(L, 'Tanggal / ' + d, 12, 60 + i * 80, 276, 72, { fill: on ? C.priTint : C.card, cornerRadius: 16, ...(on ? { stroke: C.pri, strokeWeight: 1.5, strokeAlign: 'inside' } : {}) });
  text(r, 14, 12, d, 14, 'SemiBold', C.ink);
  text(r, 14, 36, f, 12, 'Regular', C.mute);
  text(r, 120, 34, rp(tot), 13, 'SemiBold', on ? C.pri : C.ink, { width: 142, align: 'right' });
});
text(L, 20, 236, 'Sudah di-settle', 13, 'SemiBold', C.mute);
['25 Nov 2026', '24 Nov 2026', '23 Nov 2026', '22 Nov 2026'].forEach((d, i) => {
  const y = 266 + i * 52;
  icon(L, 20, y, 'M9 16.2 L4.8 12 L3.4 13.4 L9 19 L21 7 L19.6 5.6 Z', C.up);
  text(L, 52, y + 3, d, 13, 'Medium', C.ink2);
  text(L, 200, y + 3, 'Cetak', 13, 'Medium', C.pri, { width: 80, align: 'right' });
});

// ---------- rekap ----------
const R = frame(root, 'Rekap settlement', 448, 156, 960, 630, { fill: C.card, cornerRadius: 24, clip: true });
text(R, 24, 18, 'Jumat, 27 Nov 2026', 18, 'SemiBold', C.ink);
text(R, 24, 46, 'Total bank diambil otomatis dari mutasi Moota, tidak diketik', 12, 'Regular', C.mute);
badge(R, 836, 22, 100, 'Belum settle', C.goldInk, C.goldT, 26);
thead(R, 76, 960, [['No', 24], ['Metode', 64], ['Transaksi', 330], ['Total sistem', 440], ['Total bank (Moota)', 600], ['Selisih', 800]]);
stripe(R, 120, 960, 56, 0);
text(R, 24, 138, '1', 13, 'Medium', C.mute);
text(R, 64, 130, 'Transfer BCA (Moota)', 14, 'SemiBold', C.ink);
text(R, 64, 152, 'BCA 123 456 7890', 11, 'Regular', C.mute);
text(R, 330, 138, '14', 13, 'Regular', C.ink2);
text(R, 440, 138, rp(3250000), 13, 'Medium', C.ink);
text(R, 600, 130, rp(3251000), 13, 'SemiBold', C.ink);
text(R, 600, 152, 'otomatis dari Moota', 11, 'Regular', C.pri);
text(R, 800, 138, '+' + rp(1000), 13, 'SemiBold', C.goldInk);

// mutasi yang harus diputuskan dulu
const M = frame(R, 'Mutasi belum cocok', 24, 196, 912, 128, { fill: C.dnT, cornerRadius: 16 });
text(M, 18, 14, 'Mutasi belum cocok  ·  1 mutasi', 14, 'SemiBold', C.dn);
text(M, 18, 40, 'SARI DEWI  ·  BCA  ·  27 Nov 15.12  ·  ' + rp(1000), 13, 'Medium', C.ink);
text(M, 18, 62, 'Tidak ada pesanan dengan nominal ini. Putuskan dulu sebelum settlement bisa disimpan.', 12, 'Regular', C.ink2);
mini(M, 18, 90, 'Cocokkan ke pesanan', 'pri', 160);
mini(M, 190, 90, 'Bukan penjualan', 'out', 132);

field(R, 24, 344, 912, 'Catatan (opsional)', 'Contoh: 2 pesanan lunas manual karena transfer salah nominal, sudah dikonfirmasi lewat WA', { ph: true });

// ringkasan penjualan online + total selisih + tombol
const S = frame(R, 'Ringkasan penjualan', 24, 498, 560, 116, { fill: C.soft, cornerRadius: 18 });
text(S, 20, 12, 'Ringkasan penjualan', 13, 'SemiBold', C.ink);
[['Jumlah faktur', '14'], ['Voucher', rp(3240000)], ['Magic Card', rp(100000)], ['Potongan kupon', '-' + rp(90000)]].forEach(([l, v], i) => {
  const cx = i < 2 ? 20 : 290, cy = 38 + (i % 2) * 24 + (i === 1 || i === 3 ? 0 : 0);
  text(S, cx, cy, l, 12, 'Regular', C.ink2);
  text(S, cx + 110, cy, v, 12, 'SemiBold', C.ink, { width: 140, align: 'right' });
});
rect(S, 20, 90, 520, 1, C.line); text(S, 20, 94, 'Total penjualan online', 13, 'SemiBold', C.ink); text(S, 380, 94, rp(3250000), 13, 'SemiBold', C.ink, { width: 140, align: 'right' });
const T = frame(R, 'Total selisih', 604, 518, 332, 40, { fill: C.goldT, cornerRadius: 14 });
text(T, 16, 10, 'Total selisih  ·  1 metode', 12, 'Medium', C.ink2);
text(T, 180, 8, '+' + rp(1000), 16, 'SemiBold', C.goldInk, { width: 136, align: 'right' });
const b = frame(R, 'Simpan settlement', 604, 566, 332, 48, { fill: '#E3E3E3', cornerRadius: 16 });
text(b, 0, 13, 'Simpan settlement', 15, 'SemiBold', '#9A9A9A', { width: 332, align: 'center' });
