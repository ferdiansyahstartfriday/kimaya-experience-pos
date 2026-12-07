// D05 Voucher saya (desktop): chip status + grid 2 kolom kartu tiket.
import { C, I, desk, text, pill, btn, ticket, deskHead, MX, MW } from './lib.mjs';
const H = 800, root = desk('D05 · Voucher (desktop)', 6160, 1700, H, 'Voucher saya');
deskHead(root, 'Voucher saya', 'Tunjukkan kode ke CS saat datang. Satu kode untuk satu kali pakai.');
btn(root, MX + MW - 210, 120, 210, 'Beli voucher lagi', 'out', { icon: I.bag, h: 48, fs: 14 });
let px = MX; [['Aktif (3)', true], ['Dipakai'], ['Kedaluwarsa']].forEach(([t, on]) => { px += pill(root, px, 200, t, !!on) + 10; });
const w = (MW - 16) / 2;
[['Balinese Massage 60 menit', 'KEV-7H2K-9PQM', '31 Jan 2027', 'Semua cabang', false],
 ['Body Scrub 90 menit', 'KEV-4MTR-8WXA', '28 Feb 2027', 'Kimaya Surabaya', false],
 ['Potongan Rp50.000', 'KEV-9QPZ-2HND', '12 Des 2026', 'Semua cabang', true]].forEach(([nm, code, until, cab, soon], i) => {
  ticket(root, MX + (i % 2) * (w + 16), 266 + Math.floor(i / 2) * 224, w, nm, code, until, cab, soon);
});
text(root, MX, 730, 'Kode hilang? Semua kode Anda selalu tersimpan di halaman ini.', 13, 'Regular', C.mute);
