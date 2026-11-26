// Layar 4c: Voucher tab Cek voucher (PRD M6, CS/Admin/Owner): ketik/scan kode -> detail, asal, pemakaian; Admin bisa batalkan kode aktif.
import { C, cmds, frame, rect, text, icon, I, rp, screen, badge, thead, stripe, pager, btn, SH } from './lib.mjs';

const root = screen('04c Voucher - Cek voucher (CS)', 4620, SH, 'Voucher', 'CS');
cmds.push({ command: 'node.set', params: { ids: [root], props: { y: 2248 } } });
text(root, 128, 24, 'Voucher', 26, 'SemiBold', C.ink);
text(root, 128, 62, 'Cek status kode tanpa membuka kasir', 13, 'Regular', C.mute);
const tabs = frame(root, 'Tab', 128, 96, 420, 44, { fill: C.card, cornerRadius: 22 });
['Template', 'Kode voucher', 'Cek voucher'].forEach((t, i) => {
  if (i === 2) rect(tabs, 280, 4, 136, 36, C.pri, 18);
  text(tabs, 4 + i * 138, 12, t, 14, i === 2 ? 'SemiBold' : 'Medium', i === 2 ? '#FFFFFF' : C.ink2, { width: 136, align: 'center' });
});
const ST = { Aktif: [C.up, C.upT], Terpakai: [C.pri, C.priTint], Kedaluwarsa: [C.mute, '#ECECEC'], Dibatalkan: [C.dn, C.dnT] };

// ---------- kiri: input kode ----------
const L = frame(root, 'Cek kode', 128, 156, 420, 630, { fill: C.card, cornerRadius: 24 });
text(L, 24, 22, 'Kode voucher', 17, 'SemiBold', C.ink);
text(L, 24, 48, 'Ketik kode atau scan QR (scanner USB / kamera)', 12, 'Regular', C.mute);
const inp = frame(L, 'Input kode', 24, 80, 372, 52, { fill: C.card, cornerRadius: 14, stroke: C.pri, strokeWeight: 1.5, strokeAlign: 'inside' });
text(inp, 16, 14, 'KEV-7H2K-9PQM', 17, 'SemiBold', C.ink);
const sc = frame(inp, 'Scan', 316, 8, 44, 36, { fill: C.priTint, cornerRadius: 10 });
icon(sc, 10, 6, 'M3 3 H9 V5 H5 V9 H3 Z M15 3 H21 V9 H19 V5 H15 Z M3 15 H5 V19 H9 V21 H3 Z M19 15 H21 V21 H15 V19 H19 Z M3 11 H21 V13 H3 Z', C.pri);
btn(L, 24, 144, 372, 'Cek voucher', 'pri', 48);
text(L, 24, 220, 'Baru dicek', 13, 'SemiBold', C.mute);
[['KEV-7H2K-9PQM', 'Gift Voucher 500K', 'Terpakai'], ['KEV-2M8D-4XRT', 'Free Balinese 60', 'Aktif'], ['KEV-9QPL-1BWA', 'Disc 20% Body Care', 'Kedaluwarsa'], ['KEV-5TNC-8HJE', 'Kompensasi 100K', 'Dibatalkan']].forEach(([k, n, s], i) => {
  const y = 246 + i * 60, on = !i;
  const r = frame(L, 'Riwayat cek / ' + k, 12, y, 396, 52, on ? { fill: C.priTint, cornerRadius: 14 } : {});
  text(r, 12, 8, k, 13, 'SemiBold', C.ink);
  text(r, 12, 28, n, 11, 'Regular', C.mute);
  badge(r, 288, 14, 96, s, ...ST[s]);
});

// ---------- kanan: hasil ----------
const R = frame(root, 'Hasil cek', 568, 156, 840, 630, { fill: C.card, cornerRadius: 24, clip: true });
text(R, 24, 22, 'KEV-7H2K-9PQM', 22, 'SemiBold', C.ink);
badge(R, 226, 26, 88, 'Terpakai', ...ST.Terpakai);
text(R, 24, 56, 'Gift Voucher 500K  ·  sekali pakai, sisa nilai hangus', 13, 'Regular', C.mute);
// QR (isi = kode): pola acak tetap + 3 penanda sudut
const Q = frame(R, 'QR', 720, 20, 96, 96, { fill: '#FFFFFF', cornerRadius: 8, stroke: C.line, strokeWeight: 1, strokeAlign: 'inside' });
let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) % 3 === 0;
for (let r = 0; r < 21; r++) for (let c = 0; c < 21; c++) {
  const fin = (r < 7 && c < 7) || (r < 7 && c > 13) || (r > 13 && c < 7);
  if (fin) continue;
  if (rnd()) rect(Q, 6 + c * 4, 6 + r * 4, 4, 4, C.ink);
}
[[6, 6], [62, 6], [6, 62]].forEach(([fx, fy]) => { rect(Q, fx, fy, 28, 28, C.ink, 3); rect(Q, fx + 4, fy + 4, 20, 20, '#FFFFFF', 2); rect(Q, fx + 8, fy + 8, 12, 12, C.ink, 2); });

[['Tipe & nilai', 'Nominal  ·  Rp 500.000'], ['Treatment berlaku', 'Semua layanan'], ['Cabang berlaku', 'Semua cabang'], ['Asal', 'Dijual  ·  KE-SBY-261002-0031'], ['Diterbitkan', '02 Okt 2026  ·  oleh Nadia'], ['Berlaku sampai', '31 Mar 2027'], ['Pembeli', 'Sari Dewi  ·  0811 3300 7782'], ['Minimal transaksi', '-']].forEach(([l, v], i) => {
  const cx = 24 + (i % 2) * 400, cy = 136 + Math.floor(i / 2) * 52;
  text(R, cx, cy, l, 12, 'Regular', C.mute);
  text(R, cx, cy + 18, v, 14, 'SemiBold', C.ink);
});

text(R, 24, 352, 'Pemakaian', 15, 'SemiBold', C.ink);
thead(R, 380, 840, [['No', 24], ['Tanggal', 64], ['Cabang', 236], ['Invoice', 380], ['Customer', 560], ['Potongan', 700]]);
stripe(R, 424, 840, 56, 0);
text(R, 24, 442, '1', 13, 'Medium', C.mute);
text(R, 64, 442, '12 Nov 2026 15.20', 13, 'Regular', C.ink2);
text(R, 236, 442, 'Malang', 13, 'Regular', C.ink2);
text(R, 380, 442, 'KE-MLG-261112-0004', 13, 'SemiBold', C.pri);
text(R, 560, 442, 'Sari Dewi', 13, 'Regular', C.ink2);
text(R, 700, 442, rp(500000), 13, 'SemiBold', C.ink);
pager(R, 24, 496, 792, 'Menampilkan 1-1 dari 1 pemakaian', 1);
rect(R, 24, 548, 792, 1, C.line);
text(R, 24, 570, 'Kode yang sudah dipakai tidak bisa dibatalkan. Bila faktur pemakaian di-void, kode kembali aktif.', 12, 'Regular', C.mute, { width: 560 });
const cb = frame(R, 'Batalkan kode', 616, 562, 200, 44, { fill: '#F4F4F4', cornerRadius: 14 });
text(cb, 0, 12, 'Batalkan kode', 14, 'SemiBold', '#BDBDBD', { width: 200, align: 'center' });
