import { Link, usePage } from '@inertiajs/react';
import type { ReactNode } from 'react';
import AppLayout from '@/Layouts/AppLayout';

// Judul Analitik + tab Laporan / Settlement (desain 07 dan 07b)
export function AnalitikLayout({ sub, action, children }: { sub: ReactNode; action?: ReactNode; children: ReactNode }) {
    const path = usePage().url.split('?')[0];
    const tabs = [['/analitik', 'Laporan'], ['/analitik/settlement', 'Settlement']];

    return (
        <AppLayout title="Analitik" subtitle={sub} action={action}>
            <div className="mb-5 inline-flex rounded-full bg-white p-1">
                {tabs.map(([href, label]) => {
                    const on = href === '/analitik' ? !path.startsWith('/analitik/settlement') : path.startsWith(href);
                    return <Link key={href} href={href} className={`rounded-full px-8 py-2 text-[14px] ${on ? 'bg-pri font-semibold text-white' : 'font-medium text-[#5F5F5F]'}`}>{label}</Link>;
                })}
            </div>
            {children}
        </AppLayout>
    );
}
