// Layar 7f: Analitik - Saldo poin (PRD M11 Member & Poin + M14, Admin/Owner): saldo per member + riwayat ledger member terpilih.
import { C, cmds, frame, rect, text, icon, I, screen, badge, thead, stripe, pager, kpi, lapHead, SH } from './lib.mjs';

const root = screen('07f Analitik - Saldo poin (Admin)', 9240, SH, 'Analitik');
cmds.push({ command: 'node.set', params: { ids: [root], props: { y: 5620 } } });
lapHead(root, 'Saldo poin', 'Member & Poin  ·  saldo = jumlah semua mutasi di ledger, poin tidak kedaluwarsa', 'Semua cabang', '1 - 24 Nov 2026');
[['Total saldo poin', '486.250', 'senilai Rp 9.725.000', I.star, C.gold], ['Poin didapat', '+52.400', 'periode ini', I.plus, C.sage], ['Poin ditukar', '-18.750', 'senilai Rp 375.000', I.cash, C.pri], ['Member punya poin', '1.284', 'dari 1.502 member', I.customer, C.rose]].forEach(([t, v, sub, ic, col], i) => kpi(root, 128 + i * 325, 120, 305, t, v, sub, ic, col));

// ---------- kiri: saldo per member ----------
const L = frame(root, 'Saldo per member', 128, 224, 740, 562, { fill: C.card, cornerRadius: 24, clip: true });
text(L, 24, 22, 'Saldo per member', 17, 'SemiBold', C.ink);
const s = frame(L, 'Cari', 456, 16, 260, 40, { fill: C.soft, cornerRadius: 20 }); icon(s, 12, 8, I.search, C.mute); text(s, 44, 10, 'Cari nama atau Member ID', 13, 'Regular', C.mute);
thead(L, 72, 740, [['No', 24], ['Member', 64], ['Saldo', 330], ['Didapat', 450], ['Ditukar', 560], ['Nilai', 650]]);
[
  ['Maya Lestari', 'MC-SBY-00211', 2140, 860, 0],
  ['Sari Dewi', 'MC-MLG-00087', 1615, 410, 500],
  ['Clara Santoso', 'MC-SBY-00356', 1180, 352, 0],
  ['Andre Gunawan', 'MC-DPS-00142', 905, 288, 250],
  ['Rina Wijaya', 'MC-SBY-00418', 639, 399, 1000],
  ['Putri Ayu', 'MC-SBY-00502', 575, 575, 0],
].forEach(([n, id, saldo, dapat, tukar], i) => {
  const y = 116 + i * 60, on = n === 'Rina Wijaya';
  stripe(L, y, 740, 60, i);
  if (on) { rect(L, 0, y, 740, 60, C.priTint); rect(L, 0, y, 4, 60, C.pri); }
  text(L, 24, y + 20, String(i + 1), 13, 'Medium', C.mute);
  text(L, 64, y + 10, n, 14, 'SemiBold', C.ink);
  text(L, 64, y + 32, id, 11, 'Regular', C.mute);
  const f = v => v.toLocaleString('id-ID').replace(/,/g, '.');
  text(L, 330, y + 20, f(saldo), 14, 'SemiBold', C.ink);
  text(L, 450, y + 20, dapat ? '+' + f(dapat) : '0', 13, 'Regular', dapat ? C.up : C.mute);
  text(L, 560, y + 20, tukar ? '-' + f(tukar) : '0', 13, 'Regular', tukar ? C.dn : C.mute);
  text(L, 650, y + 20, 'Rp ' + f(Math.floor(saldo / 250) * 5000), 13, 'Regular', C.ink2);
});
pager(L, 24, 506, 692, 'Menampilkan 1-6 dari 1.284 member', 214);

// ---------- kanan: ledger member terpilih ----------
const R = frame(root, 'Riwayat poin', 888, 224, 520, 562, { fill: C.card, cornerRadius: 24, clip: true });
text(R, 24, 22, 'Riwayat poin', 17, 'SemiBold', C.ink);
text(R, 24, 48, 'Rina Wijaya  ·  MC-SBY-00418  ·  saldo 639 poin', 12, 'Regular', C.mute);
const JN = { Didapat: [C.up, C.upT], Ditukar: [C.pri, C.priTint], Penyesuaian: [C.goldInk, C.goldT], Migrasi: [C.ink2, '#ECECEC'] };
[
  ['24 Nov 2026', 'Didapat', 'KE-SBY-261124-0042', 399, 639],
  ['24 Nov 2026', 'Ditukar', 'KE-SBY-261124-0042', -1000, 240],
  ['10 Nov 2026', 'Didapat', 'KE-SBY-261110-0015', 425, 1240],
  ['28 Okt 2026', 'Didapat', 'KE-SBY-261028-0022', 298, 815],
  ['15 Okt 2026', 'Penyesuaian', 'Kompensasi keluhan  ·  Siska', 50, 517],
  ['01 Okt 2026', 'Migrasi', 'Saldo dari Zenwel', 467, 467],
].forEach(([d, j, ref, v, saldo], i) => {
  const y = 80 + i * 66;
  rect(R, 24, y, 472, 58, i % 2 ? C.card : C.soft, 12);
  text(R, 38, y + 9, d, 12, 'Medium', C.ink2);
  badge(R, 140, y + 8, j.length * 7 + 24, j, ...JN[j], 20);
  text(R, 38, y + 33, ref, 11, 'Regular', ref.startsWith('KE-') ? C.pri : C.mute);
  const f = x => Math.abs(x).toLocaleString('id-ID').replace(/,/g, '.');
  text(R, 336, y + 9, (v > 0 ? '+' : '-') + f(v), 14, 'SemiBold', v > 0 ? C.up : C.dn, { width: 146, align: 'right' });
  text(R, 336, y + 33, 'saldo ' + f(saldo), 11, 'Regular', C.mute, { width: 146, align: 'right' });
});
text(R, 24, 488, 'Tukar kelipatan 250 poin = Rp 5.000. Penyesuaian manual wajib alasan dan tercatat di audit log.', 11, 'Regular', C.mute, { width: 472 });
