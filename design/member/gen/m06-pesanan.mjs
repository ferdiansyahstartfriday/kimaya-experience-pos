// M06 Pesanan (mobile): halaman di bawah tab Profil (dibuka dari aksi cepat Beranda atau menu Profil).
import { C, I, W, phone, frame, text, icon, card, chip, btn, subHead, divider } from './lib.mjs';
const H = 1010, root = phone('M06 · Pesanan (mobile)', 2450, 0, H, 'Profil', { head: true });
subHead(root, 'Pesanan saya');

const ST = { done: ['SELESAI', C.ok, C.okT], wait: ['MENUNGGU PEMBAYARAN', C.warn, C.warnT], cancel: ['DIBATALKAN', C.mute, C.soft] };
let y = 124;
[['KO-261205-0012', '5 Des 2026, 14.20', '2 voucher · Balinese Massage, Body Scrub', 400512, 'wait'],
 ['KO-261128-0007', '28 Nov 2026, 10.05', 'Balinese Massage 60 menit', 200318, 'done'],
 ['KO-261115-0031', '15 Nov 2026, 19.42', 'Magic Card', 100274, 'done'],
 ['KO-261102-0004', '2 Nov 2026, 08.11', 'Potongan Rp50.000', 45091, 'cancel']].forEach(([no, tgl, isi, total, st]) => {
  const [lab, col, tint] = ST[st], act = st !== 'cancel', h = act ? 196 : 140;
  const o = card(root, 'Pesanan / ' + no, 20, y, 350, h, { r: 22 });
  chip(o, 18, 18, lab, col, tint, { w: Math.round(lab.length * 6.6 + 20) });
  text(o, 18, 52, no, 16, 'SemiBold', C.ink); text(o, 18, 76, tgl, 12.5, 'Regular', C.mute);
  text(o, 18, 100, isi, 13, 'Regular', C.ink2);
  text(o, 200, 52, 'Rp' + total.toLocaleString('id-ID').replace(/,/g, '.'), 16, 'Bold', C.ink, { width: 132, align: 'right' });
  if (act) {
    divider(o, 18, 132, 314);
    if (st === 'wait') btn(o, 18, 144, 314, 'Lanjut bayar', 'pri', { h: 40, fs: 14 });
    else { btn(o, 18, 144, 152, 'Lihat pesanan', 'ghost', { h: 40, fs: 13 }); btn(o, 180, 144, 152, 'Unduh faktur', 'out', { h: 40, fs: 13, icon: I.download }); }
  }
  y += h + 14;
});
