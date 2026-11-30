import type { ReactNode } from 'react';
import AppLayout from './AppLayout';

// Halaman satu kartu putih di bawah judul. Dipakai menu utama Layanan, Terapis, Void (dulu sub-menu Pengaturan).
export default function KartuLayout({ title, sub, action, children }: { title: string; sub?: string; action?: ReactNode; children: ReactNode }) {
    return (
        <AppLayout title={title} subtitle={sub} action={action}>
            <section className="rounded-3xl bg-white p-4 sm:p-6">
                <div className="overflow-x-auto">{children}</div>
            </section>
        </AppLayout>
    );
}
