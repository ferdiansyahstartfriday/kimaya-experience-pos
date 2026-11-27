// Layar 10j: Toko Online tab Pengaturan toko. Etalase, rekening + koneksi Moota (mutasi bank), aturan pesanan.
import { C, frame, text, field, toggle, btn, note } from './lib.mjs';
import { toko, head } from './toko-base.mjs';

const root = toko('10j Toko Online - Pengaturan toko (Admin)', 10116);
head(root, 'Pengaturan toko', 'Etalase, rekening tujuan transfer, koneksi Moota, dan aturan pesanan');

const A = frame(root, 'Etalase', 128, 156, 412, 630, { fill: C.card, cornerRadius: 24 });
text(A, 24, 22, 'Etalase', 17, 'SemiBold', C.ink);
toggle(A, 24, 62, true);
text(A, 76, 60, 'Toko buka', 14, 'SemiBold', C.ink);
text(A, 76, 82, 'Saat tutup, etalase tampil tapi pesanan baru ditolak', 12, 'Regular', C.mute, { width: 312 });
field(A, 24, 128, 364, 'Nama toko', 'Kimaya Experience');
field(A, 24, 208, 364, 'Nomor WhatsApp CS', '0812 3456 7890', { hint: 'Tujuan tombol "Hubungi CS" di etalase' });
field(A, 24, 304, 364, 'Alamat etalase', 'order.kimayaexperience.com', { off: true });
note(A, 24, 396, 364, 80, 'Pesan WhatsApp toko (kode voucher, Member ID, checkout belum selesai) diatur di Pengaturan > Template WhatsApp.', C.pri, C.priTint);

const B = frame(root, 'Pembayaran transfer', 556, 156, 420, 630, { fill: C.card, cornerRadius: 24 });
text(B, 24, 22, 'Pembayaran transfer', 17, 'SemiBold', C.ink);
text(B, 24, 48, 'Pesanan yang cocok dengan mutasi jadi lunas otomatis', 12, 'Regular', C.mute, { width: 372 });
const st = frame(B, 'Status Moota', 24, 80, 372, 68, { fill: C.upT, cornerRadius: 14 });
text(st, 16, 12, 'Moota terhubung', 14, 'SemiBold', C.up);
text(st, 16, 36, 'Mutasi terakhir 27 Nov 14.21  ·  sinkron tiap 15 menit', 12, 'Regular', C.ink2);
field(B, 24, 164, 372, 'Bank', 'BCA', { select: true });
field(B, 24, 244, 372, 'Nomor rekening', '123 456 7890');
field(B, 24, 324, 372, 'Atas nama', 'PT Kimaya Experience');
field(B, 24, 404, 372, 'Token API Moota', '••••••••••••••••  9f2c', { hint: 'Dari menu Apps & API di dashboard Moota' });
btn(B, 24, 506, 176, 'Uji koneksi', 'out', 44);
btn(B, 212, 506, 184, 'Kirim mutasi uji', 'gray', 44);
text(B, 24, 566, 'Webhook: order.kimayaexperience.com/moota/webhook', 11, 'Regular', C.mute);

const D = frame(root, 'Aturan pesanan', 992, 156, 416, 630, { fill: C.card, cornerRadius: 24 });
text(D, 24, 22, 'Aturan pesanan', 17, 'SemiBold', C.ink);
field(D, 24, 60, 368, 'Batas waktu bayar', '120', { suffix: 'menit' });
field(D, 24, 140, 368, 'Kode unik', '1 - 999', { hint: 'Ditambahkan ke total supaya transfer bisa dicocokkan' });
field(D, 24, 236, 368, 'Batas pesanan per nomor HP', '3 pesanan / 60 menit', { hint: 'Mencegah pesanan iseng beruntun' });
note(D, 24, 334, 368, 98, 'Transfer yang masuk setelah pesanan kedaluwarsa tidak otomatis lunas, tapi masuk Perlu dicek. Lunas manual hanya oleh Admin, wajib referensi mutasi, dan tercatat di audit log.', C.goldInk, C.goldT);
btn(D, 24, 558, 368, 'Simpan pengaturan', 'pri');
