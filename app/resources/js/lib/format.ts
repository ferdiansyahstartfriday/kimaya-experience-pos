// Waktu di DB disimpan UTC ("2026-11-25 02:01:00"); UI menampilkan WIB. ponytail: semua cabang pakai WIB, belum per zona (WITA/WIT).
export const tgl = (utc: string | null) =>
    utc
        ? new Date(utc.replace(' ', 'T') + 'Z').toLocaleString('id-ID', { timeZone: 'Asia/Jakarta', day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }).replace(', ', ' ')
        : 'Belum pernah';

// Sandi awal mudah diketik ulang: tanpa 0/O/1/I/L.
export const sandiAcak = () => {
    const abc = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
    const r = crypto.getRandomValues(new Uint8Array(6));
    return 'Kimaya-' + [...r].map((b) => abc[b % abc.length]).join('');
};

// "20 Nov 2026" (WIB) dari waktu UTC DB
export const tglSaja = (utc: string) => new Date(utc.replace(' ', 'T') + 'Z').toLocaleDateString('id-ID', { timeZone: 'Asia/Jakarta', day: 'numeric', month: 'short', year: 'numeric' });
export const num = (n: number) => n.toLocaleString('id-ID');
export const rp = (n: number) => 'Rp ' + num(n);
// "24 Nov 14.32" (WIB), untuk daftar pergerakan
export const tglPendek = (utc: string) =>
    new Date(utc.replace(' ', 'T') + 'Z').toLocaleString('id-ID', { timeZone: 'Asia/Jakarta', day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }).replace(', ', ' ');
