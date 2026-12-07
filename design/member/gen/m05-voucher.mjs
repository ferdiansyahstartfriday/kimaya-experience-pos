// M05 Voucher (mobile, tab Voucher): chip status, kartu tiket dengan sobekan, kode besar + Salin, ajakan beli lagi.
import { C, I, W, phone, frame, rect, ell, text, icon, card, chip, pill, btn, pageHead } from './lib.mjs';
const H = 1100, root = phone('M05 · Voucher (mobile)', 1960, 0, H, 'Voucher', { head: true });
pageHead(root, 'Voucher saya', 'Tunjukkan kode ke CS saat datang.');
let px = 20; [['Aktif (3)', true], ['Dipakai'], ['Kedaluwarsa']].forEach(([t, on]) => { px += pill(root, px, 128, t, !!on) + 10; });

[['Balinese Massage 60 menit', 'KEV-7H2K-9PQM', '31 Jan 2027', 'Semua cabang', false],
 ['Body Scrub 90 menit', 'KEV-4MTR-8WXA', '28 Feb 2027', 'Kimaya Surabaya', false],
 ['Potongan Rp50.000', 'KEV-9QPZ-2HND', '12 Des 2026', 'Semua cabang', true]].forEach(([nm, code, until, cab, soon], i) => {
  const v = card(root, 'Voucher / ' + nm, 20, 192 + i * 224, 350, 208, { r: 22, clip: true });
  chip(v, 18, 18, soon ? 'SEGERA BERAKHIR' : 'AKTIF', soon ? C.warn : C.priDk, soon ? C.warnT : C.lime, { w: soon ? 124 : 58 });
  text(v, 18, 52, nm, 17, 'SemiBold', C.ink);
  icon(v, 18, 84, I.cal, C.mute, 16, 1.8); text(v, 40, 83, 'Berlaku s/d ' + until, 13, 'Regular', C.ink2);
  icon(v, 190, 84, I.pin, C.mute, 16, 1.8); text(v, 212, 83, cab, 13, 'Regular', C.ink2);
  // sobekan tiket
  ell(v, -12, 112, 24, C.bg); ell(v, 338, 112, 24, C.bg);
  rect(v, 22, 123, 306, 1.5, 'none', 0, { stroke: C.line, strokeWeight: 1.5, dashes: [6, 5] });
  text(v, 18, 144, 'KODE VOUCHER', 10.5, 'SemiBold', C.mute, { ls: '8%' });
  text(v, 18, 162, code, 20, 'Bold', C.ink, { ls: '4%' });
  const s = frame(v, 'Salin', 248, 150, 84, 40, { fill: C.priT, cornerRadius: 20 }); icon(s, 14, 11, I.copy, C.pri, 18, 2); text(s, 38, 11, 'Salin', 13, 'SemiBold', C.pri);
});
text(root, 20, 870, 'Satu kode untuk satu kali pakai. Kode hilang? Semua kode Anda selalu ada di halaman ini.', 12.5, 'Regular', C.mute, { width: 350, align: 'center', lh: '150%' });
btn(root, 20, 930, 350, 'Beli voucher lagi', 'out', { icon: I.bag });
