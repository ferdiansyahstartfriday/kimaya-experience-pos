import { Link, router, usePage } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { icons } from '@/lib/icons';
import type { SharedProps } from '@/types';

const ROLE_LABEL = { cs: 'CS', admin: 'Admin', owner: 'Owner' };

// Sidebar ikon 96px sesuai desain; isinya dari props `menu` (sudah difilter per role di server).
export default function AppLayout({ title, subtitle, action, back, children }: { title: string; subtitle?: ReactNode; action?: ReactNode; back?: { href: string; label: string }; children?: ReactNode }) {
    const { auth, menu } = usePage<SharedProps>().props;
    const user = auth.user!;
    const path = usePage().url.split('?')[0];
    const initials = (user.name.match(/\p{L}+/gu) ?? []).map((w) => w[0]).slice(0, 2).join('').toUpperCase();

    return (
        <div className="min-h-screen bg-[#F7F7F7] text-[#2B2B2B]">
            <aside className="fixed inset-y-0 left-0 flex w-24 flex-col items-center bg-white py-5">
                <Link href="/" title="Kimaya Experience"><img src="/images/kimaya-mark.png" alt="Kimaya" className="size-12" /></Link>
                <nav className="mt-4 flex flex-col gap-1">
                    {menu.map((m) => {
                        const on = m.path === '/' ? path === '/' : path.startsWith(m.path);
                        return (
                            <Link key={m.key} href={m.path} className={`flex h-[58px] w-[72px] flex-col items-center justify-center gap-1 rounded-2xl text-[11px] ${on ? 'bg-pri-tint font-semibold text-pri' : 'text-[#8C8C8C] hover:bg-[#F7F7F7]'}`}>
                                <svg viewBox="0 0 24 24" className="size-6 fill-current"><path d={icons[m.key]} /></svg>
                                {m.label}
                            </Link>
                        );
                    })}
                </nav>
                <button onClick={() => router.post('/keluar')} title="Keluar" className="mt-auto flex flex-col items-center gap-1 text-[11px] text-[#8C8C8C] hover:text-pri">
                    <span className="grid size-12 place-items-center rounded-full bg-pri text-[15px] font-semibold text-white">{initials}</span>
                    {ROLE_LABEL[user.role]}
                </button>
            </aside>
            <main className="ml-24 p-8">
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
