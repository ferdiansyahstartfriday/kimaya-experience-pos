import { Link, usePage } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { Icon } from '@/Components/ui';
import type { SharedProps } from '@/types';
import AppLayout from './AppLayout';

// Halaman Pengaturan = sub-menu kiri + kartu isi kanan (sesuai desain 09).
export default function PengaturanLayout({ title, sub, action, children }: { title: string; sub?: string; action?: ReactNode; children: ReactNode }) {
    const { pengaturanMenu } = usePage<SharedProps>().props;
    const path = usePage().url.split('?')[0];

    return (
        <AppLayout title="Pengaturan" subtitle="Pengaturan umum yang berlaku di semua cabang">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:gap-5">
                <nav className="flex gap-1 overflow-x-auto rounded-3xl bg-white p-2 lg:block lg:w-[264px] lg:shrink-0 lg:p-3">
                    {pengaturanMenu.map((m) => {
                        const on = path === m.path;
                        return (
                            <Link key={m.key} href={m.path} className={`flex h-11 shrink-0 items-center gap-3 whitespace-nowrap rounded-2xl px-4 text-[14px] lg:h-[52px] lg:gap-4 lg:text-[15px] ${on ? 'bg-pri-tint font-semibold text-pri' : 'text-[#2B2B2B] hover:bg-[#F7F7F7]'}`}>
                                <span className={on ? 'text-pri' : 'text-[#8C8C8C]'}><Icon name={m.icon} /></span>
                                {m.label}
                            </Link>
                        );
                    })}
                </nav>
                <section className="min-w-0 flex-1 rounded-3xl bg-white p-4 sm:p-6">
                    <div className="mb-4 flex items-start justify-between gap-4">
                        <div className="min-w-0 flex-1">
                            <h2 className="text-[20px] font-semibold">{title}</h2>
                            {sub && <p className="text-[13px] text-[#8C8C8C]">{sub}</p>}
                        </div>
                        {action && <div className="flex shrink-0 flex-wrap items-center justify-end gap-3">{action}</div>}
                    </div>
                    <div className="overflow-x-auto">{children}</div>
                </section>
            </div>
        </AppLayout>
    );
}
