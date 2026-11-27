// Layar 7g: Analitik tab Settlement untuk cabang Online (Admin). Proses sama persis dengan 7b (dan Kimaya Reserve):
// total aktual diketik dari mutasi rekening, selisih wajib catatan. Hanya ada satu metode uang: Transfer (Moota).
import { C, cmds, frame, rect, text, icon, I, rp, screen, badge, thead, stripe, pill, SH, NAV_ADMIN } from './lib.mjs';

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
text(R, 24, 46, 'Isi total aktual dari mutasi rekening BCA (acuan Moota hari ini: ' + rp(3251000) + ')', 12, 'Regular', C.mute);
badge(R, 836, 22, 100, 'Belum settle', C.goldInk, C.goldT, 26);
thead(R, 76, 960, [['No', 24], ['Metode', 64], ['Transaksi', 260], ['Total sistem', 360], ['Total aktual', 520], ['Selisih', 700], ['Catatan', 800]]);
const rows = [['Transfer (Moota)', 14, 3250000, 3251000, 'Pelanggan lebih transfer']];
rows.forEach(([m, n, sys, act, note], i) => {
  const y = 120 + i * 52, diff = act - sys;
  stripe(R, y, 960, 52, i);
  text(R, 24, y + 16, String(i + 1), 13, 'Medium', C.mute);
  text(R, 64, y + 16, m, 14, 'SemiBold', C.ink);
  text(R, 260, y + 16, String(n), 13, 'Regular', C.ink2);
  text(R, 360, y + 16, rp(sys), 13, 'Medium', C.ink);
  const inp = frame(R, 'Aktual / ' + m, 520, y + 8, 160, 36, { fill: C.card, cornerRadius: 12, stroke: diff ? C.dn : C.line, strokeWeight: 1.5, strokeAlign: 'inside' });
  text(inp, 12, 8, rp(act), 13, 'SemiBold', C.ink);
  text(R, 700, y + 16, (diff > 0 ? '+' : '-') + rp(Math.abs(diff)), 13, 'SemiBold', diff ? C.dn : C.up);
  const nt = frame(R, 'Catatan', 800, y + 8, 136, 36, { fill: C.dnT, cornerRadius: 12 }); text(nt, 10, 3, note, 10, 'Medium', C.dn, { width: 118 });
});
text(R, 24, 196, 'Hanya metode uang yang ada di cabang Online. Voucher dan Poin tidak dipakai sebagai pembayaran online.', 12, 'Regular', C.mute);

// ringkasan penjualan (2 kolom) + total selisih + tombol
const S = frame(R, 'Ringkasan penjualan', 24, 518, 560, 96, { fill: C.soft, cornerRadius: 18 });
text(S, 20, 12, 'Ringkasan penjualan', 13, 'SemiBold', C.ink);
[['Jumlah faktur', '14'], ['Subtotal', rp(3340000)], ['Diskon', '-' + rp(90000)], ['Pajak & SC', rp(0)], ['Total', rp(3250000)]].forEach(([l, v], i) => {
  const last = i === 4, cx = i < 2 ? 20 : i < 4 ? 290 : 20, cy = i < 4 ? 38 + (i % 2) * 24 : 12;
  if (last) { text(S, 290, 12, 'Total', 13, 'SemiBold', C.ink); text(S, 380, 12, v, 13, 'SemiBold', C.ink, { width: 160, align: 'right' }); return; }
  text(S, cx, cy, l, 12, 'Regular', C.ink2);
  text(S, cx + 110, cy, v, 12, 'SemiBold', C.ink, { width: 140, align: 'right' });
});
const T = frame(R, 'Total selisih', 604, 518, 332, 40, { fill: C.dnT, cornerRadius: 14 });
text(T, 16, 10, 'Total selisih  ·  1 metode', 12, 'Medium', C.ink2);
text(T, 180, 8, '+' + rp(1000), 16, 'SemiBold', C.dn, { width: 136, align: 'right' });
const b = frame(R, 'Simpan settlement', 604, 566, 332, 48, { fill: C.pri, cornerRadius: 16 });
text(b, 0, 13, 'Simpan settlement', 15, 'SemiBold', '#FFFFFF', { width: 332, align: 'center' });
