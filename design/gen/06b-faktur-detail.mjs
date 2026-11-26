// Layar 6b: Detail faktur (klik riwayat kunjungan di Customer, atau Daftar faktur di Analitik). CS.
import { C, cmds, frame, rect, text, icon, I, rp, screen, badge, thead, stripe, pager, back, btn, SH } from './lib.mjs';

const root = screen('06b Customer - Detail faktur (CS)', 7700, SH, 'Customer', 'CS');
cmds.push({ command: 'node.set', params: { ids: [root], props: { y: 1124 } } });
back(root, 128, 20, 'Rina Wijaya');
text(root, 128, 46, 'Faktur KE-SBY-261124-0042', 26, 'SemiBold', C.ink);
badge(root, 128, 86, 60, 'Lunas', C.up, C.upT);
text(root, 200, 88, 'Selasa, 24 Nov 2026 14.32  ·  Surabaya  ·  dibuat oleh Nadia', 13, 'Regular', C.mute);
btn(root, 1052, 30, 164, 'Ajukan void', 'dan', 44);
btn(root, 1232, 30, 176, 'Cetak struk', 'pri', 44);

// item
const T = frame(root, 'Item faktur', 128, 128, 820, 658, { fill: C.card, cornerRadius: 24, clip: true });
text(T, 24, 24, 'Item', 17, 'SemiBold', C.ink);
thead(T, 68, 820, [['No', 24], ['Item', 64], ['Terapis', 330], ['Qty', 440], ['Harga', 500], ['Diskon', 610], ['Subtotal', 712]]);
[
  ['Traditional Massage 90 menit', '', 'Laila', 1, 250000, 37500],
  ['Body Scrub 60 menit', 'Aroma: Gayo Coffee', 'Rika', 1, 220000, 33000],
  ['Aromatherapy Oil Lavender 30 ml', 'Produk', '-', 2, 120000, 0],
].forEach(([n, sub, t, q, p, d], i) => {
  const y = 112 + i * 68;
  stripe(T, y, 820, 68, i);
  text(T, 24, y + 24, String(i + 1), 13, 'Medium', C.mute);
  text(T, 64, y + 14, n, 14, 'SemiBold', C.ink);
  text(T, 64, y + 36, sub || 'Layanan', 11, 'Regular', C.mute);
  text(T, 330, y + 24, t, 13, 'Regular', C.ink2);
  text(T, 440, y + 24, String(q), 13, 'Regular', C.ink2);
  text(T, 500, y + 24, rp(p), 13, 'Regular', C.ink2);
  text(T, 610, y + 24, d ? '-' + rp(d) : '-', 13, 'Medium', d ? C.up : C.mute);
  text(T, 712, y + 24, rp(p * q - d), 13, 'SemiBold', C.ink);
});
pager(T, 24, 330, 772, 'Menampilkan 1-3 dari 3 item', 1);
const R = frame(T, 'Ringkasan', 412, 396, 384, 236, { fill: C.soft, cornerRadius: 18 });
[['Subtotal', rp(710000)], ['Diskon member 15%', '-' + rp(70500)], ['Service charge 5%', rp(31975)], ['Pajak 10%', rp(67148)]].forEach(([l, v], i) => {
  text(R, 20, 18 + i * 30, l, 13, 'Regular', i === 1 ? C.up : C.ink2);
  text(R, 180, 18 + i * 30, v, 13, 'Medium', i === 1 ? C.up : C.ink, { width: 184, align: 'right' });
});
rect(R, 20, 146, 344, 1, C.line);
text(R, 20, 170, 'Total', 16, 'SemiBold', C.ink);
text(R, 164, 164, rp(738623), 22, 'SemiBold', C.ink, { width: 200, align: 'right' });
text(T, 24, 400, 'Catatan', 13, 'SemiBold', C.ink);
const nt = frame(T, 'Catatan', 24, 428, 364, 72, { fill: C.soft, cornerRadius: 14 });
text(nt, 14, 12, 'Customer minta ruangan tidak terlalu dingin.', 12, 'Regular', C.ink2, { width: 336 });

// kanan: customer, pembayaran, komisi
const P = frame(root, 'Pembayaran & komisi', 968, 128, 440, 658, { fill: C.card, cornerRadius: 24 });
text(P, 24, 20, 'Customer', 17, 'SemiBold', C.ink);
const cu = frame(P, 'Customer', 24, 52, 392, 64, { fill: C.soft, cornerRadius: 16 });
text(cu, 16, 10, 'Rina Wijaya', 15, 'SemiBold', C.ink); badge(cu, 118, 11, 66, 'Member', C.goldInk, C.goldT, 20);
text(cu, 16, 36, 'Poin didapat +399  ·  saldo sekarang 639', 12, 'Regular', C.up);

text(P, 24, 136, 'Pembayaran', 17, 'SemiBold', C.ink);
[['Poin', '1.000 poin', 20000], ['Tunai', 'diterima Rp 720.000  ·  kembali Rp 1.377', 718623]].forEach(([m, sub, v], i) => {
  const y = 168 + i * 66;
  const r = frame(P, 'Bayar / ' + m, 24, y, 392, 60, { fill: C.card, cornerRadius: 14, stroke: '#E6E6E6', strokeWeight: 1, strokeAlign: 'inside' });
  text(r, 16, 10, m, 14, 'SemiBold', C.ink); text(r, 16, 34, sub, 11, 'Regular', C.mute);
  text(r, 236, 19, rp(v), 14, 'SemiBold', C.ink, { width: 140, align: 'right' });
});

text(P, 24, 316, 'Komisi terapis', 17, 'SemiBold', C.ink);
text(P, 316, 320, 'Koreksi', 13, 'SemiBold', C.pri, { width: 100, align: 'right' });
[['Laila', 'Traditional Massage 90  ·  5% x Rp 212.500', 10625], ['Rika', 'Body Scrub 60  ·  5% x Rp 187.000', 9350]].forEach(([t, sub, v], i) => {
  const y = 348 + i * 66;
  const r = frame(P, 'Komisi / ' + t, 24, y, 392, 60, { fill: C.soft, cornerRadius: 14 });
  text(r, 16, 10, t, 14, 'SemiBold', C.ink); text(r, 16, 34, sub, 11, 'Regular', C.mute);
  text(r, 236, 19, rp(v), 14, 'SemiBold', C.ink, { width: 140, align: 'right' });
});
text(P, 24, 496, 'Riwayat', 17, 'SemiBold', C.ink);
[['14.32', 'Faktur dibuat oleh Nadia'], ['14.33', 'Struk dicetak'], ['14.33', '+399 poin masuk ke Rina Wijaya']].forEach(([t, s], i) => {
  text(P, 24, 530 + i * 30, t, 12, 'Medium', C.mute); text(P, 80, 529 + i * 30, s, 13, 'Regular', C.ink2);
});
