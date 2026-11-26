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
        <AppLayout title="Pengaturan" subtitle="Master data dan aturan yang berlaku di semua cabang">
            <div className="flex items-start gap-5">
                <nav className="w-[264px] shrink-0 rounded-3xl bg-white p-3">
                    {pengaturanMenu.map((m) => {
                        const on = path === m.path;
                        return (
                            <Link key={m.key} href={m.path} className={`flex h-[52px] items-center gap-4 rounded-2xl px-4 text-[15px] ${on ? 'bg-pri-tint font-semibold text-pri' : 'text-[#2B2B2B] hover:bg-[#F7F7F7]'}`}>
                                <span className={on ? 'text-pri' : 'text-[#8C8C8C]'}><Icon name={m.icon} /></span>
                                {m.label}
                            </Link>
                        );
                    })}
                </nav>
                <section className="min-w-0 flex-1 rounded-3xl bg-white p-6">
                    <div className="mb-4 flex items-start justify-between gap-4">
                        <div>
                            <h2 className="text-[20px] font-semibold">{title}</h2>
                            {sub && <p className="text-[13px] text-[#8C8C8C]">{sub}</p>}
                        </div>
                        {action}
                    </div>
                    <div className="overflow-x-auto">{children}</div>
                </section>
            </div>
        </AppLayout>
    );
}
