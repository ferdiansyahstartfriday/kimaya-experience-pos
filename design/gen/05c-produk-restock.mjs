// Layar 5c: Produk - Restock (PRD M9): input dalam satuan produk, stok minus ikut tertutup, tercatat sebagai pergerakan restock.
import { C, cmds, frame, rect, text, icon, I, rp, screen, badge, thead, stripe, field, back, btn, SH } from './lib.mjs';

const root = screen('05c Produk - Restock (Admin)', 6160, SH, 'Produk');
cmds.push({ command: 'node.set', params: { ids: [root], props: { y: 2248 } } });
back(root, 128, 20, 'Produk');
text(root, 128, 46, 'Restock', 26, 'SemiBold', C.ink);
text(root, 128, 84, 'Jumlah masuk diisi dalam satuan produk, mis. 2 botol minyak 1 liter = 2.000 ml', 13, 'Regular', C.mute);

const H = frame(root, 'Info restock', 128, 120, 1280, 96, { fill: C.card, cornerRadius: 24 });
field(H, 24, 14, 260, 'Cabang', 'Surabaya', { select: 1 });
field(H, 304, 14, 260, 'Tanggal', 'Selasa, 24 Nov 2026', { select: 1 });
field(H, 584, 14, 672, 'Pemasok / catatan', 'PO-1124 CV Aroma Nusantara', {});

const T = frame(root, 'Produk masuk', 128, 232, 1280, 554, { fill: C.card, cornerRadius: 24, clip: true });
text(T, 24, 22, 'Produk masuk', 17, 'SemiBold', C.ink);
const s = frame(T, 'Tambah produk', 856, 16, 400, 40, { fill: C.soft, cornerRadius: 20 }); icon(s, 12, 8, I.search, C.mute); text(s, 44, 10, 'Tambah produk: cari nama atau SKU', 13, 'Regular', C.mute);
thead(T, 72, 1280, [['No', 24], ['Produk', 64], ['Satuan', 420], ['Stok sekarang', 520], ['Jumlah masuk', 680], ['Stok setelah', 880], ['Harga modal', 1010], ['Aksi', 1160]]);
const rows = [
  ['Aromatherapy Oil Lavender 30 ml', 'KE-AO-LAV30', 'botol', 0, 12, 48000],
  ['Massage Oil Frangipani 1 L', 'KE-MO-FRA1L', 'ml', -200, 2000, 180, 'masuk 2 botol 1 L'],
  ['Coffee Body Scrub 200 gr', 'KE-BS-COF200', 'pot', 3, 10, 38000],
  ['Essential Oil Lemongrass 10 ml', 'KE-EO-LEM10', 'botol', 4, 6, 32000],
  ['Handuk Sekali Pakai', 'KE-BH-HDK', 'pcs', 140, 100, 2500],
];
const n = v => v.toLocaleString('id-ID').replace(/,/g, '.');
rows.forEach(([nama, sku, sat, now, add, cost, hint], i) => {
  const y = 116 + i * 64;
  stripe(T, y, 1280, 64, i);
  text(T, 24, y + 22, String(i + 1), 13, 'Medium', C.mute);
  text(T, 64, y + 12, nama, 14, 'SemiBold', C.ink);
  text(T, 64, y + 34, sku, 11, 'Regular', C.mute);
  text(T, 420, y + 22, sat, 13, 'Regular', C.ink2);
  text(T, 520, y + 21, n(now) + ' ' + sat, 14, 'SemiBold', now < 0 ? C.dn : now === 0 ? C.dn : C.ink);
  const q = frame(T, 'Jumlah / ' + nama, 680, y + 12, 140, 40, { fill: C.card, cornerRadius: 10, stroke: '#DADADA', strokeWeight: 1, strokeAlign: 'inside' });
  text(q, 12, 10, n(add), 14, 'SemiBold', C.ink); text(q, 80, 11, sat, 12, 'Regular', C.mute, { width: 48, align: 'right' });
  text(T, 880, y + (hint ? 12 : 21), n(now + add) + ' ' + sat, 14, 'SemiBold', C.up);
  if (hint) text(T, 880, y + 34, hint, 11, 'Regular', C.mute);
  text(T, 1010, y + 22, rp(cost) + (sat === 'ml' ? ' / ml' : ''), 13, 'Regular', C.ink2);
  const h = frame(T, 'Hapus baris', 1160, y + 18, 56, 28, { fill: C.dnT, cornerRadius: 14 }); text(h, 0, 5, 'Hapus', 12, 'SemiBold', C.dn, { width: 56, align: 'center' });
});
const total = rows.reduce((a, r) => a + r[4] * r[5], 0);
const Ft = frame(T, 'Footer', 0, 436, 1280, 118); // total + tombol bergerak bersama
rect(Ft, 0, 0, 1280, 1, C.line);
text(Ft, 24, 22, `${rows.length} produk  ·  nilai modal masuk`, 13, 'Regular', C.ink2);
text(Ft, 24, 44, rp(total), 20, 'SemiBold', C.ink);
text(Ft, 300, 34, 'Stok minus ikut tertutup otomatis (Massage Oil -200 ml jadi 1.800 ml).', 12, 'Regular', C.mute);
btn(Ft, 864, 34, 180, 'Batal', 'gray', 52);
btn(Ft, 1060, 34, 196, 'Simpan restock', 'pri', 52);
