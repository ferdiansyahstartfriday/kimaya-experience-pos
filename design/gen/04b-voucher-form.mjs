// Layar 4b: Voucher - form edit template (klik Edit di tabel template). Admin. 3 kolom supaya muat 1440 x 810.
import { C, cmds, frame, rect, text, icon, I, screen, badge, field, check, radio, seg, back, btn, SH } from './lib.mjs';

const root = screen('04b Voucher - Edit template (Admin)', 4620, SH, 'Voucher');
cmds.push({ command: 'node.set', params: { ids: [root], props: { y: 1124 } } });
back(root, 128, 20, 'Voucher');
text(root, 128, 46, 'Edit template voucher', 26, 'SemiBold', C.ink);
text(root, 128, 84, 'Perubahan hanya berlaku untuk kode yang diterbitkan setelah disimpan', 13, 'Regular', C.mute);
const CH = 666, Y = 120; // tinggi & posisi kartu

// ---------- kolom 1: informasi ----------
const A = frame(root, 'Informasi voucher', 128, Y, 420, CH, { fill: C.card, cornerRadius: 24 });
text(A, 24, 20, 'Informasi voucher', 17, 'SemiBold', C.ink);
field(A, 24, 60, 372, 'Nama voucher', 'Disc 20% Body Care');
text(A, 24, 136, 'Tipe', 12, 'Medium', C.ink2);
seg(A, 24, 158, ['Nominal', 'Persen', 'Gratis treatment'], 1, 121);
field(A, 24, 212, 178, 'Nilai potongan', '20', { suffix: '%' });
field(A, 218, 212, 178, 'Maks potongan', 'Rp 100.000');
text(A, 24, 278, 'Maks potongan hanya untuk tipe persen', 11, 'Regular', C.mute);
field(A, 24, 306, 372, 'Harga jual', 'Rp 50.000', { hint: 'Kosongkan bila hanya diterbitkan gratis oleh Admin' });
text(A, 24, 400, 'Masa berlaku', 12, 'Medium', C.ink2);
seg(A, 24, 422, ['Jumlah hari', 'Sampai tanggal'], 1, 182);
field(A, 24, 476, 372, 'Berlaku sampai', '31 Des 2026', { select: 1 });
text(A, 24, 562, 'Status', 12, 'Medium', C.ink2);
rect(A, 24, 590, 40, 22, C.pri, 11); frame(A, 'knob', 44, 592, 18, 18, { fill: '#FFFFFF', cornerRadius: 9 });
text(A, 76, 591, 'Aktif, bisa dijual dan diterbitkan', 13, 'Medium', C.ink);

// ---------- kolom 2: treatment berlaku ----------
const T = frame(root, 'Treatment berlaku', 568, Y, 420, CH, { fill: C.card, cornerRadius: 24 });
text(T, 24, 20, 'Treatment & varian berlaku', 17, 'SemiBold', C.ink);
radio(T, 24, 58, 0); text(T, 52, 58, 'Semua layanan', 13, 'Medium', C.ink2);
radio(T, 200, 58, 1); text(T, 228, 58, 'Pilih layanan', 13, 'SemiBold', C.ink);
[
  ['Body Care', [['Body Scrub', 1, ['60 menit']], ['Signature Body Wrap', 1, ['120 menit']]]],
  ['Massage', [['Traditional Massage', 0, ['60 menit', '90 menit', '120 menit']], ['Balinese Massage', 0, ['60 menit', '90 menit']]]],
].forEach(([cat, svcs], ci) => {
  const y0 = 96 + ci * 206;
  rect(T, 24, y0, 372, 190, C.soft, 16);
  text(T, 40, y0 + 14, cat, 13, 'SemiBold', C.ink);
  let y = y0 + 46;
  svcs.forEach(([s, on, vars]) => {
    check(T, 40, y, on); text(T, 70, y + 1, s, 13, on ? 'SemiBold' : 'Medium', C.ink);
    y += 30;
    vars.forEach((v, vi) => { check(T, 70 + vi * 100, y, on); text(T, 98 + vi * 100, y + 1, v, 12, 'Regular', C.ink2); });
    y += 40;
  });
});
text(T, 24, 512, 'Layanan dicentang tanpa memilih varian = semua varian layanan itu.', 11, 'Regular', C.mute, { width: 372 });

// ---------- kolom 3: cabang, pratinjau, tombol ----------
const B = frame(root, 'Cabang berlaku', 1008, Y, 400, 464, { fill: C.card, cornerRadius: 24, clip: true });
text(B, 24, 20, 'Cabang berlaku', 17, 'SemiBold', C.ink);
radio(B, 24, 58, 0); text(B, 52, 58, 'Semua cabang', 13, 'Medium', C.ink2);
radio(B, 196, 58, 1); text(B, 224, 58, 'Pilih cabang', 13, 'SemiBold', C.ink);
['Surabaya', 'Malang', 'Denpasar', 'Jakarta Selatan', 'Bandung', 'Yogyakarta', 'Semarang', 'Sidoarjo', 'Gresik'].forEach((c, i) => {
  const y = 96 + i * 40, on = i < 2;
  if (i % 2) rect(B, 0, y, 400, 40, '#F8F8F8');
  check(B, 24, y + 10, on); text(B, 56, y + 11, c, 13, on ? 'SemiBold' : 'Regular', on ? C.ink : C.ink2);
});
const P = frame(root, 'Pratinjau', 1008, 600, 400, 118, { fill: C.priTint, cornerRadius: 24 });
text(P, 24, 16, 'Pratinjau di struk', 12, 'SemiBold', C.pri);
text(P, 24, 36, 'Disc 20% Body Care', 15, 'SemiBold', C.ink);
text(P, 24, 62, 'Potongan 20%, maks Rp 100.000  ·  Body Scrub, Signature Body Wrap  ·  Surabaya, Malang  ·  s/d 31 Des 2026', 12, 'Regular', C.ink2, { width: 352 });
btn(root, 1008, 734, 192, 'Batal', 'gray', 52);
btn(root, 1216, 734, 192, 'Simpan perubahan', 'pri', 52);
