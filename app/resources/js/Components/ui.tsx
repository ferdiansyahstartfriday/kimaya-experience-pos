import { router } from '@inertiajs/react';
import { useEffect, useState, type ReactNode } from 'react';
import { icons } from '@/lib/icons';

export const Icon = ({ name, className = 'size-5' }: { name: string; className?: string }) => (
    <svg viewBox="0 0 24 24" className={`${className} fill-current`}><path d={icons[name]} /></svg>
);

// Toggle sama dengan desain: biru bila aktif. Tanpa onChange = hanya tampilan.
export const Toggle = ({ on, onChange }: { on: boolean; onChange?: (v: boolean) => void }) => (
    <button type="button" disabled={!onChange} onClick={() => onChange?.(!on)} className={`relative h-[22px] w-10 shrink-0 rounded-full transition ${on ? 'bg-pri' : 'bg-[#DADADA]'} ${onChange ? '' : 'cursor-default'}`}>
        <span className={`absolute top-0.5 size-[18px] rounded-full bg-white transition-all ${on ? 'left-5' : 'left-0.5'}`} />
    </button>
);

const BADGE = { green: 'bg-[#E3F6EC] text-[#2EAE74]', grey: 'bg-[#ECECEC] text-[#5F5F5F]', gold: 'bg-[#FFF4D6] text-[#B7791F]', red: 'bg-[#FDE8E6] text-[#E5483B]', blue: 'bg-pri-tint text-pri', purple: 'bg-[#EFEAFB] text-[#7C5CDB]' };
export const Badge = ({ tone, children }: { tone: keyof typeof BADGE; children: ReactNode }) => (
    <span className={`inline-block whitespace-nowrap rounded-full px-3 py-1 text-[12px] font-semibold ${BADGE[tone]}`}>{children}</span>
);

