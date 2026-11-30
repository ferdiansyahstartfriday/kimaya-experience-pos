import { router } from '@inertiajs/react';
import { useEffect, useRef, useState } from 'react';
import { Icon } from './ui';

// Pindah ke ?param=... dengan membawa filter lain yang sedang aktif, halaman kembali ke 1.
export const visit = (patch: Record<string, string | null>) => {
    const next: Record<string, string> = { ...Object.fromEntries(new URLSearchParams(window.location.search)) };
    delete next.page;
    delete next.vpage;
    delete next.mpage;
    delete next.rpage;
    for (const k of ['p0', 'p1', 'p2', 'p3', 'dpage']) delete next[k];   // halaman tiap tabel laporan
    for (const [k, v] of Object.entries(patch)) v ? (next[k] = v) : delete next[k];
    router.get(window.location.pathname, next, { preserveState: true, replace: true });
};

// Tab filter dengan hitungan, mis. Semua 23 / CS 18. key null = tanpa filter.
export function Tabs({ param, value, items }: { param: string; value: string | null; items: { key: string | null; label: string; n: number }[] }) {
    return (
        <div className="flex rounded-2xl bg-[#F4F4F4] p-1 max-w-full overflow-x-auto *:shrink-0 *:whitespace-nowrap">
            {items.map((i) => (
                <button key={i.label} onClick={() => visit({ [param]: i.key })} className={`rounded-xl px-5 py-2 text-[13px] ${value === i.key ? 'bg-white font-semibold text-pri shadow-sm' : 'text-[#5F5F5F]'}`}>{i.label} {i.n}</button>
            ))}
        </div>
    );
}

// Kotak cari: mengirim ?q= otomatis 300 ms setelah berhenti mengetik.
export function Cari({ initial, placeholder, className = 'w-[260px]' }: { initial: string; placeholder: string; className?: string }) {
    const [q, setQ] = useState(initial);
    const first = useRef(true);
    useEffect(() => {
        if (first.current) { first.current = false; return; }
        const t = setTimeout(() => visit({ q: q || null }), 300);
        return () => clearTimeout(t);
    }, [q]);

    return (
        <div className={`relative ${className}`}>
            <span className="absolute left-3 top-2.5 text-[#8C8C8C]"><Icon name="search" /></span>
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={placeholder} className="h-10 w-full rounded-full bg-[#F4F4F4] pl-11 pr-4 text-[13px] outline-none focus:ring-2 focus:ring-pri/30" />
        </div>
    );
}
