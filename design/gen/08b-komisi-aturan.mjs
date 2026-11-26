// Layar 8b: Komisi - Aturan komisi (PRD M10): cakupan layanan/produk/membership, prioritas terapis+item > terapis > item > umum.
import { C, cmds, frame, rect, text, icon, I, rp, screen, badge, thead, stripe, actions, pager, field, seg, back, btn, SH } from './lib.mjs';

const root = screen('08b Komisi - Aturan komisi (Admin)', 10780, SH, 'Komisi');
cmds.push({ command: 'node.set', params: { ids: [root], props: { y: 1124 } } });
back(root, 128, 20, 'Komisi');
text(root, 128, 46, 'Aturan komisi', 26, 'SemiBold', C.ink);
text(root, 128, 84, 'Yang paling spesifik menang. Komisi dihitung dari nilai baris setelah diskon, voucher tidak mengurangi.', 13, 'Regular', C.mute);

const PR = { 'Terapis + item': [C.vio, C.vioT], Terapis: [C.pri, C.priTint], Item: [C.goldInk, C.goldT], Umum: [C.mute, '#ECECEC'] };
const T = frame(root, 'Daftar aturan', 128, 120, 840, 666, { fill: C.card, cornerRadius: 24, clip: true });
text(T, 24, 22, 'Daftar aturan', 17, 'SemiBold', C.ink);
const s = frame(T, 'Cari', 576, 16, 240, 40, { fill: C.soft, cornerRadius: 20 }); icon(s, 12, 8, I.search, C.mute); text(s, 44, 10, 'Cari terapis atau item', 13, 'Regular', C.mute);
thead(T, 72, 840, [['No', 24], ['Cakupan', 64], ['Terapis', 170], ['Item', 260], ['Nilai', 492], ['Prioritas', 600], ['Aksi', 716]]);
[
  ['Layanan', 'Semua', 'Semua layanan', '5%', 'Umum'],
  ['Layanan', 'Semua', 'Signature Body Wrap 120', '8%', 'Item'],
  ['Produk', 'Semua', 'Aromatherapy Oil Lavender', 'Rp 5.000/unit', 'Item'],
  ['Membership', 'Semua', 'Magic Card', rp(25000), 'Item'],
  ['Layanan', 'Laila', 'Semua layanan', '6%', 'Terapis'],
  ['Layanan', 'Laila', 'Traditional Massage 120', '10%', 'Terapis + item'],
].forEach(([cak, ter, item, nil, pr], i) => {
  const y = 116 + i * 64, on = i === 5;
  if (on) rect(T, 0, y, 840, 64, C.priTint); else stripe(T, y, 840, 64, i);
  text(T, 24, y + 22, String(i + 1), 13, 'Medium', C.mute);
  text(T, 64, y + 22, cak, 13, 'Regular', C.ink2);
  text(T, 170, y + 22, ter, 13, ter === 'Semua' ? 'Regular' : 'SemiBold', ter === 'Semua' ? C.ink2 : C.ink);
  text(T, 260, y + 22, item, 13, 'SemiBold', C.ink);
  text(T, 492, y + 22, nil, 13, 'SemiBold', C.ink);
  badge(T, 600, y + 20, pr.length > 8 ? 100 : 72, pr, ...PR[pr]);
  actions(T, 716, y + 18);
});
pager(T, 24, 516, 792, 'Menampilkan 1-6 dari 14 aturan', 3);
rect(T, 24, 572, 792, 1, C.line);
const U0 = frame(T, 'Prioritas / urutan', 24, 592, 600, 58); // judul + chip, tidak melar
text(U0, 0, 0, 'Urutan prioritas', 13, 'SemiBold', C.ink);
const U = frame(U0, 'Chip', 0, 26, 600, 32);
let px = 0;
['Terapis + item', 'Terapis', 'Item', 'Umum'].forEach((p, i) => {
  const w = p.length * 7 + 56;
  const b = frame(U, 'Prioritas / ' + p, px, 0, w, 32, { fill: PR[p][1], cornerRadius: 16 });
  text(b, 12, 7, `${i + 1}  ${p}`, 13, 'SemiBold', PR[p][0]);
  px += w + (i < 3 ? 34 : 0);
  if (i < 3) icon(U, px - 29, 4, I.arrowR, C.mute);
});

// ---------- panel edit ----------
const E = frame(root, 'Edit aturan', 988, 120, 420, 666, { fill: C.card, cornerRadius: 24 });
text(E, 24, 22, 'Edit aturan #6', 17, 'SemiBold', C.ink);
text(E, 24, 48, 'Berlaku untuk transaksi baru', 12, 'Regular', C.mute);
text(E, 24, 84, 'Cakupan', 12, 'Medium', C.ink2);
seg(E, 24, 106, ['Layanan', 'Produk', 'Membership'], 0, 120);
field(E, 24, 160, 372, 'Terapis', 'Laila', { select: 1, hint: 'Kosongkan = semua terapis' });
field(E, 24, 250, 372, 'Item', 'Traditional Massage  ·  120 menit', { select: 1, hint: 'Kosongkan = semua layanan' });
text(E, 24, 340, 'Tipe', 12, 'Medium', C.ink2);
seg(E, 24, 362, ['Persen', 'Nominal / unit'], 0, 150);
field(E, 24, 416, 372, 'Nilai', '10', { focus: 1, suffix: '%' });
const ex = frame(E, 'Contoh hitung', 24, 494, 372, 84, { fill: C.soft, cornerRadius: 14 });
text(ex, 14, 12, 'Contoh: Traditional 120 Rp 320.000, diskon member 15%', 11, 'Regular', C.ink2);
text(ex, 14, 32, 'Dasar Rp 272.000 x 10%', 12, 'Medium', C.ink2);
text(ex, 14, 52, 'Komisi Laila ' + rp(27200), 13, 'SemiBold', C.up);
btn(E, 24, 594, 172, 'Batal', 'gray', 48);
btn(E, 212, 594, 184, 'Simpan aturan', 'pri', 48);
