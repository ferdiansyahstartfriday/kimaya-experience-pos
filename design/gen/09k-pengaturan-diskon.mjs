// Layar 9k: Pengaturan > Tipe diskon (Admin, PRD M5): diskon preset yang dipilih CS di kasir (nama, persen/nominal, cabang, aktif).
import { C, cmds, frame, text, icon, I, screen, badge, thead, stripe, pager, seg, note, toggle, SH, setMenu } from './lib.mjs';

const root = screen('09k Pengaturan - Tipe diskon (Admin)', 12320, SH, 'Pengaturan');
cmds.push({ command: 'node.set', params: { ids: [root], props: { y: 11240 } } });
setMenu(root, 'Tipe diskon');

const P = frame(root, 'Tipe diskon', 412, 96, 996, 690, { fill: C.card, cornerRadius: 24, clip: true });
text(P, 24, 24, 'Tipe diskon', 18, 'SemiBold', C.ink);
text(P, 24, 52, 'Diskon siap pakai yang dipilih CS di kasir, per item atau per transaksi.', 12, 'Regular', C.mute);
const nb = frame(P, 'Tipe diskon baru', 800, 22, 172, 40, { fill: C.pri, cornerRadius: 20 });
icon(nb, 14, 8, I.plus, '#FFFFFF'); text(nb, 44, 10, 'Tipe diskon baru', 13, 'SemiBold', '#FFFFFF');
seg(P, 24, 80, ['Semua 36', 'Aktif 31', 'Nonaktif 5'], 0, 108);
const s = frame(P, 'Cari', 712, 80, 260, 40, { fill: C.soft, cornerRadius: 20 }); icon(s, 12, 8, I.search, C.mute); text(s, 44, 10, 'Cari nama diskon', 13, 'Regular', C.mute);

thead(P, 136, 996, [['No', 24], ['Nama diskon', 64], ['Potongan', 330], ['Cabang berlaku', 470], ['Dipakai 30 hari', 680], ['Status', 800], ['Aksi', 900]]);
[
  ['Happy Hour Surabaya', '10%', 'Surabaya', 142, 1],
  ['Happy Hour Malang', '10%', 'Malang', 87, 1],
  ['Kompensasi', '20%', 'Semua cabang', 23, 1],
  ['Diskon Staf', '40%', 'Semua cabang', 18, 1],
  ['Kolaborasi Brand', 'Rp 50.000', 'Surabaya, Jakarta Selatan', 9, 1],
  ['Promo Lebaran 2026', '15%', 'Semua cabang', 0, 0],
].forEach(([n, pot, cab, pakai, on], i) => {
  const y = 180 + i * 56;
  stripe(P, y, 996, 56, i);
  text(P, 24, y + 18, String(i + 1), 13, 'Medium', C.mute);
  text(P, 64, y + 18, n, 14, 'SemiBold', on ? C.ink : C.mute);
  const pct = pot.endsWith('%');
  badge(P, 330, y + 16, pot.length * 8 + 26, pot, pct ? C.goldInk : C.pri, pct ? C.goldT : C.priTint);
  text(P, 470, y + 18, cab, 13, cab === 'Semua cabang' ? 'Regular' : 'Medium', cab === 'Semua cabang' ? C.mute : C.ink);
  text(P, 680, y + 18, pakai + ' kali', 13, 'Regular', pakai ? C.ink2 : C.mute);
  toggle(P, 800, y + 17, on);
  const e = frame(P, 'Aksi / Edit', 900, y + 14, 50, 28, { fill: C.card, cornerRadius: 14, stroke: '#DDDDDD', strokeWeight: 1, strokeAlign: 'inside' });
  text(e, 0, 5, 'Edit', 12, 'SemiBold', C.ink2, { width: 50, align: 'center' });
});
pager(P, 24, 532, 948, 'Menampilkan 1-6 dari 36 tipe diskon', 6);
note(P, 24, 588, 948, 78, 'CS tetap bisa mengetik diskon manual di kasir dengan alasan wajib. Diskon member 15% diatur di Membership & poin dan tidak bisa digabung dengan tipe diskon ini maupun kode voucher. Semua diskon tercatat di laporan Ringkasan diskon.', C.pri, C.priTint);
