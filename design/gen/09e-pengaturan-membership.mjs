// Layar 9e: Pengaturan > Membership & poin (Admin, PRD M13 Magic Card + M14 Loyalty Point).
import { C, cmds, node, frame, rect, text, screen, field, check, btn, note, SH, setMenu } from './lib.mjs';

const root = screen('09e Pengaturan - Membership & poin (Admin)', 12320, SH, 'Pengaturan');
cmds.push({ command: 'node.set', params: { ids: [root], props: { y: 4496 } } });
setMenu(root, 'Membership & poin');

const P = frame(root, 'Membership & poin', 412, 96, 996, 690, { fill: C.card, cornerRadius: 24, clip: true });
const tg = (p, x, y, on) => { rect(p, x, y, 40, 22, on ? C.pri : '#DADADA', 11); node('ellipse', { parent: p, x: on ? x + 20 : x + 2, y: y + 2, width: 18, height: 18 }, { fill: '#FFFFFF' }); };

// ---------- kiri: Magic Card ----------
text(P, 24, 24, 'Magic Card', 18, 'SemiBold', C.ink);
text(P, 24, 52, 'Membership lifetime, berlaku di semua cabang', 12, 'Regular', C.mute);
field(P, 24, 84, 210, 'Harga jual', 'Rp 100.000');
field(P, 250, 84, 210, 'Diskon member', '15', { suffix: '%' });
text(P, 24, 162, 'Treatment yang dapat harga member', 12, 'Medium', C.ink2);
const L = frame(P, 'Treatment member', 24, 184, 436, 232, { fill: C.soft, cornerRadius: 14 });
[
  ['Traditional Massage', 'semua varian', 1], ['Balinese Massage', '60, 90 menit', 1], ['Lymphatic Massage', 'semua varian', 1],
  ['Body Scrub', 'semua varian', 1], ['Hot Stone Therapy', '-', 0], ['Facial Glow', '-', 0],
].forEach(([n, v, on], i) => {
  const y = 10 + i * 36;
  check(L, 14, y + 6, on);
  text(L, 46, y + 6, n, 13, on ? 'Medium' : 'Regular', on ? C.ink : C.mute);
  text(L, 230, y + 6, v, 12, 'Regular', on ? C.pri : C.mute, { width: 190, align: 'right' });
});
text(P, 24, 426, '8 dari 15 layanan dicentang  ·  gulir untuk lihat semua, klik untuk pilih varian', 11, 'Regular', C.mute);
text(P, 24, 456, 'Benefit ulang tahun', 14, 'SemiBold', C.ink);
field(P, 24, 482, 280, 'Treatment gratis', 'Traditional Massage 60 menit', { select: 1 });
field(P, 320, 482, 140, 'Berlaku sampai', '1', { suffix: 'bulan', hint: 'setelah ulang tahun' });
note(P, 24, 572, 436, 58, 'Diskon member tidak bisa digabung diskon lain maupun kode voucher. Komisi penjual Magic Card diatur di menu Komisi.');

rect(P, 492, 24, 1, 606, C.line);

// ---------- kanan: Loyalty point ----------
const X = 524;
text(P, X, 24, 'Loyalty point', 18, 'SemiBold', C.ink);
text(P, X, 52, 'Hanya member. Dipakai di kasir sebagai metode bayar "Poin".', 12, 'Regular', C.mute);
tg(P, 932, 28, 1);
field(P, X, 84, 210, 'Dapat 1 poin setiap', 'Rp 1.000', { hint: 'dari nilai layanan setelah diskon' });
field(P, X + 226, 84, 222, 'Minimal transaksi', 'Rp 10.000');
field(P, X, 184, 210, 'Tukar kelipatan', '250', { suffix: 'poin' });
field(P, X + 226, 184, 222, 'Senilai', 'Rp 5.000');
[['Poin kedaluwarsa', 'Tidak ada, poin berlaku selamanya', 0], ['Tukar poin tetap dapat poin', 'Transaksi yang dibayar poin tetap menghasilkan poin', 1]].forEach(([t, sub, on], i) => {
  const y = 274 + i * 64;
  text(P, X, y, t, 13, 'SemiBold', C.ink);
  text(P, X, y + 22, sub, 12, 'Regular', C.mute);
  tg(P, 932, y + 8, on);
  rect(P, X, y + 50, 448, 1, C.line);
});
const ex = frame(P, 'Contoh hitung', X, 412, 448, 104, { fill: C.priTint, cornerRadius: 14 });
text(ex, 16, 12, 'Contoh', 12, 'SemiBold', C.pri);
text(ex, 16, 34, 'Layanan Rp 350.000 setelah diskon  >  dapat 350 poin.', 12, 'Regular', C.ink);
text(ex, 16, 56, 'Produk, voucher, dan Magic Card tidak menghasilkan poin.', 12, 'Regular', C.ink);
text(ex, 16, 78, 'Saldo 1.240 poin  >  bisa tukar 1.000 poin = Rp 20.000.', 12, 'Regular', C.ink);
text(P, X, 532, 'Penyesuaian poin manual dilakukan dari profil customer, wajib alasan, tercatat di audit log.', 12, 'Regular', C.mute, { width: 448 });

btn(P, 664, 618, 140, 'Batal', 'gray', 48);
btn(P, 816, 618, 156, 'Simpan', 'pri', 48);
