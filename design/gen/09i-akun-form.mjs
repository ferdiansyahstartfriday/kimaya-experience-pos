// Layar 9i: modal akun baru di atas 09h: role menentukan cabang (CS wajib 1 cabang, Admin/Owner semua cabang).
import { C, rect, text, field, seg, btn, toggle, overModal } from './lib.mjs';

const M = overModal('09h-pengaturan-akun', 12320, 8992, '09i Pengaturan - Akun baru (Admin)', 'Modal akun baru', 440, 61, 560, 688, 'Akun baru', 'Staf login dengan email dan sandi ini');

field(M, 28, 88, 504, 'Nama lengkap', 'Rani Oktavia');
field(M, 28, 164, 504, 'Email', 'rani@kimaya.id');
text(M, 28, 240, 'Role', 12, 'Medium', C.ink2);
seg(M, 28, 262, ['CS', 'Admin', 'Owner'], 0, 164);
text(M, 28, 310, 'CS: kasir, agenda, shift di 1 cabang. Admin & Owner: semua cabang.', 11, 'Regular', C.mute);
field(M, 28, 336, 504, 'Cabang', 'Surabaya', { select: 1, focus: 1, hint: 'Wajib untuk CS. Data yang dilihat CS otomatis dibatasi ke cabang ini.' });
field(M, 28, 430, 504, 'Sandi awal', 'Kimaya-7Q4M', { suffix: 'Acak', hint: 'Sampaikan langsung ke staf. Lupa sandi = Admin klik Reset sandi.' });
rect(M, 28, 528, 504, 1, C.line);
text(M, 28, 544, 'Status', 12, 'Medium', C.ink2);
toggle(M, 28, 568, 1); text(M, 80, 568, 'Aktif, bisa login', 13, 'Medium', C.ink);
btn(M, 28, 616, 244, 'Batal', 'gray', 48);
btn(M, 288, 616, 244, 'Simpan akun', 'pri', 48);
