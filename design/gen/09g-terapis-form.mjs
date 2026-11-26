// Layar 9g: modal edit terapis di atas 09f (klik Edit): data terapis, jam kerja mingguan, libur & cuti per tanggal.
import { C, frame, rect, text, icon, I, field, btn, toggle, overModal } from './lib.mjs';

const M = overModal('09f-pengaturan-terapis', 12320, 6744, '09g Pengaturan - Edit terapis (Admin)', 'Modal edit terapis', 400, 21, 640, 768, 'Edit terapis', 'Laila  ·  Kimaya Experience Surabaya');

const av = frame(M, 'Foto', 28, 90, 60, 60, { fill: C.priTint, cornerRadius: 30 });
text(av, 0, 16, 'LA', 18, 'SemiBold', C.pri, { width: 60, align: 'center' });
text(M, 28, 156, 'Ganti foto', 11, 'SemiBold', C.pri, { width: 60, align: 'center' });
field(M, 108, 84, 240, 'Nama', 'Laila');
field(M, 364, 84, 248, 'No HP', '0812 3001 1122');
field(M, 108, 160, 240, 'Cabang', 'Surabaya', { select: 1 });
text(M, 364, 160, 'Status', 12, 'Medium', C.ink2);
toggle(M, 364, 191, 1); text(M, 414, 191, 'Aktif, bisa dipilih di kasir', 13, 'Medium', C.ink);

rect(M, 28, 236, 584, 1, C.line);
text(M, 28, 250, 'Jam kerja mingguan', 15, 'SemiBold', C.ink);
text(M, 470, 252, 'Salin Senin ke semua', 12, 'SemiBold', C.pri, { width: 142, align: 'right' });
const box = (x, y, v) => { const b = frame(M, 'Jam', x, y, 96, 30, { fill: C.card, cornerRadius: 8, stroke: '#DADADA', strokeWeight: 1, strokeAlign: 'inside' }); text(b, 0, 6, v, 13, 'Medium', C.ink, { width: 96, align: 'center' }); };
[['Senin', '10.00', '18.00'], ['Selasa', '10.00', '18.00'], ['Rabu', '10.00', '18.00'], ['Kamis', '10.00', '18.00'], ['Jumat', '10.00', '18.00'], ['Sabtu', '12.00', '21.00'], ['Minggu']].forEach(([d, a, b], i) => {
  const y = 282 + i * 36;
  toggle(M, 28, y + 4, !!a);
  text(M, 82, y + 5, d, 13, 'Medium', a ? C.ink : C.mute);
  if (a) { box(176, y, a); text(M, 280, y + 5, '-', 13, 'Medium', C.mute); box(296, y, b); text(M, 408, y + 6, `${parseInt(b) - parseInt(a)} jam`, 12, 'Regular', C.mute); }
  else text(M, 176, y + 5, 'Libur rutin', 13, 'Regular', C.mute);
});

rect(M, 28, 538, 584, 1, C.line);
text(M, 28, 552, 'Libur & cuti', 15, 'SemiBold', C.ink);
const ad = frame(M, 'Tambah libur', 512, 548, 100, 30, { fill: C.priTint, cornerRadius: 15 });
text(ad, 0, 6, '+ Tambah', 12, 'SemiBold', C.pri, { width: 100, align: 'center' });
[['Jum, 04 Des 2026', 'Cuti', 'Acara keluarga'], ['Sel, 08 Des 2026', 'Libur', 'Tukar shift dengan Rika']].forEach(([t, k, r], i) => {
  const y = 588 + i * 46;
  const row = frame(M, 'Libur / ' + t, 28, y, 584, 40, { fill: C.soft, cornerRadius: 10 });
  text(row, 14, 10, t, 13, 'SemiBold', C.ink);
  const [col, tint] = k === 'Cuti' ? [C.dn, C.dnT] : [C.mute, '#ECECEC'];
  const b = frame(row, 'badge', 160, 9, 56, 22, { fill: tint, cornerRadius: 11 }); text(b, 0, 2, k, 12, 'SemiBold', col, { width: 56, align: 'center' });
  text(row, 232, 10, r, 13, 'Regular', C.ink2);
  icon(row, 548, 8, I.close, C.mute);
});
btn(M, 28, 700, 284, 'Batal', 'gray', 48);
btn(M, 328, 700, 284, 'Simpan perubahan', 'pri', 48);
