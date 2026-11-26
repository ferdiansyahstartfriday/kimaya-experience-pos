// Layar 5: Produk (Admin). Daftar produk + stok cabang terpilih, min stok, status. 1440 x 1024.
import { C, frame, rect, text, icon, I, screen, badge, pill, thead, stripe, actions, pager, kpi, SH } from './lib.mjs';

const root = screen('05 Produk (Admin)', 6160, SH, 'Produk');
text(root, 128, 24, 'Produk', 26, 'SemiBold', C.ink);
text(root, 128, 62, 'Produk jual dan bahan treatment, stok per cabang', 13, 'Regular', C.mute);
pill(root, 820, 26, 200, I.store, 'Surabaya');
const rs = frame(root, 'Restock', 1036, 26, 160, 44, { fill: C.card, cornerRadius: 22, stroke: C.pri, strokeWeight: 1.5, strokeAlign: 'inside' });
icon(rs, 16, 10, I.produk, C.pri); text(rs, 48, 12, 'Restock', 14, 'SemiBold', C.pri);
const nb = frame(root, 'Produk baru', 1212, 26, 196, 44, { fill: C.pri, cornerRadius: 22 });
icon(nb, 18, 10, I.plus, '#FFFFFF'); text(nb, 48, 12, 'Produk baru', 14, 'SemiBold', '#FFFFFF');

const tabs = frame(root, 'Tab', 128, 96, 560, 44, { fill: C.card, cornerRadius: 22 });
['Daftar produk', 'Pergerakan stok', 'Opname', 'Resep bahan'].forEach((t, i) => {
  if (!i) rect(tabs, 4, 4, 136, 36, C.pri, 18);
  text(tabs, 4 + i * 138, 12, t, 14, i ? 'Medium' : 'SemiBold', i ? C.ink2 : '#FFFFFF', { width: 136, align: 'center' });
});

[['Total produk', '48', '32 jual  ·  16 bahan treatment', I.produk, C.pri], ['Stok menipis', '5', 'di bawah batas minimum', I.clock, C.gold], ['Habis / minus', '3', 'perlu restock segera', I.close, C.rose], ['Nilai stok', 'Rp 23,4 jt', 'harga modal, cabang Surabaya', I.cash, C.sage]].forEach(([t, v, sub, ic, col], i) => kpi(root, 128 + i * 325, 156, 305, t, v, sub, ic, col));

const T = frame(root, 'Tabel produk', 128, 260, 1280, 526, { fill: C.card, cornerRadius: 24, clip: true });
text(T, 24, 24, 'Daftar produk', 17, 'SemiBold', C.ink);
const s = frame(T, 'Cari', 640, 18, 260, 40, { fill: C.soft, cornerRadius: 20 }); icon(s, 12, 8, I.search, C.mute); text(s, 44, 10, 'Cari nama atau SKU', 13, 'Regular', C.mute);
[['Semua jenis', 912], ['Semua status', 1092]].forEach(([l, x]) => { const f = frame(T, 'Filter / ' + l, x, 18, 164, 40, { fill: C.soft, cornerRadius: 20 }); text(f, 16, 10, l, 13, 'Medium', C.ink2); icon(f, 128, 8, I.chevron, C.mute); });
thead(T, 76, 1280, [['No', 24], ['Produk', 64], ['Jenis', 360], ['Satuan', 460], ['Harga jual', 540], ['Harga modal', 660], ['Stok', 790], ['Minimum', 900], ['Status', 1000], ['Aksi', 1146]]);
const ST = { Aman: [C.up, C.upT], Menipis: [C.goldInk, C.goldT], Habis: [C.dn, C.dnT], Minus: [C.dn, C.dnT] };
[
  ['Aromatherapy Oil Lavender 30 ml', 'KE-AO-LAV30', 'Jual', 'botol', 'Rp 120.000', 'Rp 48.000', '0', '12', 'Habis'],
  ['Massage Oil Frangipani 1 L', 'KE-MO-FRA1L', 'Bahan', 'ml', '-', 'Rp 180 / ml', '-200', '2.000', 'Minus'],
  ['Coffee Body Scrub 200 gr', 'KE-BS-COF200', 'Jual', 'pot', 'Rp 95.000', 'Rp 38.000', '3', '10', 'Menipis'],
  ['Essential Oil Lemongrass 10 ml', 'KE-EO-LEM10', 'Jual', 'botol', 'Rp 85.000', 'Rp 32.000', '4', '10', 'Menipis'],
  ['Scrub Gayo Coffee', 'KE-BH-GAYO', 'Bahan', 'gr', '-', 'Rp 90 / gr', '4.250', '1.000', 'Aman'],
  ['Nature Glow - Magnolia Blossom', 'KE-NG-MAG', 'Jual', 'botol', 'Rp 165.000', 'Rp 70.000', '18', '6', 'Aman'],
].forEach(([nama, sku, jenis, sat, jual, modal, stok, min, st], i) => {
  const y = 120 + i * 60;
  stripe(T, y, 1280, 60, i);
  const sell = jenis === 'Jual';
  text(T, 24, y + 20, String(i + 1), 13, 'Medium', C.mute);
  text(T, 64, y + 10, nama, 14, 'SemiBold', C.ink);
  text(T, 64, y + 31, sku, 11, 'Regular', C.mute);
  badge(T, 360, y + 18, sell ? 52 : 60, jenis, sell ? C.up : C.pri, sell ? C.upT : C.priTint);
  text(T, 460, y + 20, sat, 13, 'Regular', C.ink2);
  text(T, 540, y + 20, jual, 13, sell ? 'Medium' : 'Regular', sell ? C.ink : C.mute);
  text(T, 660, y + 20, modal, 13, 'Regular', C.ink2);
  const [sc, stt] = ST[st];
  text(T, 790, y + 19, stok + ' ' + sat, 14, 'SemiBold', st === 'Aman' ? C.ink : sc);
  text(T, 900, y + 20, min + ' ' + sat, 13, 'Regular', C.ink2);
  badge(T, 1000, y + 18, 80, st, sc, stt);
  actions(T, 1146, y + 16);
});
pager(T, 24, 486, 1232, 'Menampilkan 1-6 dari 48 produk', 8);
