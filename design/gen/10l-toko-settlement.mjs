// Layar 10l: Toko Online tab Settlement (Admin). Penjualan online tidak punya kasir: sistem = pesanan lunas,
// bank = mutasi kredit Moota (otomatis, tidak diketik). Tidak bisa disimpan selama ada mutasi belum cocok.
import { C, frame, rect, text, I, rp, kpi, pill, badge, thead, stripe, field, btn } from './lib.mjs';
import { toko, head, mini } from './toko-base.mjs';

const root = toko('10l Toko Online - Settlement (Admin)', 12364);
head(root, 'Settlement', 'Mencocokkan pesanan online yang lunas dengan mutasi bank Moota, per tanggal');
pill(root, 1100, 96, 308, I.agenda, 'Jumat, 27 Nov 2026', 44);

kpi(root, 128, 156, 308, 'Pesanan lunas', '14 pesanan', 'Rp 3.250.000, 2 lunas manual', I.bag, C.pri);
kpi(root, 452, 156, 308, 'Mutasi masuk', 'Rp 3.251.000', '15 transfer di BCA', I.cash, C.up);
kpi(root, 776, 156, 308, 'Selisih', '+Rp 1.000', 'bank lebih besar dari pesanan', I.clock, C.gold);
kpi(root, 1100, 156, 308, 'Mutasi belum cocok', '1 mutasi', 'harus diputuskan dulu', I.close, C.dn);

const L = frame(root, 'Rekap settlement', 128, 260, 820, 526, { fill: C.card, cornerRadius: 24, clip: true });
text(L, 24, 22, 'Rekap 27 Nov 2026', 17, 'SemiBold', C.ink);
badge(L, 650, 22, 146, 'Belum disettle', C.goldInk, C.goldT);
thead(L, 60, 820, [['Metode', 24], ['Transaksi', 250], ['Total sistem', 350], ['Total bank (Moota)', 500], ['Selisih', 700]]);
text(L, 24, 124, 'Transfer BCA (Moota)', 14, 'SemiBold', C.ink);
text(L, 24, 146, 'BCA 123 456 7890, cabang Online', 11, 'Regular', C.mute);
text(L, 250, 130, '14', 13, 'Medium', C.ink2);
text(L, 350, 130, rp(3250000), 13, 'SemiBold', C.ink);
text(L, 500, 124, rp(3251000), 13, 'SemiBold', C.ink);
text(L, 500, 146, 'otomatis dari Moota', 11, 'Regular', C.pri);
text(L, 700, 130, '+' + rp(1000), 13, 'SemiBold', C.goldInk);

text(L, 24, 196, 'Rincian penjualan online', 15, 'SemiBold', C.ink);
[['Voucher', '12 item', rp(3240000)], ['Magic Card', '1 item', rp(100000)], ['Potongan kupon', '3 pesanan', '-' + rp(90000)]].forEach(([l, n, v], i) => {
  const y = 228 + i * 28;
  text(L, 24, y, l, 13, 'Regular', C.ink2); text(L, 250, y, n, 13, 'Regular', C.mute); text(L, 350, y, v, 13, 'Medium', i === 2 ? C.up : C.ink);
});
rect(L, 24, 314, 772, 1, C.line);
text(L, 24, 326, 'Total penjualan online', 14, 'SemiBold', C.ink); text(L, 350, 326, rp(3250000), 14, 'SemiBold', C.ink);
field(L, 24, 366, 772, 'Catatan (opsional)', 'Contoh: 2 pesanan lunas manual karena transfer salah nominal, sudah dikonfirmasi lewat WA', { ph: true });
btn(L, 24, 462, 180, 'Cetak rekap', 'out', 44);
btn(L, 220, 462, 576, 'Simpan settlement', 'gray', 44);
text(L, 220, 440, 'Putuskan 1 mutasi belum cocok dulu (kanan), baru settlement bisa disimpan', 11, 'Medium', C.dn);

const R = frame(root, 'Mutasi belum cocok', 968, 260, 440, 236, { fill: C.card, cornerRadius: 24 });
text(R, 24, 20, 'Mutasi belum cocok', 17, 'SemiBold', C.ink);
text(R, 24, 46, 'Uang masuk yang tidak ketemu pesanannya', 12, 'Regular', C.mute);
const m = frame(R, 'Mutasi / SARI DEWI', 24, 76, 392, 136, { fill: C.dnT, cornerRadius: 16 });
text(m, 16, 12, 'SARI DEWI  ·  BCA', 14, 'SemiBold', C.ink);
text(m, 16, 36, '27 Nov 15.12  ·  ' + rp(1000), 12, 'Regular', C.ink2);
text(m, 16, 58, 'Tidak ada pesanan dengan nominal ini', 12, 'Medium', C.dn);
mini(m, 16, 92, 'Cocokkan ke pesanan', 'pri', 160);
mini(m, 188, 92, 'Bukan penjualan', 'out', 132);

const H = frame(root, 'Riwayat settlement', 968, 512, 440, 274, { fill: C.card, cornerRadius: 24 });
text(H, 24, 20, 'Riwayat settlement', 17, 'SemiBold', C.ink);
[['26 Nov 2026', '11 pesanan  ·  Rp 2.640.000', 'selisih 0', 'Nadia', true], ['25 Nov 2026', '9 pesanan  ·  Rp 1.980.000', 'selisih 0', 'Nadia', true], ['24 Nov 2026', '12 pesanan  ·  Rp 3.010.000', 'belum disettle', '', false]].forEach(([t, s, sel, by, ok], i) => {
  const y = 60 + i * 66;
  const r = frame(H, 'Riwayat / ' + t, 24, y, 392, 58, { fill: C.soft, cornerRadius: 14 });
  text(r, 16, 9, t, 13, 'SemiBold', C.ink); text(r, 16, 32, s, 11, 'Regular', C.mute);
  text(r, 200, 20, ok ? sel + '  ·  ' + by : sel, 12, 'Medium', ok ? C.up : C.goldInk, { width: 176, align: 'right' });
});
