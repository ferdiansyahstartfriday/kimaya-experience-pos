// Layar 9j: Pengaturan > Metode bayar (Admin, PRD M2): dicatat manual tanpa integrasi mesin, bisa dibatasi ke cabang tertentu.
import { C, cmds, frame, text, icon, I, screen, badge, thead, stripe, pager, note, toggle, SH, setMenu } from './lib.mjs';

const root = screen('09j Pengaturan - Metode bayar (Admin)', 12320, SH, 'Pengaturan');
cmds.push({ command: 'node.set', params: { ids: [root], props: { y: 10116 } } });
setMenu(root, 'Metode bayar');

const P = frame(root, 'Metode bayar', 412, 96, 996, 690, { fill: C.card, cornerRadius: 24, clip: true });
text(P, 24, 24, 'Metode bayar', 18, 'SemiBold', C.ink);
text(P, 24, 52, 'Dicatat manual, tanpa integrasi mesin EDC/QRIS. Tanpa batasan cabang = berlaku di semua cabang.', 12, 'Regular', C.mute);
const nb = frame(P, 'Metode baru', 828, 22, 144, 40, { fill: C.pri, cornerRadius: 20 });
icon(nb, 14, 8, I.plus, '#FFFFFF'); text(nb, 44, 10, 'Metode baru', 13, 'SemiBold', '#FFFFFF');

thead(P, 88, 996, [['No', 24], ['Nama', 64], ['Tipe', 260], ['Cabang berlaku', 380], ['Nomor referensi', 620], ['Status', 780], ['Aksi', 900]]);
const TP = { Tunai: [C.up, C.upT], QRIS: [C.pri, C.priTint], EDC: [C.vio, C.vioT], Transfer: [C.goldInk, C.goldT], Voucher: [C.dn, C.dnT], Poin: [C.goldInk, C.goldT] };
[
  ['Tunai', 'Tunai', 'Semua cabang', 'Tidak dipakai', 1],
  ['QRIS', 'QRIS', 'Semua cabang', 'Opsional', 1],
  ['EDC BCA', 'EDC', 'Surabaya, Malang, Denpasar +3', 'Opsional', 1],
  ['EDC Mandiri', 'EDC', 'Surabaya, Jakarta Selatan', 'Opsional', 1],
  ['EDC BRI', 'EDC', 'Denpasar', 'Opsional', 0],
  ['Transfer BCA', 'Transfer', 'Semua cabang', 'Opsional', 1],
  ['Voucher', 'Voucher', 'Semua cabang', 'Kode voucher', 1],
  ['Poin', 'Poin', 'Semua cabang', 'Khusus member', 1],
].forEach(([n, t, cab, ref, on], i) => {
  const y = 132 + i * 56;
  stripe(P, y, 996, 56, i);
  text(P, 24, y + 18, String(i + 1), 13, 'Medium', C.mute);
  text(P, 64, y + 18, n, 14, 'SemiBold', on ? C.ink : C.mute);
  badge(P, 260, y + 16, t.length * 8 + 26, t, ...TP[t]);
  text(P, 380, y + 18, cab, 13, cab === 'Semua cabang' ? 'Regular' : 'Medium', cab === 'Semua cabang' ? C.mute : C.ink);
  text(P, 620, y + 18, ref, 13, 'Regular', C.ink2);
  toggle(P, 780, y + 17, on); text(P, 830, y + 18, on ? 'Aktif' : 'Nonaktif', 12, 'Medium', on ? C.ink2 : C.mute);
  const e = frame(P, 'Aksi / Edit', 900, y + 14, 50, 28, { fill: C.card, cornerRadius: 14, stroke: '#DDDDDD', strokeWeight: 1, strokeAlign: 'inside' });
  text(e, 0, 5, 'Edit', 12, 'SemiBold', C.ink2, { width: 50, align: 'center' });
});
pager(P, 24, 596, 948, 'Menampilkan 1-8 dari 8 metode', 1);
note(P, 24, 640, 948, 36, 'Metode yang sudah dipakai transaksi tidak bisa dihapus, hanya dinonaktifkan. Settlement harian dicocokkan per metode.', C.pri, C.priTint);
