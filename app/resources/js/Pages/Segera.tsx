import { Head } from '@inertiajs/react';
import AppLayout from '@/Layouts/AppLayout';
import PengaturanLayout from '@/Layouts/PengaturanLayout';

// Penampung sementara untuk menu / sub-menu yang belum dibangun.
export default function Segera({ title, pengaturan = false }: { title: string; pengaturan?: boolean }) {
    const isi = <div className="text-[#8C8C8C]">Halaman {title} belum dibangun.</div>;
    return (
        <>
            <Head title={title} />
            {pengaturan ? <PengaturanLayout title={title}>{isi}</PengaturanLayout> : <AppLayout title={title}><div className="rounded-3xl bg-white p-8">{isi}</div></AppLayout>}
        </>
    );
}
