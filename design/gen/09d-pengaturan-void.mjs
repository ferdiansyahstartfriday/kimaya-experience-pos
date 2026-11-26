// Layar 9d: Pengaturan > Persetujuan void (Owner, PRD M8 + 6.4h): antrean pengajuan CS, detail + dampak, Tolak / Setujui.
import { C, cmds, frame, rect, text, screen, badge, thead, stripe, seg, btn, note, rp, SH, setMenu } from './lib.mjs';

const root = screen('09d Pengaturan - Persetujuan void (Owner)', 12320, SH, 'Pengaturan', 'Owner');
cmds.push({ command: 'node.set', params: { ids: [root], props: { y: 3372 } } });
setMenu(root, 'Persetujuan void');

const P = frame(root, 'Persetujuan void', 412, 96, 996, 690, { fill: C.card, cornerRadius: 24, clip: true });
text(P, 24, 24, 'Persetujuan void & refund', 18, 'SemiBold', C.ink);
text(P, 24, 52, 'Diajukan CS dari detail faktur. Admin atau Owner yang memutuskan, semua tercatat di audit log.', 12, 'Regular', C.mute);
seg(P, 640, 20, ['Menunggu 3', 'Disetujui', 'Ditolak'], 0, 108);

thead(P, 88, 996, [['No', 24], ['Faktur', 64], ['Cabang', 250], ['Customer', 360], ['Total', 500], ['Tipe', 620], ['Diajukan', 716], ['Status', 876]]);
const TP = { Void: [C.dn, C.dnT], Refund: [C.goldInk, C.goldT] };
[
  ['KE-SBY-261125-0009', '25 Nov 2026 13.40', 'Surabaya', 'Bagus Santoso', 404250, 'Void', 'Nadia (CS)', '25 Nov 14.02'],
  ['KE-MLG-261125-0004', '25 Nov 2026 11.15', 'Malang', 'Lina Marlina', 254100, 'Refund', 'Fajar (CS)', '25 Nov 12.30'],
  ['KE-DPS-261124-0021', '24 Nov 2026 19.05', 'Denpasar', 'Kadek Ayu', 115500, 'Void', 'Putu (CS)', '24 Nov 19.20'],
].forEach(([inv, tgl, cab, cust, tot, tipe, oleh, kapan], i) => {
  const y = 132 + i * 60, on = !i;
  stripe(P, y, 996, 60, i);
  if (on) { rect(P, 0, y, 996, 60, C.priTint); rect(P, 0, y, 4, 60, C.pri); }
  text(P, 24, y + 20, String(i + 1), 13, 'Medium', C.mute);
  text(P, 64, y + 10, inv, 13, 'SemiBold', C.pri);
  text(P, 64, y + 31, tgl, 11, 'Regular', C.mute);
  text(P, 250, y + 20, cab, 13, 'Regular', C.ink2);
  text(P, 360, y + 20, cust, 13, 'Medium', C.ink);
  text(P, 500, y + 20, rp(tot), 13, 'SemiBold', C.ink);
  badge(P, 620, y + 18, tipe === 'Void' ? 52 : 66, tipe, ...TP[tipe]);
  text(P, 716, y + 10, oleh, 13, 'Medium', C.ink2);
  text(P, 716, y + 31, kapan, 11, 'Regular', C.mute);
  badge(P, 876, y + 18, 84, 'Menunggu', C.goldInk, C.goldT);
});

// detail pengajuan terpilih: alasan + apa saja yang dibatalkan bila disetujui
const D = frame(P, 'Detail pengajuan', 24, 324, 948, 342, { fill: C.soft, cornerRadius: 18, stroke: C.line, strokeWeight: 1, strokeAlign: 'inside' });
text(D, 20, 18, 'KE-SBY-261125-0009', 16, 'SemiBold', C.ink);
badge(D, 196, 18, 52, 'Void', ...TP.Void);
text(D, 20, 46, 'Bagus Santoso  ·  Balinese Massage 90 menit  ·  dibayar Voucher Rp 200.000 + QRIS Rp 204.250', 12, 'Regular', C.mute);
text(D, 20, 80, 'Alasan dari CS', 12, 'Medium', C.ink2);
const al = frame(D, 'Alasan', 20, 102, 430, 66, { fill: C.card, cornerRadius: 12 });
text(al, 14, 10, 'Salah pilih customer. Transaksi ini seharusnya atas nama Bagus Prasetyo, akan diinput ulang.', 12, 'Regular', C.ink, { width: 402 });

text(D, 486, 80, 'Bila disetujui, sistem otomatis:', 12, 'Medium', C.ink2);
[
  'Faktur jadi Void, keluar dari laporan penjualan',
  'Kode KEV-7H2K-9PQM aktif lagi (berlaku s/d 18 Feb 2027)',
  'Bahan treatment dikembalikan ke stok (Balinese oil 30 ml)',
  'Komisi Laila Rp 35.000 dibatalkan',
  'QRIS Rp 204.250 keluar dari settlement 25 Nov',
].forEach((t, i) => {
  rect(D, 486, 108 + i * 26, 6, 6, C.pri, 3);
  text(D, 502, 101 + i * 26, t, 12, 'Regular', C.ink);
});
note(D, 20, 190, 430, 42, 'Void tidak bisa dibatalkan. Bila perlu, CS input ulang transaksinya.');

rect(D, 20, 250, 908, 1, C.line);
text(D, 20, 264, 'Catatan keputusan (wajib bila menolak)', 12, 'Medium', C.ink2);
const ip = frame(D, 'Isian catatan', 20, 286, 540, 40, { fill: C.card, cornerRadius: 10, stroke: '#DADADA', strokeWeight: 1, strokeAlign: 'inside' });
text(ip, 12, 10, 'Tulis catatan...', 13, 'Regular', C.mute);
btn(D, 584, 282, 160, 'Tolak', 'dan', 44);
btn(D, 756, 282, 172, 'Setujui void', 'pri', 44);
