// Layar 7g: Analitik tab Settlement untuk cabang Online (Admin). Proses sama persis dengan 7b (dan Kimaya Reserve):
// total aktual diketik dari mutasi rekening, selisih wajib catatan; klik nama metode membuka semua transaksinya.
// Di sini baris Transfer (Moota) dalam keadaan terbuka: 14 transaksi tampil semua. Layar lebih tinggi dari 810 karena daftarnya.
import { C, cmds, frame, rect, text, icon, I, rp, screen, badge, thead, stripe, pill, SH, NAV_ADMIN } from './lib.mjs';

const H = 940;
const root = screen('07g Analitik - Settlement cabang Online (Admin)', 9240, H, 'Analitik', 'Admin', NAV_ADMIN);
cmds.push({ command: 'node.set', params: { ids: [root], props: { y: 6744 } } });
text(root, 128, 24, 'Analitik', 26, 'SemiBold', C.ink);
text(root, 128, 62, 'Kimaya Experience Online  ·  settlement per tanggal transaksi', 13, 'Regular', C.mute);
const tabs = frame(root, 'Tab', 128, 96, 284, 44, { fill: C.card, cornerRadius: 22 });
['Laporan', 'Settlement'].forEach((t, i) => {
  if (i) rect(tabs, 144, 4, 136, 36, C.pri, 18);
  text(tabs, 4 + i * 140, 12, t, 14, i ? 'SemiBold' : 'Medium', i ? '#FFFFFF' : C.ink2, { width: 136, align: 'center' });
});
pill(root, 1100, 96, 308, I.bag, 'Cabang: Online', 44);
const BH = H - 156 - 24; // tinggi panel

// ---------- daftar tanggal ----------
const L = frame(root, 'Tanggal', 128, 156, 300, BH, { fill: C.card, cornerRadius: 24 });
text(L, 20, 20, 'Belum di-settle', 16, 'SemiBold', C.ink);
badge(L, 248, 20, 32, '2', C.dn, C.dnT);
[['Jumat, 27 Nov 2026', '14 pesanan', 3250000, 1], ['Kamis, 26 Nov 2026', '11 pesanan', 2640000]].forEach(([d, f, tot, on], i) => {
  const r = frame(L, 'Tanggal / ' + d, 12, 60 + i * 80, 276, 72, { fill: on ? C.priTint : C.card, cornerRadius: 16, ...(on ? { stroke: C.pri, strokeWeight: 1.5, strokeAlign: 'inside' } : {}) });
  text(r, 14, 12, d, 14, 'SemiBold', C.ink);
  text(r, 14, 36, f, 12, 'Regular', C.mute);
  text(r, 120, 34, rp(tot), 13, 'SemiBold', on ? C.pri : C.ink, { width: 142, align: 'right' });
});
text(L, 20, 236, 'Sudah di-settle', 13, 'SemiBold', C.mute);
['25 Nov 2026', '24 Nov 2026', '23 Nov 2026', '22 Nov 2026'].forEach((d, i) => {
  const y = 266 + i * 52;
  icon(L, 20, y, 'M9 16.2 L4.8 12 L3.4 13.4 L9 19 L21 7 L19.6 5.6 Z', C.up);
  text(L, 52, y + 3, d, 13, 'Medium', C.ink2);
  text(L, 200, y + 3, 'Cetak', 13, 'Medium', C.pri, { width: 80, align: 'right' });
});

// ---------- rekap ----------
const R = frame(root, 'Rekap settlement', 448, 156, 960, BH, { fill: C.card, cornerRadius: 24, clip: true });
text(R, 24, 18, 'Jumat, 27 Nov 2026', 18, 'SemiBold', C.ink);
text(R, 24, 46, 'Isi total aktual dari mutasi rekening BCA (acuan Moota hari ini: ' + rp(3251000) + '). Klik nama metode untuk melihat rinciannya.', 12, 'Regular', C.mute);
badge(R, 836, 22, 100, 'Belum settle', C.goldInk, C.goldT, 26);
thead(R, 76, 960, [['No', 24], ['Metode', 64], ['Transaksi', 260], ['Total sistem', 360], ['Total aktual', 520], ['Perbedaan', 700], ['Catatan', 800]]);

