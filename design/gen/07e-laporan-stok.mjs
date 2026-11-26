// Layar 7e: Analitik - Log pergerakan stok (PRD M9/M11 Inventori): restock, terjual, bahan terpakai, void, koreksi, opname.
import { C, cmds, frame, text, icon, I, screen, badge, thead, stripe, pager, kpi, lapHead, SH } from './lib.mjs';

const root = screen('07e Analitik - Log pergerakan stok (Admin)', 9240, SH, 'Analitik');
cmds.push({ command: 'node.set', params: { ids: [root], props: { y: 4496 } } });
lapHead(root, 'Log pergerakan stok', 'Inventori  ·  semua mutasi stok, termasuk bahan treatment yang terpotong otomatis', 'Surabaya', '18 - 24 Nov 2026');
[['Restock', '+42 item', '6 kali restock', I.produk, C.sage], ['Terjual', '-96 item', 'produk jual di kasir', I.kasir, C.pri], ['Bahan terpakai', '-318 item', 'dari 211 treatment', I.leaf, C.vio], ['Koreksi & opname', '4 kali', 'selisih -150 gr', I.tag, C.gold]].forEach(([t, v, sub, ic, col], i) => kpi(root, 128 + i * 325, 120, 305, t, v, sub, ic, col));

const T = frame(root, 'Tabel pergerakan', 128, 224, 1280, 562, { fill: C.card, cornerRadius: 24, clip: true });
const JN = { Restock: [C.up, C.upT], Terjual: [C.pri, C.priTint], Terpakai: [C.vio, C.vioT], Void: [C.dn, C.dnT], Koreksi: [C.goldInk, C.goldT], Opname: [C.ink2, '#ECECEC'] };
let fx = 24;
['Semua', ...Object.keys(JN)].forEach((t, i) => {
  const w = t.length * 8 + 36;
  const f = frame(T, 'Jenis / ' + t, fx, 18, w, 36, i ? { fill: C.soft, cornerRadius: 18 } : { fill: C.pri, cornerRadius: 18 });
  text(f, 0, 8, t, 13, i ? 'Medium' : 'SemiBold', i ? C.ink2 : '#FFFFFF', { width: w, align: 'center' });
  fx += w + 8;
});
const s = frame(T, 'Cari', 996, 16, 260, 40, { fill: C.soft, cornerRadius: 20 }); icon(s, 12, 8, I.search, C.mute); text(s, 44, 10, 'Cari produk atau SKU', 13, 'Regular', C.mute);

thead(T, 72, 1280, [['No', 24], ['Waktu', 64], ['Produk', 220], ['Jenis', 500], ['Jumlah', 620], ['Stok setelah', 740], ['Referensi', 870], ['Oleh', 1090]]);
[
  ['24 Nov 14.32', 'Aromatherapy Oil Lavender 30 ml', 'KE-AO-LAV30', 'Terjual', '-2 botol', '0 botol', 'KE-SBY-261124-0042', 'Nadia'],
  ['24 Nov 14.32', 'Scrub Gayo Coffee', 'KE-BH-GAYO', 'Terpakai', '-50 gr', '4.250 gr', 'KE-SBY-261124-0042', 'Nadia'],
  ['24 Nov 11.05', 'Massage Oil Frangipani 1 L', 'KE-MO-FRAIL', 'Terpakai', '-30 ml', '-200 ml', 'KE-SBY-261124-0039', 'Nadia'],
  ['24 Nov 09.20', 'Handuk Sekali Pakai', 'KE-HS-001', 'Restock', '+100 pcs', '240 pcs', 'RS-SBY-261124-01', 'Nadia'],
  ['23 Nov 20.45', 'Coffee Body Scrub 200 gr', 'KE-BS-COF200', 'Void', '+1 pot', '3 pot', 'KE-SBY-261123-0031', 'Siska'],
  ['23 Nov 18.10', 'Scrub Gayo Coffee', 'KE-BH-GAYO', 'Opname', '-150 gr', '4.300 gr', 'Opname mingguan', 'Siska'],
].forEach(([w, p, sku, j, q, after, ref, by], i) => {
  const y = 116 + i * 60;
  stripe(T, y, 1280, 60, i);
  text(T, 24, y + 20, String(i + 1), 13, 'Medium', C.mute);
  text(T, 64, y + 20, w, 13, 'Regular', C.ink2);
  text(T, 220, y + 10, p, 13, 'SemiBold', C.ink);
  text(T, 220, y + 32, sku, 11, 'Regular', C.mute);
  badge(T, 500, y + 18, j.length * 8 + 26, j, ...JN[j]);
  text(T, 620, y + 20, q, 13, 'SemiBold', q.startsWith('+') ? C.up : C.dn);
  text(T, 740, y + 20, after, 13, after.startsWith('-') ? 'SemiBold' : 'Regular', after.startsWith('-') ? C.dn : C.ink2);
  text(T, 870, y + 20, ref, 12, 'Regular', ref.startsWith('KE-SBY') ? C.pri : C.ink2, { width: 210 });
  text(T, 1090, y + 20, by, 13, 'Regular', C.ink2);
});
pager(T, 24, 506, 1232, 'Menampilkan 1-6 dari 468 mutasi', 78);
