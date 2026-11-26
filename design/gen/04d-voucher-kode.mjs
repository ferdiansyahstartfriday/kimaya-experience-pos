// Layar 4d: Voucher tab Kode voucher (Admin, PRD M6): semua kode terbit (dijual / gratis), status, kirim WA manual, detail = Cek voucher.
import { C, cmds, frame, rect, text, icon, I, screen, badge, thead, stripe, pager, SH } from './lib.mjs';

const root = screen('04d Voucher - Kode voucher (Admin)', 4620, SH, 'Voucher');
cmds.push({ command: 'node.set', params: { ids: [root], props: { y: 3372 } } });
text(root, 128, 24, 'Voucher', 26, 'SemiBold', C.ink);
text(root, 128, 62, 'Semua kode yang sudah terbit, dari penjualan di kasir maupun gratis dari Admin', 13, 'Regular', C.mute);
const tabs = frame(root, 'Tab', 128, 96, 420, 44, { fill: C.card, cornerRadius: 22 });
['Template', 'Kode voucher', 'Cek voucher'].forEach((t, i) => {
  if (i === 1) rect(tabs, 142, 4, 136, 36, C.pri, 18);
  text(tabs, 4 + i * 138, 12, t, 14, i === 1 ? 'SemiBold' : 'Medium', i === 1 ? '#FFFFFF' : C.ink2, { width: 136, align: 'center' });
});
const ST = { Aktif: [C.up, C.upT], Terpakai: [C.pri, C.priTint], Kedaluwarsa: [C.mute, '#ECECEC'], Dibatalkan: [C.dn, C.dnT] };

const T = frame(root, 'Tabel kode', 128, 156, 1280, 630, { fill: C.card, cornerRadius: 24, clip: true });
// filter status: angka = jumlah kode
let fx = 24;
[['Semua', 482], ['Aktif', 348], ['Terpakai', 96], ['Kedaluwarsa', 29], ['Dibatalkan', 9]].forEach(([t, n], i) => {
  const w = t.length * 8 + String(n).length * 8 + 44;
  const f = frame(T, 'Status / ' + t, fx, 20, w, 36, i ? { fill: C.soft, cornerRadius: 18 } : { fill: C.pri, cornerRadius: 18 });
  text(f, 0, 8, `${t}  ${n}`, 13, i ? 'Medium' : 'SemiBold', i ? C.ink2 : '#FFFFFF', { width: w, align: 'center' });
  fx += w + 8;
});
const s = frame(T, 'Cari', 724, 18, 300, 40, { fill: C.soft, cornerRadius: 20 }); icon(s, 12, 8, I.search, C.mute); text(s, 44, 10, 'Cari kode, pembeli, atau no HP', 13, 'Regular', C.mute);
const f2 = frame(T, 'Filter asal', 1036, 18, 220, 40, { fill: C.soft, cornerRadius: 20 }); text(f2, 16, 10, 'Semua asal & cabang', 13, 'Medium', C.ink2); icon(f2, 184, 8, I.chevron, C.mute);

thead(T, 76, 1280, [['No', 24], ['Kode', 64], ['Voucher', 220], ['Asal', 400], ['Pembeli / penerima', 600], ['Terbit', 790], ['Berlaku s/d', 900], ['Status', 1010], ['Aksi', 1124]]);
[
  ['KEV-2M8D-4XRT', 'Free Balinese 60', 'Dijual', 'KE-SBY-261124-0012', 'Ayu Pratiwi', '0812 7788 1020', '24 Nov 2026', '23 Jan 2027', 'Aktif'],
  ['KEV-7H2K-9PQM', 'Gift Voucher 200K', 'Dijual', 'KE-SBY-261120-0007', 'Dewi Lestari', '0813 2233 4455', '20 Nov 2026', '18 Feb 2027', 'Aktif'],
  ['KEV-8WQA-5NLC', 'Kompensasi 100K', 'Gratis', 'oleh Admin Nadia', 'Hendra Wijaya', '0857 1100 2299', '18 Nov 2026', '18 Des 2026', 'Aktif'],
  ['KEV-3MZP-8QTA', 'Gift Voucher 500K', 'Dijual', 'KE-MLG-261028-0019', 'Sari Dewi', '0811 3300 7782', '28 Okt 2026', '26 Apr 2027', 'Terpakai'],
  ['KEV-9QPL-1BWA', 'Disc 20% Body Care', 'Dijual', 'KE-SBY-260915-0003', 'Maya Anggraini', '0878 5566 1234', '15 Sep 2026', '31 Okt 2026', 'Kedaluwarsa'],
  ['KEV-5TNC-8HJE', 'Kompensasi 100K', 'Gratis', 'oleh Admin Nadia', 'Rudi Hartono', '0821 4455 6677', '02 Sep 2026', '02 Okt 2026', 'Dibatalkan'],
].forEach(([k, v, asal, ref, nama, hp, tb, exp, st], i) => {
  const y = 120 + i * 68;
  stripe(T, y, 1280, 68, i);
  text(T, 24, y + 24, String(i + 1), 13, 'Medium', C.mute);
  text(T, 64, y + 24, k, 13, 'SemiBold', C.ink);
  text(T, 220, y + 24, v, 13, 'Medium', C.ink2);
  badge(T, 400, y + 12, asal === 'Dijual' ? 60 : 64, asal, asal === 'Dijual' ? C.pri : C.vio, asal === 'Dijual' ? C.priTint : C.vioT, 22);
  text(T, 400, y + 38, ref, 11, 'Regular', asal === 'Dijual' ? C.pri : C.mute);
  text(T, 600, y + 14, nama, 13, 'SemiBold', C.ink);
  text(T, 600, y + 35, hp, 11, 'Regular', C.mute);
  text(T, 790, y + 24, tb, 13, 'Regular', C.ink2);
  text(T, 900, y + 24, exp, 13, 'Regular', st === 'Kedaluwarsa' ? C.dn : C.ink2);
  badge(T, 1010, y + 22, st.length * 7 + 26, st, ...ST[st]);
  // aksi: detail (buka Cek voucher) + kirim kode lewat wa.me, hanya untuk kode aktif
  const d = frame(T, 'Aksi / Detail', 1124, y + 20, 60, 28, { fill: C.card, cornerRadius: 14, stroke: '#DDDDDD', strokeWeight: 1, strokeAlign: 'inside' });
  text(d, 0, 5, 'Detail', 12, 'SemiBold', C.ink2, { width: 60, align: 'center' });
  if (st === 'Aktif') { const w = frame(T, 'Aksi / Kirim WA', 1190, y + 20, 78, 28, { fill: C.upT, cornerRadius: 14 }); text(w, 0, 5, 'Kirim WA', 12, 'SemiBold', C.up, { width: 78, align: 'center' }); }
});
pager(T, 24, 556, 1232, 'Menampilkan 1-6 dari 482 kode', 81);
rect(T, 24, 538, 1232, 1, C.line);
