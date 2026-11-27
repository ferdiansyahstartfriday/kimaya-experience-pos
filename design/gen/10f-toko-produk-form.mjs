// Layar 10f: Edit produk etalase. Kiri: Nama, Kategori, Status, Deskripsi, Syarat, Gambar.
// Kanan: varian = DURASI saja, tiap durasi menunjuk satu template voucher POS; harga + tanggal expired terisi otomatis dari template.
// Ketentuan PIC 27 Nov: tanpa kode produk, tanpa poin benefit, tanpa "pilihan tanpa harga", tanggal expired wajib.
import { C, frame, rect, text, icon, I, thead, stripe, field, toggle, btn, back, note } from './lib.mjs';
import { toko } from './toko-base.mjs';

const root = toko('10f Toko Online - Edit produk (Admin)', 5620);
back(root, 128, 20, 'Produk');
text(root, 128, 46, 'Edit produk: Free Balinese Massage', 26, 'SemiBold', C.ink);
text(root, 128, 84, 'Perubahan langsung tampil di etalase setelah disimpan', 13, 'Regular', C.mute);
btn(root, 1084, 30, 140, 'Batal', 'gray', 44);
btn(root, 1240, 30, 168, 'Simpan perubahan', 'pri', 44);

const A = frame(root, 'Info produk', 128, 128, 520, 658, { fill: C.card, cornerRadius: 24 });
text(A, 24, 22, 'Info produk', 17, 'SemiBold', C.ink);
field(A, 24, 56, 472, 'Nama produk', 'Free Balinese Massage');
field(A, 24, 134, 228, 'Kategori', 'Treatment', { select: true });
field(A, 268, 134, 228, 'Status', 'Aktif (tampil di etalase)', { select: true });
const box = (y, label, body, h) => {
  text(A, 24, y, label, 12, 'Medium', C.ink2);
  const b = frame(A, 'Field / ' + label, 24, y + 22, 472, h, { fill: C.card, cornerRadius: 10, stroke: '#DADADA', strokeWeight: 1, strokeAlign: 'inside' });
  text(b, 12, 10, body, 13, 'Regular', C.ink, { width: 448 });
};
box(212, 'Deskripsi', 'Pijat Bali dengan minyak aromaterapi untuk melepas pegal dan memperlancar peredaran darah.', 72);
box(318, 'Syarat & ketentuan', 'Reservasi minimal H-1 lewat WhatsApp. Tidak dapat diuangkan.', 72);
text(A, 24, 424, 'Gambar', 12, 'Medium', C.ink2);
[C.upT, C.priTint, C.goldT].forEach((t, i) => rect(A, 24 + i * 112, 446, 100, 90, t, 12));
text(A, 30, 452, 'Sampul', 11, 'SemiBold', C.up);
const add = frame(A, 'Tambah gambar', 360, 446, 100, 90, { fill: C.soft, cornerRadius: 12, stroke: '#CFCFCF', strokeWeight: 1, strokeAlign: 'inside' });
icon(add, 38, 22, I.plus, C.mute); text(add, 0, 52, 'Tambah', 12, 'Medium', C.mute, { width: 100, align: 'center' });
text(A, 24, 546, 'JPG atau PNG, maks 2 MB. Gambar pertama jadi sampul.', 11, 'Regular', C.mute);

const B = frame(root, 'Varian', 668, 128, 740, 658, { fill: C.card, cornerRadius: 24, clip: true });
text(B, 24, 22, 'Varian (durasi)', 17, 'SemiBold', C.ink);
text(B, 24, 48, 'Isi durasi lalu pilih template voucher POS; harga dan tanggal expired terisi otomatis', 12, 'Regular', C.mute);
thead(B, 80, 740, [['Durasi', 20], ['Template voucher POS', 106], ['Harga normal', 286], ['Harga jual', 382], ['Tanggal expired', 478], ['Stok', 600], ['Aktif', 662]]);
const cell = (p, x, y, w, v, sel, auto) => { const c = frame(p, 'Field / ' + v, x, y, w, 36, { fill: auto ? C.priTint : C.card, cornerRadius: 8, stroke: auto ? C.pri : '#DADADA', strokeWeight: 1, strokeAlign: 'inside' }); text(c, 10, 8, v, 12, 'Medium', C.ink); if (sel) icon(c, w - 28, 6, I.chevron, C.mute); };
[['60 menit', 'Free Balinese 60', '250.000', '225.000', '90 hari', '-', true], ['90 menit', 'Free Balinese 90', '330.000', '295.000', '31 Des 2026', '50', false]].forEach(([v, tpl, n, j, ex, s, autoJual], i) => {
  const y = 124 + i * 64;
  stripe(B, y, 740, 64, i);
  cell(B, 20, y + 14, 78, v);
  cell(B, 106, y + 14, 170, tpl, true);
  cell(B, 286, y + 14, 88, n, false, true);
  cell(B, 382, y + 14, 88, j, false, autoJual);
  cell(B, 478, y + 14, 112, ex, false, true);
  cell(B, 600, y + 14, 46, s);
  toggle(B, 662, y + 21, true);
});
const tv = frame(B, 'Tambah varian', 24, 268, 160, 36, { fill: C.priTint, cornerRadius: 18 });
text(tv, 0, 8, '+ Tambah durasi', 13, 'SemiBold', C.pri, { width: 160, align: 'center' });
frame(B, 'Legenda biru', 24, 322, 14, 14, { fill: C.priTint, cornerRadius: 4, stroke: C.pri, strokeWeight: 1, strokeAlign: 'inside' });
text(B, 46, 321, 'Biru = terisi dari template. Putih = sudah Anda ubah (harga jual 90 menit).', 12, 'Regular', C.mute);
text(B, 24, 346, 'Kosongkan durasi untuk voucher nominal atau Magic Card. Stok kosong (-) = tanpa batas. Durasi yang pernah terjual tidak bisa dihapus, hanya dinonaktifkan.', 12, 'Regular', C.mute, { width: 692 });
const R = frame(B, 'Ringkasan template', 24, 396, 692, 166, { fill: C.soft, cornerRadius: 16 });
text(R, 18, 14, 'Ringkasan template: Free Balinese 60', 14, 'SemiBold', C.ink);
text(R, 510, 16, 'hanya baca', 11, 'Regular', C.mute, { width: 164, align: 'right' });
[['Tipe', 'Free treatment (gratis 1 layanan)'], ['Treatment berlaku', 'Balinese Massage 60 menit'], ['Tanggal expired', '90 hari sejak kode terbit (wajib, ikut template)'], ['Cabang berlaku', 'Semua cabang'], ['Harga jual di kasir', 'Rp 225.000']].forEach(([l, v], i) => {
  text(R, 18, 46 + i * 23, l, 12, 'Regular', C.mute);
  text(R, 170, 46 + i * 23, v, 12, 'Medium', C.ink);
});
note(B, 24, 576, 692, 58, 'Aturan pakai voucher dan tanggal expired mengikuti template dan tidak diubah di sini. Ubah di menu Voucher > Template.', C.pri, C.priTint);
