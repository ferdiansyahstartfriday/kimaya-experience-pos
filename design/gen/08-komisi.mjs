// Layar 8: Komisi (Admin). Tab Laporan / Aturan; ringkasan + tabel per terapis + rincian terapis terpilih. 1440 x 1024.
import { C, frame, rect, text, icon, I, rp, screen, badge, pill, thead, stripe, pager, kpi, SH } from './lib.mjs';

const root = screen('08 Komisi (Admin)', 10780, SH, 'Komisi');
text(root, 128, 24, 'Komisi', 26, 'SemiBold', C.ink);
text(root, 128, 62, 'Komisi terapis dihitung otomatis saat transaksi disimpan', 13, 'Regular', C.mute);
pill(root, 780, 26, 200, I.store, 'Surabaya');
pill(root, 996, 26, 224, I.agenda, '1 - 24 Nov 2026');
const ex = frame(root, 'Ekspor', 1236, 26, 172, 44, { fill: C.card, cornerRadius: 22, stroke: C.pri, strokeWeight: 1.5, strokeAlign: 'inside' });
icon(ex, 18, 10, 'M11 3 H13 V13 L16.6 9.4 L18 10.8 L12 16.8 L6 10.8 L7.4 9.4 L11 13 Z M4 18 H20 V21 H4 Z', C.pri); text(ex, 50, 12, 'Ekspor CSV', 14, 'SemiBold', C.pri);

const tabs = frame(root, 'Tab', 128, 96, 284, 44, { fill: C.card, cornerRadius: 22 });
['Laporan', 'Aturan komisi'].forEach((t, i) => {
  if (!i) rect(tabs, 4, 4, 136, 36, C.pri, 18);
  text(tabs, 4 + i * 140, 12, t, 14, i ? 'Medium' : 'SemiBold', i ? C.ink2 : '#FFFFFF', { width: 136, align: 'center' });
});

[['Total komisi', 'Rp 9.842.500', I.komisi, C.pri], ['Omzet berkomisi', 'Rp 168,3 jt', I.cash, C.sage], ['Treatment dikerjakan', '612', I.leaf, C.gold], ['Terapis aktif', '6', I.user, C.rose]].forEach(([t, v, ic, col], i) => kpi(root, 128 + i * 325, 156, 305, t, v, '', ic, col));

// tabel per terapis
const T = frame(root, 'Per terapis', 128, 260, 780, 526, { fill: C.card, cornerRadius: 24, clip: true });
text(T, 24, 22, 'Komisi per terapis', 17, 'SemiBold', C.ink);
thead(T, 64, 780, [['No', 24], ['Terapis', 64], ['Treatment', 300], ['Omzet', 410], ['Komisi', 580]]);
const th = [['Laila', 128, 36420000, 2185200], ['Rika', 117, 32150000, 1929000], ['Cecille', 104, 29870000, 1792200], ['Zeffa', 96, 26310000, 1578600], ['Nancy', 92, 24080000, 1444800], ['Dona', 75, 19470000, 912700]];
const maxK = th[0][3];
th.forEach(([n, tr, om, kom], i) => {
  const y = 108 + i * 60, on = !i;
  if (on) { rect(T, 0, y, 780, 60, C.priTint); rect(T, 0, y, 4, 60, C.pri); } // baris terpilih
  else stripe(T, y, 780, 60, i);
  text(T, 24, y + 20, String(i + 1), 13, 'Medium', C.mute);
  text(T, 64, y + 10, n, 14, 'SemiBold', C.ink);
  text(T, 64, y + 31, 'Terapis  ·  Surabaya', 11, 'Regular', C.mute);
  text(T, 300, y + 20, String(tr), 13, 'Regular', C.ink2);
  text(T, 410, y + 20, rp(om), 13, 'Medium', C.ink);
  text(T, 580, y + 12, rp(kom), 14, 'SemiBold', C.ink);
  rect(T, 580, y + 38, 176, 6, '#F0F0F0', 3); rect(T, 580, y + 38, Math.round(176 * kom / maxK), 6, C.pri, 3);
});

pager(T, 24, 478, 732, 'Menampilkan 1-6 dari 6 terapis', 1);

// rincian terapis terpilih
const D = frame(root, 'Rincian terapis', 928, 260, 480, 526, { fill: C.card, cornerRadius: 24, clip: true });
text(D, 24, 22, 'Rincian: Laila', 17, 'SemiBold', C.ink);
text(D, 24, 48, '128 treatment  ·  komisi Rp 2.185.200', 12, 'Regular', C.mute);
text(D, 356, 26, 'Lihat semua', 13, 'Medium', C.pri, { width: 100, align: 'right' });
[
  ['KE-SBY-261124-0038', '24 Nov  ·  Andre Gunawan', 'Traditional Massage 90', 250000, '5%', 12500],
  ['KE-SBY-261124-0021', '24 Nov  ·  Maya Lestari', 'Lymphatic Massage Basic', 429000, '8%', 34320],
  ['KE-SBY-261123-0045', '23 Nov  ·  Sari Dewi', 'Hot Stone Therapy 90', 420000, '5%', 21000],
  ['KE-SBY-261123-0017', '23 Nov  ·  Bella Kartika', 'Aromatherapy Oil (produk)', 120000, 'Rp 10.000', 10000, 1],
  ['KE-SBY-261122-0009', '22 Nov  ·  Hendra Saputra', 'Foot Reflexology 60', 150000, '5%', 7500, 0, 1],
].forEach(([inv, meta, item, base, rule, kom, prod, fixed], i) => {
  const y = 80 + i * 86;
  if (i) rect(D, 24, y, 432, 1, C.line);
  text(D, 24, y + 12, item, 14, 'SemiBold', C.ink);
  text(D, 24, y + 34, `${inv}  ·  ${meta}`, 11, 'Regular', C.mute, { width: 320 });
  text(D, 24, y + 54, `Dasar ${rp(base)}  ·  ${rule}`, 12, 'Regular', C.ink2);
  text(D, 316, y + 12, rp(kom), 14, 'SemiBold', C.ink, { width: 140, align: 'right' });
  if (fixed) badge(D, 368, y + 52, 88, 'Dikoreksi', C.vio, C.vioT);
  else if (prod) badge(D, 368, y + 52, 88, 'Produk', C.up, C.upT);
});
