import { Head } from '@inertiajs/react';
import AppLayout from '@/Layouts/AppLayout';

// Penampung sementara untuk menu yang belum dibangun.
export default function Segera({ title }: { title: string }) {
    return (
        <AppLayout title={title}>
            <Head title={title} />
            <div className="rounded-3xl bg-white p-8 text-[#8C8C8C]">Halaman {title} belum dibangun.</div>
        </AppLayout>
    );
}
