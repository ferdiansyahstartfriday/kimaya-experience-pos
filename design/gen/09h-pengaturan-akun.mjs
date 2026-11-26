// Layar 9h: Pengaturan > Akun staf (Admin saja, PRD M1): CS wajib 1 cabang, akun dinonaktifkan bukan dihapus, reset sandi oleh Admin.
import { C, cmds, frame, text, icon, I, screen, badge, thead, stripe, pager, seg, SH, setMenu } from './lib.mjs';

const root = screen('09h Pengaturan - Akun staf (Admin)', 12320, SH, 'Pengaturan');
cmds.push({ command: 'node.set', params: { ids: [root], props: { y: 7868 } } });
setMenu(root, 'Akun staf');

const P = frame(root, 'Akun staf', 412, 96, 996, 690, { fill: C.card, cornerRadius: 24, clip: true });
text(P, 24, 24, 'Akun staf', 18, 'SemiBold', C.ink);
text(P, 24, 52, 'Akun tidak dihapus, hanya dinonaktifkan supaya jejak transaksi tetap utuh.', 12, 'Regular', C.mute);
const nb = frame(P, 'Akun baru', 836, 22, 136, 40, { fill: C.pri, cornerRadius: 20 });
icon(nb, 14, 8, I.plus, '#FFFFFF'); text(nb, 44, 10, 'Akun baru', 13, 'SemiBold', '#FFFFFF');
seg(P, 24, 80, ['Semua 23', 'CS 18', 'Admin 3', 'Owner 2'], 0, 96);
const s = frame(P, 'Cari', 712, 80, 260, 40, { fill: C.soft, cornerRadius: 20 }); icon(s, 12, 8, I.search, C.mute); text(s, 44, 10, 'Cari nama atau email', 13, 'Regular', C.mute);

thead(P, 136, 996, [['No', 24], ['Nama', 64], ['Role', 320], ['Cabang', 420], ['Login terakhir', 560], ['Status', 712], ['Aksi', 808]]);
const RL = { CS: [C.pri, C.priTint], Admin: [C.vio, C.vioT], Owner: [C.goldInk, C.goldT] };
[
  ['Nadia Putri', 'nadia@kimaya.id', 'CS', 'Surabaya', '25 Nov 2026 09.01', 1],
  ['Fajar Ramadhan', 'fajar@kimaya.id', 'CS', 'Malang', '25 Nov 2026 10.12', 1],
  ['Putu Ari', 'putu@kimaya.id', 'CS', 'Denpasar', '24 Nov 2026 13.47', 1],
  ['Siska Amelia', 'siska@kimaya.id', 'Admin', 'Semua cabang', '25 Nov 2026 08.30', 1],
  ['Budi Hartanto', 'budi@kimaya.id', 'Owner', 'Semua cabang', '23 Nov 2026 21.15', 1],
  ['Yuni Kartika', 'yuni@kimaya.id', 'CS', 'Surabaya', '02 Okt 2026 17.40', 0],
].forEach(([n, em, role, cab, last, on], i) => {
  const y = 180 + i * 60;
  stripe(P, y, 996, 60, i);
  text(P, 24, y + 20, String(i + 1), 13, 'Medium', C.mute);
  text(P, 64, y + 10, n, 14, 'SemiBold', on ? C.ink : C.mute);
  text(P, 64, y + 32, em, 11, 'Regular', C.mute);
  badge(P, 320, y + 18, role.length * 8 + 26, role, ...RL[role]);
  text(P, 420, y + 20, cab, 13, role === 'CS' ? 'Medium' : 'Regular', role === 'CS' ? C.ink : C.mute);
  text(P, 560, y + 20, last, 13, 'Regular', C.ink2);
  badge(P, 712, y + 18, on ? 60 : 76, on ? 'Aktif' : 'Nonaktif', on ? C.up : C.mute, on ? C.upT : '#ECECEC');
  const e = frame(P, 'Aksi / Edit', 808, y + 16, 50, 28, { fill: C.card, cornerRadius: 14, stroke: '#DDDDDD', strokeWeight: 1, strokeAlign: 'inside' });
  text(e, 0, 5, 'Edit', 12, 'SemiBold', C.ink2, { width: 50, align: 'center' });
  const r = frame(P, 'Aksi / Reset sandi', 864, y + 16, 98, 28, { fill: C.goldT, cornerRadius: 14 });
  text(r, 0, 5, 'Reset sandi', 12, 'SemiBold', C.goldInk, { width: 98, align: 'center' });
});
pager(P, 24, 556, 948, 'Menampilkan 1-6 dari 23 akun', 4);
text(P, 24, 616, 'Menu ini hanya untuk Admin. Owner tidak bisa melihat atau mengubah akun staf.', 12, 'Regular', C.mute);
