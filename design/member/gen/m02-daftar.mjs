// M02 Daftar (mobile): satu kolom, petunjuk "pakai nomor HP + tanggal lahir yang sama" di atas supaya poin lama ikut terhubung.
import { C, I, W, phone, frame, text, icon, btn, field, divider, subHead } from './lib.mjs';
const root = phone('M02 · Daftar (mobile)', 490, 0, 1000);
subHead(root, 'Daftar akun');

const n = frame(root, 'Petunjuk', 20, 116, 350, 76, { fill: C.limeT, cornerRadius: 18 });
icon(n, 16, 16, I.star, C.priDk, 20, 2);
text(n, 46, 14, 'Pernah treatment di Kimaya? Pakai nomor HP dan tanggal lahir yang sama, poin lama langsung terhubung.', 13, 'Medium', C.priDk, { width: 290, lh: '145%' });

field(root, 20, 212, 350, 'Nama', 'Sari Wulandari', { icon: I.user });
field(root, 20, 308, 350, 'Email', 'sari@gmail.com', { icon: I.mail });
field(root, 20, 404, 350, 'Nomor HP (WhatsApp)', '0812 3456 7890', { icon: I.phone });
field(root, 20, 500, 350, 'Tanggal lahir', '1 Des 1995', { icon: I.cal, focus: true, hint: 'Untuk mencocokkan data dan benefit ulang tahun.' });
field(root, 20, 618, 350, 'Sandi', 'Minimal 8 karakter', { icon: I.lock, trail: I.eyeOff, ph: true, hint: 'Minimal 8 karakter.' });
btn(root, 20, 736, 350, 'Daftar');
divider(root, 20, 822, 140); divider(root, 230, 822, 140); text(root, 160, 813, 'atau', 13, 'Regular', C.mute, { width: 70, align: 'center' });
btn(root, 20, 850, 350, 'Daftar dengan Google', 'out', { g: true });
text(root, 20, 932, 'Sudah punya akun?', 14, 'Regular', C.ink2, { width: 236, align: 'right' }); text(root, 262, 932, 'Masuk', 14, 'SemiBold', C.pri);
