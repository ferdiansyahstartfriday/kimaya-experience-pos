import { Head } from '@inertiajs/react';

export default function Welcome() {
    return (
        <>
            <Head title="Beranda" />
            <div className="min-h-screen grid place-items-center bg-pri-tint">
                <h1 className="text-2xl font-semibold text-pri">Kimaya Experience POS</h1>
            </div>
        </>
    );
}
