import { Link, router, usePage } from '@inertiajs/react';
import { useState, type ReactNode } from 'react';
import { icons } from '@/lib/icons';
import type { SharedProps } from '@/types';

const ROLE_LABEL = { cs: 'CS', admin: 'Admin', owner: 'Owner' };

// Sidebar: ikon saja (80px), tombol > melebarkan jadi ikon + nama menu (240px); pilihan diingat di localStorage. Isi menu dari props `menu` (sudah difilter per role di server).
export default function AppLayout({ title, subtitle, action, back, children }: { title: string; subtitle?: ReactNode; action?: ReactNode; back?: { href: string; label: string }; children?: ReactNode }) {
    const { auth, menu } = usePage<SharedProps>().props;
    const user = auth.user!;
    const path = usePage().url.split('?')[0];
    const [buka, setBuka] = useState(() => typeof localStorage !== 'undefined' && localStorage.getItem('sidebar') === 'lebar');
    const ubah = () => { localStorage.setItem('sidebar', buka ? 'ikon' : 'lebar'); setBuka(!buka); };
    const initials = (user.name.match(/\p{L}+/gu) ?? []).map((w) => w[0]).slice(0, 2).join('').toUpperCase();

    return (
        <div className="min-h-screen bg-[#F7F7F7] text-[#2B2B2B]">
            <aside className={`fixed inset-y-0 left-0 z-30 flex flex-col bg-white py-5 transition-[width] duration-200 ${buka ? 'w-60 px-3' : 'w-20 items-center'}`}>
                <button onClick={ubah} aria-label={buka ? 'Ciutkan sidebar' : 'Lebarkan sidebar'} title={buka ? 'Ciutkan' : 'Lebarkan'} className="absolute -right-3 top-7 grid size-6 place-items-center rounded-full border border-[#E5E5E5] bg-white text-[#8C8C8C] shadow-sm hover:text-pri">
                    <svg viewBox="0 0 24 24" className={`size-4 fill-current transition-transform ${buka ? 'rotate-180' : ''}`}><path d="M8.6 5.6 10 4.2l7.8 7.8-7.8 7.8-1.4-1.4 6.4-6.4z" /></svg>
                </button>
                <Link href="/" title="Kimaya Experience" className={`flex items-center gap-3 ${buka ? 'px-1' : ''}`}>
                    <img src="/images/kimaya-mark.png" alt="Kimaya" className="size-12 shrink-0" />
                    {buka && <span className="text-[15px] font-semibold leading-tight">Kimaya<br />Experience</span>}
                </Link>
                <nav className="mt-4 flex min-h-0 flex-1 flex-col gap-0.5 overflow-y-auto [scrollbar-width:none]">
                    {menu.map((m) => {
                        const on = m.path === '/' ? path === '/' : path.startsWith(m.path);
                        return (
                            <Link key={m.key} href={m.path} title={buka ? undefined : m.label} className={`flex h-11 shrink-0 items-center rounded-2xl ${buka ? 'gap-3 px-3 text-[14px]' : 'w-11 justify-center'} ${on ? 'bg-pri-tint font-semibold text-pri' : 'text-[#8C8C8C] hover:bg-[#F7F7F7]'}`}>
                                <svg viewBox="0 0 24 24" className="size-6 shrink-0 fill-current"><path d={icons[m.key]} /></svg>
                                {buka && m.label}
                            </Link>
                        );
                    })}
                </nav>
                <button onClick={() => router.post('/keluar')} title="Keluar" className={`mt-2 flex shrink-0 items-center gap-3 text-[#8C8C8C] hover:text-pri ${buka ? 'px-1' : ''}`}>
                    <span className="grid size-11 shrink-0 place-items-center rounded-full bg-pri text-[15px] font-semibold text-white">{initials}</span>
                    {buka && <span className="min-w-0 text-left text-[13px] leading-tight"><span className="block truncate font-medium text-[#2B2B2B]">{user.name}</span>{ROLE_LABEL[user.role]} &middot; Keluar</span>}
                </button>
            </aside>
            <main className={`p-8 transition-[margin] duration-200 ${buka ? 'ml-60' : 'ml-20'}`}>
                {back && <Link href={back.href} className="mb-1 inline-block text-[13px] font-semibold text-pri">&lsaquo; {back.label}</Link>}
                <div className="flex items-start justify-between gap-4">
                    <div>
                        <h1 className="text-[26px] font-semibold">{title}</h1>
                        <div className="text-[13px] text-[#8C8C8C]">{subtitle ?? (user.branch ?? 'Semua cabang')}</div>
                    </div>
                    {action && <div className="flex items-center gap-3">{action}</div>}
                </div>
                <div className="mt-6">{children}</div>
            </main>
        </div>
    );
}
