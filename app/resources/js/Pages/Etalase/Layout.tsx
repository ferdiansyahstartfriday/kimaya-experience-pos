import { Link } from '@inertiajs/react';
import type { ReactNode } from 'react';

// Rangka halaman publik pembeli: ringan, mobile-first, tanpa sidebar admin.
export default function EtalaseLayout({ children, back }: { children: ReactNode; back?: { href: string; label: string } }) {
    return (
        <div className="tema-kimaya min-h-screen bg-[#FBF7F1] text-[#2B2320]">
            <header className="border-b border-[#EDEDED] bg-white">
                <div className="mx-auto flex max-w-[960px] items-center justify-between px-4 py-3">
                    <Link href="/etalase"><img src="/images/kimaya-logo.png" alt="Kimaya Experience" className="h-10 w-auto" /></Link>
                    {back && <Link href={back.href} className="text-[13px] font-semibold text-pri">&larr; {back.label}</Link>}
                </div>
            </header>
            <main className="mx-auto max-w-[960px] px-4 py-6">{children}</main>
            <footer className="pb-8 text-center text-[12px] text-[#8C8C8C]">Kimaya Experience</footer>
        </div>
    );
}

// Cabang keranjang di browser: { [variant_id]: jumlah }
export const keranjang = {
    baca: (): Record<number, number> => { try { return JSON.parse(localStorage.getItem('keranjang') ?? '{}'); } catch { return {}; } },
    simpan: (k: Record<number, number>) => localStorage.setItem('keranjang', JSON.stringify(k)),
    query: (k: Record<number, number>) => Object.entries(k).filter(([, q]) => q > 0).map(([id, q]) => `${id}:${q}`).join(','),
};
