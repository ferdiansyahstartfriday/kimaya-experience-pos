// Layar 10k: modal "Buat dari template" di atas 10e. Admin centang template voucher aktif, sistem membuat produk + varian sekaligus.
import { C, frame, rect, text, check, btn, note, overModal, SH } from './lib.mjs';
import { X } from './toko-base.mjs';

const M = overModal('10e-toko-produk', X, 11240, '10k Toko Online - Buat dari template (Admin)', 'Modal buat dari template', 400, (SH - 640) / 2, 640, 640, 'Buat produk dari template', 'Pilih template voucher; nama dan harga terisi otomatis');
text(M, 28, 92, 'Template yang belum ada di etalase', 12, 'Medium', C.ink2);
[
  ['Gift Voucher 300K', 'Nominal Rp 300.000  ·  90 hari  ·  semua cabang', 'Rp 300.000', true],
  ['Free Traditional Massage 60', 'Free treatment  ·  60 hari  ·  semua cabang', 'Rp 180.000', true],
  ['Free Facial Glow', 'Free treatment  ·  60 hari  ·  Surabaya, Malang', 'Rp 275.000', false],
  ['Disc 20% Body Care', 'Persen 20%  ·  tanggal expired belum diisi', 'tidak bisa dipilih', false],
].forEach(([n, sub, h, on], i) => {
  const y = 118 + i * 76;
  frame(M, 'Template / ' + n, 28, y, 584, 68, { fill: on ? C.priTint : C.card, cornerRadius: 14, stroke: on ? C.pri : '#E6E6E6', strokeWeight: on ? 1.5 : 1, strokeAlign: 'inside' });
  check(M, 44, y + 24, on);
  text(M, 80, y + 12, n, 14, 'SemiBold', C.ink);
  text(M, 80, y + 36, sub, 12, 'Regular', C.mute);
  text(M, 400, y + 24, h, 13, 'SemiBold', i === 3 ? C.mute : C.ink, { width: 196, align: 'right' });
});
note(M, 28, 430, 584, 62, 'Dibuat sebagai produk tersembunyi. Setelah itu tambahkan gambar dan deskripsi, lalu aktifkan "Tampil di etalase". Template tanpa harga jual atau tanpa tanggal expired tidak bisa dipilih; lengkapi dulu di menu Voucher.', C.goldInk, C.goldT);
text(M, 28, 508, '2 template dipilih', 13, 'Medium', C.ink2);
btn(M, 28, 560, 160, 'Batal', 'gray');
btn(M, 204, 560, 408, 'Buat 2 produk', 'pri');
