// Layar 9f: Pengaturan > Terapis & jadwal (Admin, PRD M2): grid jam kerja seminggu per terapis + libur/cuti per tanggal.
import { C, cmds, frame, rect, text, icon, I, screen, badge, thead, stripe, pager, note, SH, setMenu } from './lib.mjs';

const root = screen('09f Pengaturan - Terapis & jadwal (Admin)', 12320, SH, 'Pengaturan');
cmds.push({ command: 'node.set', params: { ids: [root], props: { y: 5620 } } });
setMenu(root, 'Terapis & jadwal');

const P = frame(root, 'Terapis & jadwal', 412, 96, 996, 690, { fill: C.card, cornerRadius: 24, clip: true });
text(P, 24, 24, 'Terapis & jadwal', 18, 'SemiBold', C.ink);
text(P, 24, 52, 'Jam kerja mingguan dan libur per tanggal. CS bisa mengatur terapis di cabangnya sendiri.', 12, 'Regular', C.mute);
const nb = frame(P, 'Terapis baru', 820, 22, 152, 40, { fill: C.pri, cornerRadius: 20 });
icon(nb, 14, 8, I.plus, '#FFFFFF'); text(nb, 44, 10, 'Terapis baru', 13, 'SemiBold', '#FFFFFF');

const cb = frame(P, 'Filter cabang', 24, 80, 200, 36, { fill: C.soft, cornerRadius: 18 });
icon(cb, 10, 6, I.store, C.pri); text(cb, 42, 8, 'Surabaya', 13, 'Medium', C.ink); icon(cb, 166, 6, I.chevron, C.mute);
const wk = frame(P, 'Pilih minggu', 236, 80, 236, 36, { fill: C.soft, cornerRadius: 18 });
icon(wk, 8, 6, 'M14.6 5.6 L16 7 L11 12 L16 17 L14.6 18.4 L8.2 12 Z', C.ink2);
text(wk, 0, 8, '23 - 29 Nov 2026', 13, 'SemiBold', C.ink, { width: 236, align: 'center' });
icon(wk, 204, 6, 'M9.4 5.6 L8 7 L13 12 L8 17 L9.4 18.4 L15.8 12 Z', C.ink2);
// legenda warna sel
const LG = { Kerja: [C.pri, C.priTint], Libur: [C.mute, '#EFEFEF'], Cuti: [C.dn, C.dnT] };
Object.entries(LG).forEach(([t, [col, tint]], i) => { rect(P, 760 + i * 72, 92, 12, 12, tint, 3, { stroke: col, strokeWeight: 1, strokeAlign: 'inside' }); text(P, 778 + i * 72, 88, t, 12, 'Medium', C.ink2); });

const days = ['Sen 23', 'Sel 24', 'Rab 25', 'Kam 26', 'Jum 27', 'Sab 28', 'Min 29'];
thead(P, 132, 996, [['No', 24], ['Terapis', 64], ...days.map((d, i) => [d, 236 + i * 92]), ['Aksi', 900]]);
rect(P, 236 + 2 * 92 - 6, 132, 90, 44, '#1D4ED8'); text(P, 236 + 2 * 92, 145, 'Rab 25', 12, 'SemiBold', '#FFFFFF'); // hari ini

const A = '10.00-18.00', B = '12.00-21.00', L = 'Libur', CU = 'Cuti';
[
  ['Laila', '0812 3001 1122', [A, A, A, A, A, B, L]],
  ['Rika', '0813 4455 2211', [B, L, B, B, B, B, A]],
  ['Sinta', '0857 2233 9900', [A, A, A, CU, A, L, B]],
  ['Dewi Ayu', '0812 9988 1234', [L, A, A, A, A, A, B]],
  ['Wulan', '0878 6655 4433', [B, B, B, B, L, B, B]],
  ['Tari', '0821 3344 5566', null],
].forEach(([n, hp, sch], i) => {
  const y = 176 + i * 60;
  stripe(P, y, 996, 60, i);
  text(P, 24, y + 20, String(i + 1), 13, 'Medium', C.mute);
  nameCell(n, hp, y, !sch);
  if (sch) sch.forEach((v, d) => {
    const [col, tint] = LG[v === L ? 'Libur' : v === CU ? 'Cuti' : 'Kerja'];
    const c = frame(P, `Jadwal / ${n} / ${days[d]}`, 230 + d * 92, y + 12, 86, 36, { fill: tint, cornerRadius: 10 });
    text(c, 0, 9, v, 11, 'SemiBold', col, { width: 86, align: 'center' });
  });
  else text(P, 236, y + 20, 'Tidak dijadwalkan, terapis nonaktif', 12, 'Regular', C.mute);
  const e = frame(P, 'Aksi / Edit', 900, y + 16, 50, 28, { fill: C.card, cornerRadius: 14, stroke: '#DDDDDD', strokeWeight: 1, strokeAlign: 'inside' });
  text(e, 0, 5, 'Edit', 12, 'SemiBold', C.ink2, { width: 50, align: 'center' });
});
function nameCell(n, hp, y, off) {
  text(P, 64, y + 10, n, 14, 'SemiBold', off ? C.mute : C.ink);
  if (off) badge(P, 64 + n.length * 9 + 8, y + 10, 72, 'Nonaktif', C.mute, '#ECECEC', 20);
  text(P, 64, y + 32, hp, 11, 'Regular', C.mute);
}
pager(P, 24, 552, 948, 'Menampilkan 1-6 dari 8 terapis Surabaya', 2);
note(P, 24, 604, 948, 62, 'Agenda dan kasir memberi peringatan bila terapis dipilih di luar jam kerja, saat libur, atau sedang cuti. Terapis tidak punya akun login; komisi tetap tercatat atas namanya.', C.pri, C.priTint);
