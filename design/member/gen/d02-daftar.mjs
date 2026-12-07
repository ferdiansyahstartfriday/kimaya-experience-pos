// D02 Daftar (desktop): pola kartu terbelah yang sama dengan Masuk; form dua kolom supaya tidak terlalu panjang.
import { C, I, ASSET, desk, frame, rect, text, icon, img, btn, field, divider, CX } from './lib.mjs';
const H = 940, root = desk('D02 · Daftar (desktop)', 1540, 1700, H, null, { guest: true });

const k = frame(root, 'Kartu daftar', CX, 124, 1200, 760, { fill: C.card, cornerRadius: 32, clip: true });
const L = frame(k, 'Foto', 0, 0, 480, 760, { fill: C.priDk, clip: true });
img(L, ASSET + 'hero.jpg', 0, -60, 520, 780, 'fill', 'Foto spa');
rect(L, 0, 0, 480, 760, 'none', 0, { fills: [{ type: 'linearGradient', stops: ['#36211733', '#362117F5'], from: [0.5, 0], to: [0.5, 1] }] });
text(L, 44, 520, 'SUDAH PERNAH KE KIMAYA?', 12, 'SemiBold', C.lime, { ls: '10%' });
text(L, 44, 546, 'Poin lama Anda ikut terhubung otomatis.', 26, 'SemiBold', '#FFFFFF', { width: 392, lh: '128%' });
text(L, 44, 630, 'Cukup pakai nomor HP dan tanggal lahir yang sama dengan data di Kimaya.', 14, 'Regular', '#FFFFFFD9', { width: 392, lh: '150%' });

const R = 544, fw = 600, half = 290;
text(k, R, 64, 'Daftar akun member', 32, 'SemiBold', C.ink);
text(k, R, 110, 'Gratis, cukup sekali daftar.', 15, 'Regular', C.mute);
field(k, R, 160, half, 'Nama', 'Sari Wulandari', { icon: I.user });
field(k, R + 310, 160, half, 'Email', 'sari@gmail.com', { icon: I.mail });
field(k, R, 256, half, 'Nomor HP (WhatsApp)', '0812 3456 7890', { icon: I.phone });
field(k, R + 310, 256, half, 'Tanggal lahir', '1 Des 1995', { icon: I.cal, focus: true, hint: 'Untuk mencocokkan data dan benefit ulang tahun.' });
field(k, R, 372, fw, 'Sandi', 'Minimal 8 karakter', { icon: I.lock, trail: I.eyeOff, ph: true });
const n = frame(k, 'Petunjuk', R, 470, fw, 56, { fill: C.limeT, cornerRadius: 16 });
icon(n, 16, 18, I.star, C.priDk, 20, 2); text(n, 46, 18, 'Nomor yang sudah terdaftar di Kimaya wajib memakai tanggal lahir yang sama.', 13, 'Medium', C.priDk);
btn(k, R, 550, fw, 'Daftar');
divider(k, R, 636, 270); divider(k, R + 330, 636, 270); text(k, R + 270, 627, 'atau', 13, 'Regular', C.mute, { width: 60, align: 'center' });
btn(k, R, 664, fw, 'Daftar dengan Google', 'out', { g: true });
text(k, R, 730, 'Sudah punya akun?', 14, 'Regular', C.ink2, { width: 360, align: 'right' }); text(k, R + 366, 730, 'Masuk', 14, 'SemiBold', C.pri);
