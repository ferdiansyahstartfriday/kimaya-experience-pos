// Layar 7d: Analitik - Performa treatment & terapis (PRD M11 Penjualan): jumlah & omzet per treatment (grafik batang) dan per terapis (tabel).
import { C, cmds, frame, rect, text, I, rp, screen, thead, stripe, pager, kpi, seg, lapHead, SH } from './lib.mjs';

const root = screen('07d Analitik - Performa treatment & terapis (Admin)', 9240, SH, 'Analitik');
cmds.push({ command: 'node.set', params: { ids: [root], props: { y: 3372 } } });
lapHead(root, 'Performa treatment & terapis', 'Penjualan  ·  omzet = setelah diskon, sebelum pajak & service charge', 'Semua cabang', '1 - 24 Nov 2026');
[['Treatment terjual', '1.742', '+6,8% dari Oktober', I.leaf, C.pri], ['Omzet treatment', 'Rp 368,4 jt', '89% dari penjualan', I.cash, C.sage], ['Rata-rata per treatment', rp(211490), 'omzet / jumlah', I.tag, C.gold], ['Terapis bertugas', '46', 'di 9 cabang', I.user, C.rose]].forEach(([t, v, sub, ic, col], i) => kpi(root, 128 + i * 325, 120, 305, t, v, sub, ic, col));

// ---------- kiri: per treatment (batang horizontal) ----------
const L = frame(root, 'Per treatment', 128, 224, 620, 562, { fill: C.card, cornerRadius: 24, clip: true });
text(L, 24, 22, 'Per treatment', 17, 'SemiBold', C.ink);
seg(L, 392, 14, ['Omzet', 'Jumlah'], 0, 98);
const tr = [['Traditional Massage', 412, 82.4e6], ['Balinese Massage', 318, 89.0e6], ['Lymphatic Massage', 166, 71.2e6], ['Body Scrub', 204, 44.9e6], ['Hot Stone Therapy', 88, 36.9e6], ['Facial Glow', 121, 33.3e6], ['Foot Reflexology', 232, 34.8e6], ['Hair Creambath', 129, 21.3e6]].sort((a, b) => b[2] - a[2]);
const max = tr[0][2];
tr.forEach(([n, q, v], i) => {
  const y = 80 + i * 54;
  text(L, 24, y, n, 13, 'Medium', C.ink);
  text(L, 24, y + 20, q + ' treatment', 11, 'Regular', C.mute);
  rect(L, 200, y + 6, 280, 20, '#F1F3F7', 6);
  rect(L, 200, y + 6, Math.round(280 * v / max), 20, i ? '#8FB0F6' : C.pri, 6);
  text(L, 488, y + 7, 'Rp ' + (v / 1e6).toFixed(1).replace('.', ',') + ' jt', 13, 'SemiBold', C.ink, { width: 108, align: 'right' });
});
text(L, 24, 520, 'Menampilkan 8 teratas dari 15 layanan  ·  lengkapnya ada di Ekspor CSV', 11, 'Regular', C.mute);

// ---------- kanan: per terapis ----------
const R = frame(root, 'Per terapis', 768, 224, 640, 562, { fill: C.card, cornerRadius: 24, clip: true });
text(R, 24, 22, 'Per terapis', 17, 'SemiBold', C.ink);
thead(R, 72, 640, [['No', 24], ['Terapis', 64], ['Treatment', 280], ['Omzet', 390], ['Rata-rata', 520]]);
[['Laila', 'Surabaya', 128, 36420000], ['Rika', 'Surabaya', 117, 32150000], ['Cecilia', 'Malang', 104, 29870000], ['Zeffa', 'Denpasar', 96, 26300000], ['Nancy', 'Malang', 92, 24080000], ['Dona', 'Jakarta Selatan', 75, 19470000]].forEach(([n, cab, q, v], i) => {
  const y = 116 + i * 60;
  stripe(R, y, 640, 60, i);
  text(R, 24, y + 20, String(i + 1), 13, 'Medium', C.mute);
  text(R, 64, y + 10, n, 14, 'SemiBold', C.ink);
  text(R, 64, y + 32, cab, 11, 'Regular', C.mute);
  text(R, 280, y + 20, String(q), 13, 'Regular', C.ink2);
  text(R, 390, y + 20, rp(v), 13, 'SemiBold', C.ink);
  text(R, 520, y + 20, rp(v / q), 13, 'Regular', C.ink2);
});
pager(R, 24, 506, 592, 'Menampilkan 1-6 dari 46 terapis', 8);