export const Modal = ({ title, sub, onClose, children }: { title: string; sub?: string; onClose: () => void; children: ReactNode }) => (
    <div className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-[#1F1A1699] p-4" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
        <div className="w-full max-w-[640px] rounded-3xl bg-white p-5 sm:p-7">
            <div className="flex items-start justify-between">
                <div>
                    <h2 className="text-[20px] font-semibold">{title}</h2>
                    {sub && <p className="text-[13px] text-[#8C8C8C]">{sub}</p>}
                </div>
                <button onClick={onClose} className="grid size-9 place-items-center rounded-full bg-[#F4F4F4] text-[#5F5F5F]"><Icon name="close" className="size-4" /></button>
            </div>
            <div className="mt-4">{children}</div>
        </div>
    </div>
);

export const Field = ({ label, error, hint, children, className = '' }: { label: string; error?: string; hint?: string; children: ReactNode; className?: string }) => (
    <label className={`block ${className}`}>
        <span className="text-[13px] font-medium">{label}</span>
        <div className="mt-1">{children}</div>
        {hint && !error && <span className="text-[11px] text-[#8C8C8C]">{hint}</span>}
        {error && <span className="text-[12px] text-[#E5483B]">{error}</span>}
    </label>
);

// Jam 24 jam diketik "jj.mm" (titik muncul sendiri), bukan input time bawaan yang bisa tampil AM/PM. value/onChange "HH:mm", "" = kosong.
// Saat keluar kolom: "9" -> 09.00, "13.0" -> 13.00, "930" -> 09.30; jam tidak sah (mis. 25.00) ditandai merah lalu dikembalikan ke nilai sebelumnya.
const jamSah = (d: string) => d.length === 4 && Number(d.slice(0, 2)) < 24 && Number(d.slice(2)) < 60;
export function JamInput({ value, onChange, placeholder = 'jj.mm', className = '' }: { value: string; onChange: (v: string) => void; placeholder?: string; className?: string }) {
    const tampil = (v: string) => v.slice(0, 5).replace(':', '.');
    const [t, setT] = useState(tampil(value));
    useEffect(() => setT(tampil(value)), [value]);
    const d = t.replace(/\D/g, '');
    const salah = d.length === 4 && !jamSah(d);
    const ketik = (s: string) => {
        const x = s.replace(/\D/g, '').slice(0, 4);
        setT(x.length > 2 ? `${x.slice(0, 2)}.${x.slice(2)}` : x);
        if (!x) onChange('');
        else if (jamSah(x)) onChange(`${x.slice(0, 2)}:${x.slice(2)}`);
    };
    const keluar = () => {
        // 3 angka mengikuti tampilan: "13.0" -> 13.00, tapi "93.0" (jam tak sah) dibaca 09.30
        const x = d.length && d.length <= 2 ? d.padStart(2, '0') + '00' : d.length === 3 ? (Number(d.slice(0, 2)) < 24 ? d + '0' : '0' + d) : d;
        if (jamSah(x)) {
            onChange(`${x.slice(0, 2)}:${x.slice(2)}`);
            setT(`${x.slice(0, 2)}.${x.slice(2)}`);
        } else setT(tampil(value));
    };

    return <input inputMode="numeric" maxLength={5} placeholder={placeholder} value={t} onChange={(e) => ketik(e.target.value)} onBlur={keluar} aria-invalid={salah} className={`${className} ${salah ? '!border-[#E5483B]' : ''}`} />;
}

export const inputCls = 'h-11 w-full rounded-xl border border-[#E4E4E4] bg-white px-4 text-[14px] outline-none focus:border-pri focus:ring-2 focus:ring-pri/20';

export const Btn = ({ tone = 'pri', className = '', ...p }: React.ButtonHTMLAttributes<HTMLButtonElement> & { tone?: 'pri' | 'line' | 'danger' }) => (
    <button {...p} className={`h-11 rounded-full px-6 text-[14px] font-semibold disabled:opacity-60 ${tone === 'pri' ? 'bg-pri text-white' : tone === 'danger' ? 'bg-[#E5483B] text-white' : 'border border-[#DADADA] bg-white'} ${className}`} />
);

// Nomor halaman yang ditampilkan: 3 sekitar halaman aktif + pertama + terakhir, 0 = titik-titik. Contoh: 1 2 3 ... 7
const nomor = (page: number, last: number) => {
    const mulai = Math.max(1, Math.min(page - 1, last - 2));
    const tengah = Array.from({ length: Math.min(3, last) }, (_, i) => mulai + i);
    return [...(mulai > 1 ? (mulai > 2 ? [1, 0] : [1]) : []), ...tengah, ...(mulai + 2 < last ? (mulai + 3 < last ? [0, last] : [last]) : [])];
};

// Paginasi server: pindah halaman lewat ?page=, jumlah baris lewat ?per=10|50|all (tabel kedua di halaman yang sama: ?per_<param>).
// tetap = jumlah baris dikunci server (daftar ringkas), pilihan jumlah baris disembunyikan.
export const Pager = ({ total, page, per, noun, param = 'page', compact, tetap }: { total: number; page: number; per: number; noun: string; param?: string; compact?: boolean; tetap?: boolean }) => {
    const perKey = param === 'page' ? 'per' : `per_${param}`;
    const sekarang = new URLSearchParams(window.location.search);
    const pilih = sekarang.get(perKey) === 'all' ? 'all' : sekarang.get(perKey) === '50' ? '50' : '10';
    const last = Math.max(1, Math.ceil(total / per));
    // bawa filter yang sedang aktif (?role=..&q=..) saat pindah halaman
    const buka = (tambah: Record<string, string | number>) => router.get(window.location.pathname, { ...Object.fromEntries(sekarang), ...tambah }, { preserveScroll: true, preserveState: true });
    const go = (p: number) => buka({ [param]: p });
    const from = total ? (page - 1) * per + 1 : 0;
    const btn = 'grid size-9 place-items-center rounded-lg border border-[#E4E4E4] text-[14px] disabled:opacity-40';
    const ket = <span>{compact ? '' : 'Menampilkan '}{from}-{Math.min(page * per, total)} dari {total}{compact ? '' : ` ${noun}`}</span>;
    const jumlah = !tetap && (
        <label className="flex items-center gap-2">
            Tampilkan
            <select value={pilih} onChange={(e) => buka({ [perKey]: e.target.value, [param]: 1 })} className="rounded-lg border border-[#E4E4E4] bg-white px-2 py-1.5 text-[13px] text-[#2B2B2B]">
                <option value="10">10</option><option value="50">50</option><option value="all">Semua</option>
            </select>
        </label>
    );
    const catatan = !tetap && pilih === 'all' && total > per && <span>Menampilkan {per.toLocaleString('id-ID')} pertama, pakai pencarian atau filter untuk sisanya.</span>;
    const prev = <button className={btn} disabled={page <= 1} onClick={() => go(page - 1)}>&lsaquo;</button>;
    const next = <button className={btn} disabled={page >= last} onClick={() => go(page + 1)}>&rsaquo;</button>;

    // Kolom sempit (daftar di samping): dua baris rapi, "keterangan + jumlah" lalu panah dengan "hal / total" di tengah, tidak pernah melebar.
    if (compact) {
        return (
            <div className="mt-4 space-y-2 text-[13px] text-[#8C8C8C]">
                <div className="flex items-center justify-between gap-2">{ket}{jumlah}</div>
                {catatan && <p>{catatan}</p>}
                <div className="flex items-center justify-between">
                    {prev}
                    <span className="font-semibold text-[#2B2B2B]">{page} / {last}</span>
                    {next}
                </div>
            </div>
        );
    }
    return (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 text-[13px] text-[#8C8C8C]">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1">{ket}{jumlah}{catatan}</div>
            <div className="flex items-center gap-2">
                {prev}
                {nomor(page, last).map((n, i) => n === 0 ? <span key={i} className="px-1">&hellip;</span> : n === page ? <span key={i} className="grid size-9 place-items-center rounded-lg bg-pri font-semibold text-white">{n}</span> : <button key={i} className={`${btn} text-[#2B2B2B]`} onClick={() => go(n)}>{n}</button>)}
                {next}
            </div>
        </div>
    );
};

// Tabel gaya desain: header biru solid, kolom No, baris zebra, tanpa ikon.
// Kotak cari yang memfilter daftar di halaman (tidak memanggil server)
export const CariLokal = ({ value, onChange, placeholder = 'Cari layanan', className = '' }: { value: string; onChange: (v: string) => void; placeholder?: string; className?: string }) => (
    <label className={`flex h-11 items-center gap-2 rounded-xl border border-[#E4E4E4] bg-white px-3 focus-within:border-pri ${className}`}>
        <Icon name="search" className="size-4 shrink-0 text-[#8C8C8C]" />
        <input value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} className="w-full min-w-0 bg-transparent text-[14px] outline-none" />
    </label>
);
export const cocok = (teks: string, q: string) => teks.toLowerCase().includes(q.trim().toLowerCase());

export const Th = ({ children, className = '' }: { children?: ReactNode; className?: string }) => (
    <th className={`whitespace-nowrap bg-pri px-4 py-3 text-left text-[12px] font-semibold text-white first:rounded-tl-xl last:rounded-tr-xl ${className}`}>{children}</th>
);
export const zebra = (i: number) => (i % 2 ? 'bg-[#F8F8F8]' : 'bg-white');

// Input rupiah: tampil 1.000.000 (titik ribuan otomatis), isi yang dikirim tetap digit polos "1000000".
// prefix = tampilkan "Rp" di dalam kolom; matikan bila label sudah memuat (Rp) atau satuannya ditaruh di kanan.
export function InputRp({ value, onChange, prefix = true, className = inputCls, placeholder, disabled }: {
    value: string | number | null | undefined; onChange: (digit: string) => void; prefix?: boolean; className?: string; placeholder?: string; disabled?: boolean;
}) {
    const tampil = value === null || value === undefined || value === '' ? '' : Number(value).toLocaleString('id-ID');
    return (
        <div className="relative">
            {prefix && <span className="absolute left-4 top-3 text-[14px] text-[#5F5F5F]">Rp</span>}
            <input inputMode="numeric" placeholder={placeholder} disabled={disabled} className={`${className} ${prefix ? 'pl-11' : ''}`} value={tampil} onChange={(e) => onChange(e.target.value.replace(/\D/g, '').replace(/^0+(?=\d)/, ''))} />
        </div>
    );
}