const sys = 3250000, act = 3251000, diff = act - sys;
stripe(R, 120, 960, 52, 0);
text(R, 24, 136, '1', 13, 'Medium', C.mute);
icon(R, 60, 134, I.chevron, C.mute);
text(R, 88, 136, 'Transfer (Moota)', 14, 'SemiBold', C.ink);
text(R, 260, 136, '14', 13, 'Regular', C.ink2);
text(R, 360, 136, rp(sys), 13, 'Medium', C.ink);
const inp = frame(R, 'Aktual / Transfer (Moota)', 520, 128, 160, 36, { fill: C.card, cornerRadius: 12, stroke: C.dn, strokeWeight: 1.5, strokeAlign: 'inside' });
text(inp, 12, 8, rp(act), 13, 'SemiBold', C.ink);
text(R, 700, 136, '+' + rp(diff), 13, 'SemiBold', C.dn);
const nt = frame(R, 'Catatan', 800, 128, 136, 36, { fill: C.dnT, cornerRadius: 12 });
text(nt, 10, 3, 'Ada mutasi Rp 1.000 tanpa pesanan', 10, 'Medium', C.dn, { width: 118 });

// rincian: semua transaksi metode ini (jam, no. faktur, referensi mutasi, jumlah), sama seperti Reserve
const base = [200000, 100000, 360000, 450000, 200000, 225000, 150000, 400000, 200000, 100000, 213000, 300000, 200000, 150000];
const kode = [123, 87, 211, 64, 190, 45, 310, 12, 150, 98, 221, 77, 160, 252];
const jam = ['08.12', '09.03', '09.47', '10.20', '10.58', '11.31', '12.05', '12.40', '13.15', '13.52', '14.26', '15.03', '16.18', '17.40'];
const ref = (i) => (i === 4 || i === 10 ? 'Lunas manual, mutasi MT-88' + (200 + i) : 'MT-88' + (200 + i));
const jml = base.map((b, i) => b + kode[i]);
if (jml.reduce((a, b) => a + b, 0) !== sys) throw new Error('jumlah transaksi tidak sama dengan total sistem');

rect(R, 0, 172, 960, 28, '#EEF3FF');
text(R, 56, 178, 'Jam', 12, 'SemiBold', C.ink2);
text(R, 160, 178, 'No. faktur', 12, 'SemiBold', C.ink2);
text(R, 360, 178, 'Referensi', 12, 'SemiBold', C.ink2);
text(R, 700, 178, 'Jumlah', 12, 'SemiBold', C.ink2, { width: 220, align: 'right' });
jml.forEach((v, i) => {
  const y = 200 + i * 28;
  if (i % 2) rect(R, 0, y, 960, 28, '#FAFBFF');
  text(R, 56, y + 6, jam[i], 12, 'Regular', C.ink2);
  text(R, 160, y + 6, 'KE-ONL-261127-' + String(i + 1).padStart(4, '0'), 12, 'Regular', C.ink);
  text(R, 360, y + 6, ref(i), 12, 'Regular', C.mute);
  text(R, 700, y + 6, rp(v), 12, 'Medium', C.ink, { width: 220, align: 'right' });
});
text(R, 24, 200 + 14 * 28 + 14, 'Jumlah transaksi sudah termasuk kode unik. Hanya metode uang yang ada di cabang Online; Voucher dan Poin tidak dipakai sebagai pembayaran online.', 12, 'Regular', C.mute);

// ringkasan penjualan + pencocokan, sama dengan isi struk cetak (lihat 07h)
const Y = BH - 16 - 130;
const S = frame(R, 'Ringkasan penjualan', 24, Y, 560, 130, { fill: C.soft, cornerRadius: 18 });
text(S, 20, 12, 'Ringkasan penjualan', 13, 'SemiBold', C.ink);
[['Sub total', rp(3340000)], ['Diskon', '-' + rp(92000)], ['Kode unik', rp(2000)], ['Total penjualan (14 trx)', rp(3250000), 1]].forEach(([l, v, b], i) => {
  text(S, 20, 38 + i * 22, l, 12, b ? 'SemiBold' : 'Regular', b ? C.ink : C.ink2);
  text(S, 20, 38 + i * 22, v, 12, 'SemiBold', C.ink, { width: 520, align: 'right' });
});
const T = frame(R, 'Pencocokan', 604, Y, 332, 76, { fill: C.dnT, cornerRadius: 14 });
[['Total diharapkan', rp(3250000)], ['Total aktual', rp(3251000)], ['Total perbedaan', '+' + rp(1000), 1]].forEach(([l, v, b], i) => {
  text(T, 16, 8 + i * 22, l, 12, b ? 'SemiBold' : 'Regular', C.ink);
  text(T, 16, 8 + i * 22, v, 12, 'SemiBold', b ? C.dn : C.ink, { width: 300, align: 'right' });
});
const b = frame(R, 'Simpan settlement', 604, Y + 84, 332, 46, { fill: C.pri, cornerRadius: 16 });
text(b, 0, 12, 'Simpan settlement', 15, 'SemiBold', '#FFFFFF', { width: 332, align: 'center' });
