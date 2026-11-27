// Layar 7h: hasil cetak settlement (struk 80mm lewat browser), mengikuti struk settlement Kimaya Reserve.
// Dua contoh: cabang biasa (ada Pajak & SC, EDC, Voucher/Poin sebagai info) dan cabang Online (ada Kode unik, penyimpan Admin).
import { C, cmds, frame, rect, text, rp, img, SH } from './lib.mjs';
const LOGO = 'C:/Users/Lenovo/Downloads/Start Friday Asia/KimayaExperiencePOS/design/assets/kimaya-logo.png'; // salinan app/public/images/kimaya-logo.png (FigCraft hanya boleh membaca folder design)

const root = frame(undefined, '07h Cetak settlement (struk 80mm)', 9240, 0, 1440, SH, { fill: C.bg, clip: true });
cmds.push({ command: 'node.set', params: { ids: [root], props: { y: 7808 } } });
text(root, 48, 28, 'Cetak settlement', 26, 'SemiBold', C.ink);
text(root, 48, 66, 'Tombol Cetak di rincian settlement yang sudah disimpan. Struk 80mm lewat browser, isi dan urutannya sama dengan Kimaya Reserve.', 13, 'Regular', C.mute);

const W = 340, P = 20;
const min = (n) => (n < 0 ? '-' : '') + rp(Math.abs(n));

// satu struk. rows = [['sep'] | [label, nilai, tebal?]]
function struk(x, head, rows, ttd) {
  const R = frame(root, 'Struk / ' + head.cabang, x, 110, W, 760, { fill: '#FFFFFF', cornerRadius: 6, stroke: '#E2E2E2', strokeWeight: 1, strokeAlign: 'inside' });
  let y = 22;
  img(R, LOGO, (W - 126) / 2, y, 126, 84); y += 94; // logo resmi Kimaya (kimaya-logo.png), rasio 900 x 595
  [[head.cabang, 'Regular'], ['Settlement', 'SemiBold'], ['Tanggal transaksi ' + head.tgl, 'Regular'], ['Dicetak ' + head.cetak, 'Regular']].forEach(([t, st]) => {
    text(R, 0, y, t, 12, st, C.ink, { width: W, align: 'center' }); y += 19;
  });
  y += 6;
  rows.forEach((r) => {
    if (r[0] === 'sep') { rect(R, P, y + 5, W - 2 * P, 1, '#D6D6D6'); y += 12; return; }
    const st = r[2] ? 'SemiBold' : 'Regular';
    text(R, P, y, r[0], 12, st, C.ink);
    text(R, P, y, r[1], 12, st, C.ink, { width: W - 2 * P, align: 'right' });
    y += 22;
  });
  y += 22;
  rect(R, P, y, 130, 1.5, C.ink); rect(R, W - P - 130, y, 130, 1.5, C.ink);
  text(R, P, y + 6, ttd[0], 12, 'Regular', C.ink, { width: 130, align: 'center' });
  text(R, W - P - 130, y + 6, ttd[1], 12, 'Regular', C.ink, { width: 130, align: 'center' });
  cmds.push({ command: 'node.set', params: { ids: [R], props: { height: y + 40 } } });
}

// ---- cabang biasa: Surabaya, 24 Nov ----
const sub = 8515000, dis = 612500, pj = 1304000, tot = sub - dis + pj;
const tunai = 2875500, qris = 2310000, edc1 = 1934000, edc2 = 892000, tf = 0, vc = 1150000, poin = 45000;
const harap = tunai + qris + edc1 + edc2 + tf, aktual = harap - 10000;
if (tot - vc - poin !== harap) throw new Error('total cabang biasa tidak cocok');
struk(48, { cabang: 'Kimaya Experience Surabaya', tgl: '24 Nov 2026', cetak: '25 Nov 2026, 09.05' }, [
  ['sep'], ['Sub total', rp(sub)], ['Diskon', min(-dis)], ['Pajak & SC', rp(pj)], ['Total penjualan (42 trx)', rp(tot), 1],
  ['sep'], ['Tunai', rp(tunai)], ['QRIS', rp(qris)], ['EDC BCA', rp(edc1)], ['EDC Mandiri', rp(edc2)], ['Transfer', rp(tf)], ['Voucher Redemption', min(-vc)], ['Poin', min(-poin)],
  ['sep'], ['Total diharapkan', rp(harap)], ['Total aktual', rp(aktual)], ['Total perbedaan', min(aktual - harap), 1],
  ['sep'], ['CS', 'Nadia'], ['Disimpan', '24 Nov 2026 19:13'],
], ['CS', 'Supervisor']);

// ---- cabang Online: 26 Nov ----
const os = 2690000, od = 54000, ok = 4000, ot = os - od + ok;
struk(408, { cabang: 'Kimaya Experience Online', tgl: '26 Nov 2026', cetak: '27 Nov 2026, 16.26' }, [
  ['sep'], ['Sub total', rp(os)], ['Diskon', min(-od)], ['Kode unik', rp(ok)], ['Total penjualan (11 trx)', rp(ot), 1],
  ['sep'], ['Transfer (Moota)', rp(ot)],
  ['sep'], ['Total diharapkan', rp(ot)], ['Total aktual', rp(ot)], ['Total perbedaan', 'Pas', 1],
  ['sep'], ['Admin', 'Admin Kimaya'], ['Disimpan', '26 Nov 2026 22:05'],
], ['Admin', 'Supervisor']);

// ---- catatan isi struk ----
const N = frame(root, 'Aturan isi struk', 768, 110, 624, 660, { fill: C.card, cornerRadius: 24 });
text(N, 24, 22, 'Isi struk', 17, 'SemiBold', C.ink);
const isi = [
  ['Kepala', 'Logo Kimaya Experience (kimaya-logo.png), nama cabang, "Settlement", tanggal transaksi, waktu dicetak.'],
  ['Ringkasan penjualan', 'Sub total, Diskon, Pajak & SC (bila ada), Kode unik (khusus Online), Total penjualan beserta jumlah transaksi.'],
  ['Per metode', 'Semua metode uang yang berlaku di cabang tampil walau Rp 0. Voucher Redemption dan Poin tampil bertanda minus, hanya info.'],
  ['Pencocokan', 'Total diharapkan (jumlah sistem metode uang), Total aktual (yang diketik), Total perbedaan. Tulisan "Pas" bila selisih nol.'],
  ['Penyimpan', 'Baris "CS" untuk cabang biasa; baris "Admin" untuk cabang Online. Lalu waktu Disimpan.'],
  ['Tanda tangan', 'Dua garis: penyimpan (CS atau Admin) dan Supervisor.'],
];
isi.forEach(([h, d], i) => {
  const y = 62 + i * 78;
  text(N, 24, y, h, 13, 'SemiBold', C.pri);
  text(N, 24, y + 22, d, 12, 'Regular', C.ink2, { width: 576 });
});
text(N, 24, 62 + 6 * 78 + 4, 'Hanya settlement yang sudah disimpan yang bisa dicetak. Catatan selisih tidak ikut tercetak (sama dengan Reserve); lihat di rincian settlement di layar.', 12, 'Regular', C.mute, { width: 576 });
