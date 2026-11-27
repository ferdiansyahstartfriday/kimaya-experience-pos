// Layar 10h: modal Kupon baru/edit di atas 10g.
import { C, text, field, seg, toggle, btn, overModal, SH } from './lib.mjs';
import { X } from './toko-base.mjs';

const M = overModal('10g-toko-kupon', X, 7868, '10h Toko Online - Form kupon (Admin)', 'Modal kupon', 420, (SH - 680) / 2, 600, 680, 'Kupon baru', 'Berlaku untuk pesanan di etalase, bukan di kasir');
field(M, 28, 88, 264, 'Kode', 'PAYDAY', { focus: true, hint: 'huruf besar, tanpa spasi' });
field(M, 308, 88, 264, 'Nama', 'Payday 25-28');
text(M, 28, 190, 'Jenis potongan', 12, 'Medium', C.ink2);
seg(M, 28, 212, ['Potongan Rp', 'Persen'], 0, 128);
field(M, 308, 190, 264, 'Nilai', 'Rp 30.000');
field(M, 28, 270, 264, 'Maks potongan', 'hanya untuk persen', { off: true });
field(M, 308, 270, 264, 'Minimal belanja', 'Rp 300.000');
field(M, 28, 350, 264, 'Berlaku dari', '25 Nov 2026');
field(M, 308, 350, 264, 'Sampai', '28 Nov 2026');
field(M, 28, 430, 264, 'Kuota pemakaian', '80', { hint: 'kosong = tanpa batas' });
field(M, 308, 430, 264, 'Produk berlaku', 'Semua produk', { select: true });
toggle(M, 28, 524, false);
text(M, 80, 524, 'Khusus customer baru (nomor HP belum pernah beli)', 13, 'Medium', C.ink2);
toggle(M, 28, 558, true);
text(M, 80, 558, 'Aktif', 13, 'Medium', C.ink2);
btn(M, 28, 608, 160, 'Batal', 'gray');
btn(M, 204, 608, 368, 'Simpan kupon', 'pri');
