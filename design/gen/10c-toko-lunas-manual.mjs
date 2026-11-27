// Layar 10c: modal Tandai lunas manual di atas 10b. Hanya Admin, wajib mutasi + alasan, tercatat audit log.
import { C, frame, text, field, check, btn, note, overModal, SH } from './lib.mjs';
import { X } from './toko-base.mjs';

const M = overModal('10b-toko-pesanan-cek', X, 2248, '10c Toko Online - Lunas manual (Admin)', 'Modal lunas manual', 470, (SH - 508) / 2, 500, 508, 'Tandai lunas manual', 'Pesanan KO-261127-0031  ·  Ayu Pratiwi');
text(M, 28, 92, 'Mutasi yang dipilih', 12, 'Medium', C.ink2);
const mu = frame(M, 'Mutasi dipilih', 28, 114, 444, 72, { fill: C.soft, cornerRadius: 14 });
text(mu, 16, 12, 'AYU PRATIWI  ·  BCA', 14, 'SemiBold', C.ink);
text(mu, 16, 40, '27 Nov 2026 14.21  ·  Rp 199.123', 12, 'Regular', C.mute);
text(mu, 250, 24, 'kurang Rp 1.000', 13, 'SemiBold', C.dn, { width: 178, align: 'right' });
field(M, 28, 204, 444, 'Alasan (wajib)', 'Customer salah ketik nominal, selisih diterima', { focus: true });
check(M, 28, 290, true);
text(M, 58, 291, 'Buka WhatsApp untuk kirim kode setelah lunas', 13, 'Medium', C.ink2);
note(M, 28, 330, 444, 76, 'Kode voucher terbit dan penjualan tercatat di cabang Online dengan referensi mutasi ini. Tindakan tercatat di audit log atas nama Nadia (Admin).', C.pri, C.priTint);
btn(M, 28, 428, 140, 'Batal', 'gray');
btn(M, 184, 428, 288, 'Tandai lunas', 'pri');
