// Layar 9m: Pengaturan > Template WhatsApp (Admin, PRD M4): 3 pesan wa.me manual (konfirmasi, pengingat H-1, kode voucher),
// teks dengan variabel {..} yang diisi otomatis saat CS klik Kirim WA. Kiri daftar, tengah editor, kanan pratinjau.
import { C, cmds, frame, rect, text, screen, btn, SH, setMenu } from './lib.mjs';

const root = screen('09m Pengaturan - Template WhatsApp (Admin)', 12320, SH, 'Pengaturan');
cmds.push({ command: 'node.set', params: { ids: [root], props: { y: 13488 } } });
setMenu(root, 'Template WhatsApp');

const P = frame(root, 'Template WhatsApp', 412, 96, 996, 690, { fill: C.card, cornerRadius: 24, clip: true });
text(P, 24, 24, 'Template WhatsApp', 18, 'SemiBold', C.ink);
text(P, 24, 52, 'Tombol Kirim WA membuka wa.me dengan pesan ini, CS tinggal tekan kirim.', 12, 'Regular', C.mute);
const lines = (p, x, y, arr, lh, size, col, style = 'Regular') => arr.forEach((s, i) => s && text(p, x, y + i * lh, s, size, style, col));

// ---------- kiri: jenis pesan ----------
[['Konfirmasi reservasi', 'Setelah agenda disimpan'], ['Pengingat H-1', 'Daftar "Reservasi besok"'], ['Kode voucher', 'Dari struk penjualan voucher']].forEach(([t, sub], i) => {
  const on = !i, y = 88 + i * 68;
  const it = frame(P, 'Template / ' + t, 24, y, 236, 60, on ? { fill: C.priTint, cornerRadius: 14 } : { fill: C.soft, cornerRadius: 14 });
  text(it, 16, 10, t, 14, 'SemiBold', on ? C.pri : C.ink);
  text(it, 16, 33, sub, 11, 'Regular', C.mute);
});

// ---------- tengah: editor ----------
const EX = 284;
text(P, EX, 88, 'Isi pesan', 12, 'Medium', C.ink2);
const ed = frame(P, 'Isi pesan', EX, 110, 380, 380, { fill: C.card, cornerRadius: 12, stroke: C.pri, strokeWeight: 1.5, strokeAlign: 'inside' });
const tpl = ['Halo {nama}, terima kasih sudah reservasi', 'di {cabang}.', '', 'Jadwal: {tanggal}, {jam}', 'Layanan: {layanan}', 'Terapis: {terapis}', '', 'Mohon datang 10 menit lebih awal. Balas', 'pesan ini bila ingin ubah jadwal.', '', 'Salam hangat,', 'Kimaya Experience'];
lines(ed, 16, 14, tpl, 22, 13, C.ink);
text(P, EX, 504, 'Klik untuk sisipkan', 12, 'Medium', C.ink2);
let vx = EX, vy = 528;
['{nama}', '{cabang}', '{tanggal}', '{jam}', '{layanan}', '{terapis}'].forEach(v => {
  const w = v.length * 8 + 20;
  if (vx + w > EX + 380) { vx = EX; vy += 36; }
  const c = frame(P, 'Variabel ' + v, vx, vy, w, 28, { fill: C.priTint, cornerRadius: 14 });
  text(c, 0, 5, v, 12, 'SemiBold', C.pri, { width: w, align: 'center' });
  vx += w + 8;
});

// ---------- kanan: pratinjau gaya chat ----------
const PX = 688;
text(P, PX, 88, 'Pratinjau', 12, 'Medium', C.ink2);
const ph = frame(P, 'Pratinjau', PX, 110, 284, 456, { fill: '#ECE5DD', cornerRadius: 16, clip: true });
const hd = frame(ph, 'Kepala chat', 0, 0, 284, 48, { fill: '#075E54' });
frame(hd, 'avatar', 12, 10, 28, 28, { fill: '#FFFFFF', cornerRadius: 14 });
text(hd, 50, 14, 'Rina Wijaya', 13, 'SemiBold', '#FFFFFF');
const bub = frame(ph, 'Gelembung', 32, 64, 240, 312, { fill: '#DCF8C6', cornerRadius: 12 });
const filled = ['Halo Rina Wijaya, terima kasih sudah', 'reservasi di Kimaya Experience', 'Surabaya.', '', 'Jadwal: Kam, 26 Nov 2026, 14.00', 'Layanan: Balinese Massage 90 menit', 'Terapis: Laila', '', 'Mohon datang 10 menit lebih awal.', 'Balas pesan ini bila ingin ubah', 'jadwal.', '', 'Salam hangat,', 'Kimaya Experience'];
lines(bub, 10, 10, filled, 20, 11, C.ink);
text(bub, 0, 292, '14.05', 10, 'Regular', C.mute, { width: 230, align: 'right' });
text(P, PX, 576, 'Contoh data diambil dari agenda terakhir.', 11, 'Regular', C.mute);

rect(P, 24, 612, 948, 1, C.line);
text(P, 24, 632, 'Diubah terakhir 20 Nov 2026 oleh Siska', 12, 'Regular', C.mute);
btn(P, 652, 624, 148, 'Batal', 'gray', 44);
btn(P, 812, 624, 160, 'Simpan template', 'pri', 44);
