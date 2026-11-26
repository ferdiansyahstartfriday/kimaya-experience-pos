// Layar 9c: Pengaturan - Layanan & varian (PRD M2): varian durasi+harga dasar, harga per cabang, resep bahan per cabang.
import { C, cmds, frame, rect, text, icon, I, rp, screen, badge, thead, stripe, actions, pager, btn, SH, setMenu } from './lib.mjs';

const root = screen('09c Pengaturan - Layanan & varian (Admin)', 12320, SH, 'Pengaturan');
cmds.push({ command: 'node.set', params: { ids: [root], props: { y: 2248 } } });
setMenu(root, 'Layanan & varian');

const Ct = frame(root, 'Layanan & varian', 412, 96, 996, 690, { fill: C.card, cornerRadius: 24, clip: true });
text(Ct, 24, 22, 'Layanan & varian', 18, 'SemiBold', C.ink);
text(Ct, 24, 50, 'Yang dijual dan dijadwalkan adalah varian. Harga cabang kosong = harga dasar.', 12, 'Regular', C.mute);
btn(Ct, 780, 20, 192, 'Layanan baru', 'pri', 44);
rect(Ct, 0, 84, 996, 1, C.line);
rect(Ct, 336, 84, 1, 606, C.line);

// ---------- kiri: daftar layanan ----------
const s = frame(Ct, 'Cari layanan', 24, 100, 296, 40, { fill: C.soft, cornerRadius: 20 }); icon(s, 12, 8, I.search, C.mute); text(s, 44, 10, 'Cari layanan', 13, 'Regular', C.mute);
[['Balinese Massage', 'Massage  ·  3 varian'], ['Traditional Massage', 'Massage  ·  3 varian'], ['Lymphatic Massage', 'Massage  ·  2 varian'], ['Hot Stone Therapy', 'Massage  ·  1 varian'], ['Body Scrub', 'Body Care  ·  1 varian  ·  pilihan aroma'], ['Signature Body Wrap', 'Body Care  ·  1 varian'], ['Hair Creambath', 'Hair  ·  1 varian  ·  pilihan aroma'], ['Couple Massage', 'Massage  ·  2 varian', 1]].forEach(([n, sub, off], i) => {
  const y = 152 + i * 54, on = !i;
  const r = frame(Ct, 'Layanan / ' + n, 12, y, 312, 48, on ? { fill: C.priTint, cornerRadius: 12 } : {});
  text(r, 12, 6, n, 14, 'SemiBold', on ? C.pri : off ? C.mute : C.ink);
  text(r, 12, 27, sub, 11, 'Regular', C.mute);
  if (off) badge(r, 222, 12, 78, 'Nonaktif', C.mute, '#ECECEC');
});
pager(Ct, 24, 600, 296, '1-8 dari 24', 3);

// ---------- kanan: detail layanan ----------
const R = frame(Ct, 'Detail layanan', 337, 85, 659, 605, { clip: true });
text(R, 24, 18, 'Balinese Massage', 18, 'SemiBold', C.ink);
badge(R, 196, 21, 76, 'Massage', C.ink2, '#ECECEC');
badge(R, 280, 21, 60, 'Aktif', C.up, C.upT);
text(R, 480, 21, 'Edit layanan', 13, 'SemiBold', C.pri, { width: 155, align: 'right' });
text(R, 24, 52, 'Varian', 14, 'SemiBold', C.ink);
text(R, 480, 52, '+ Varian', 13, 'SemiBold', C.pri, { width: 155, align: 'right' });
thead(R, 76, 659, [['No', 24], ['Varian', 60], ['Durasi', 200], ['Harga dasar', 290], ['Harga Surabaya', 410], ['Aksi', 530]]);
[['Balinese 60', '60 menit', 250000, '-', 'sama'], ['Balinese 90', '90 menit', 350000, 375000], ['Balinese 120', '120 menit', 450000, 'off']].forEach(([v, d, h, hc], i) => {
  const y = 120 + i * 48;
  stripe(R, y, 659, 48, i);
  text(R, 24, y + 15, String(i + 1), 13, 'Medium', C.mute);
  text(R, 60, y + 15, v, 13, 'SemiBold', C.ink);
  text(R, 200, y + 15, d, 13, 'Regular', C.ink2);
  text(R, 290, y + 15, rp(h), 13, 'Regular', C.ink2);
  if (hc === 'off') badge(R, 410, y + 12, 112, 'Nonaktif di sini', C.dn, C.dnT);
  else text(R, 410, y + 15, hc === '-' ? 'harga dasar' : rp(hc), 13, hc === '-' ? 'Regular' : 'SemiBold', hc === '-' ? C.mute : C.ink);
  actions(R, 530, y + 10);
});
pager(R, 24, 274, 611, 'Menampilkan 1-3 dari 3 varian', 1);

rect(R, 24, 318, 611, 1, C.line);
text(R, 24, 332, 'Resep bahan', 14, 'SemiBold', C.ink);
text(R, 24, 354, 'Dipotong otomatis dari stok cabang saat dibayar', 11, 'Regular', C.mute);
const cb = frame(R, 'Filter / Cabang', 391, 332, 160, 36, { fill: C.soft, cornerRadius: 18 }); text(cb, 14, 8, 'Surabaya', 13, 'Medium', C.ink); icon(cb, 128, 6, I.chevron, C.mute);
text(R, 560, 341, '+ Bahan', 13, 'SemiBold', C.pri, { width: 75, align: 'right' });
thead(R, 378, 659, [['No', 24], ['Varian', 60], ['Bahan', 200], ['Takaran', 410], ['Aksi', 530]]);
[['Balinese 60', 'Massage Oil Frangipani 1 L', '30 ml'], ['Balinese 60', 'Handuk Sekali Pakai', '1 pcs'], ['Balinese 90', 'Massage Oil Frangipani 1 L', '45 ml']].forEach(([v, b, t], i) => {
  const y = 422 + i * 44;
  stripe(R, y, 659, 44, i);
  text(R, 24, y + 13, String(i + 1), 13, 'Medium', C.mute);
  text(R, 60, y + 13, v, 13, 'SemiBold', C.ink);
  text(R, 200, y + 13, b, 13, 'Regular', C.ink2);
  text(R, 410, y + 13, t, 13, 'SemiBold', C.ink);
  actions(R, 530, y + 8);
});
pager(R, 24, 562, 611, 'Menampilkan 1-3 dari 5 bahan', 2);
