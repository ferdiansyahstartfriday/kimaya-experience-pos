// Layar 9l: Pengaturan > Alasan pembatalan (Admin, PRD M4): wajib dipilih CS saat agenda Batal / No-show, dipakai di laporan Pembatalan agenda.
import { C, cmds, frame, text, screen, thead, stripe, pager, field, btn, toggle, SH, setMenu } from './lib.mjs';

const root = screen('09l Pengaturan - Alasan pembatalan (Admin)', 12320, SH, 'Pengaturan');
cmds.push({ command: 'node.set', params: { ids: [root], props: { y: 12364 } } });
setMenu(root, 'Alasan pembatalan');

const P = frame(root, 'Alasan pembatalan', 412, 96, 996, 690, { fill: C.card, cornerRadius: 24, clip: true });
text(P, 24, 24, 'Alasan pembatalan', 18, 'SemiBold', C.ink);
text(P, 24, 52, 'Wajib dipilih CS saat agenda dibatalkan atau customer tidak datang (no-show).', 12, 'Regular', C.mute);
field(P, 24, 80, 760, 'Tambah alasan', 'Contoh: Customer pindah jadwal ke cabang lain', { ph: 1 });
btn(P, 800, 102, 172, 'Tambah', 'pri', 40);

thead(P, 168, 996, [['No', 24], ['Alasan', 64], ['Dipakai 30 hari', 560], ['Status', 720], ['Aksi', 900]]);
[
  ['Customer sakit', 21, 1],
  ['Customer ada acara mendadak', 34, 1],
  ['Tidak datang tanpa kabar', 17, 1],
  ['Terapis berhalangan', 6, 1],
  ['Salah input agenda', 4, 1],
  ['Hujan / kendala perjalanan', 9, 1],
  ['Cabang tutup mendadak', 0, 0],
].forEach(([n, pakai, on], i) => {
  const y = 212 + i * 56;
  stripe(P, y, 996, 56, i);
  text(P, 24, y + 18, String(i + 1), 13, 'Medium', C.mute);
  text(P, 64, y + 18, n, 14, 'SemiBold', on ? C.ink : C.mute);
  text(P, 560, y + 18, pakai + ' agenda', 13, 'Regular', pakai ? C.ink2 : C.mute);
  toggle(P, 720, y + 17, on); text(P, 770, y + 18, on ? 'Aktif' : 'Nonaktif', 12, 'Medium', on ? C.ink2 : C.mute);
  const e = frame(P, 'Aksi / Edit', 900, y + 14, 50, 28, { fill: C.card, cornerRadius: 14, stroke: '#DDDDDD', strokeWeight: 1, strokeAlign: 'inside' });
  text(e, 0, 5, 'Edit', 12, 'SemiBold', C.ink2, { width: 50, align: 'center' });
});
pager(P, 24, 620, 948, 'Menampilkan 1-7 dari 7 alasan', 1);
