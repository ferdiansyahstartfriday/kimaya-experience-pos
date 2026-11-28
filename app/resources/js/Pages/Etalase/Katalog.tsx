import { Head, Link } from '@inertiajs/react';
import { rp } from '@/lib/format';
import EtalaseLayout from './Layout';

type P = { id: number; name: string; category: string | null; images: string | null; dari: number };
type C = { id: number; code: string; name: string };

export default function Katalog({ products, cabangs, cabang }: { products: P[]; cabangs: C[]; cabang: C | null }) {
    return (
        <EtalaseLayout>
            <Head title="Voucher Kimaya Experience" />
            <h1 className="text-[24px] font-semibold">Voucher dan Magic Card</h1>
            <p className="mt-1 text-[14px] text-[#5F5F5F]">Bayar lewat transfer bank, kode voucher langsung muncul di halaman pesanan.</p>
            {cabang && cabangs.length === 1 && <p className="mt-1 text-[13px] font-semibold text-[#5F5F5F]">Cabang {cabang.name}</p>}
            {cabangs.length === 0 && <div className="mt-10 rounded-3xl bg-white p-10 text-center text-[#8C8C8C]">Belum ada produk yang dijual.</div>}
            {cabangs.length > 1 && (
                <div className="mt-4 flex flex-wrap gap-2">
                    {cabangs.map((c) => (
                        <Link key={c.id} href={`/etalase?c=${c.code}`} className={`rounded-full px-4 py-2 text-[13px] font-semibold ${cabang?.id === c.id ? 'bg-pri text-white' : 'border border-[#DADADA] bg-white'}`}>{c.name}</Link>
                    ))}
                </div>
            )}
            {cabangs.length > 1 && !cabang && <div className="mt-6 rounded-3xl bg-white p-10 text-center text-[#8C8C8C]">Pilih cabang di atas untuk melihat produknya.</div>}
            {cabang && products.length === 0 && <div className="mt-10 rounded-3xl bg-white p-10 text-center text-[#8C8C8C]">Belum ada produk yang dijual.</div>}
            <div className="mt-5 grid grid-cols-2 gap-4 md:grid-cols-3">
                {products.map((p) => {
                    const cover = p.images ? (JSON.parse(p.images) as string[])[0] : null;
                    return (
                        <Link key={p.id} href={`/etalase/produk/${p.id}`} className="overflow-hidden rounded-3xl bg-white">
                            {cover ? <img src={cover} alt={p.name} className="aspect-[4/3] w-full object-cover" /> : <div className="grid aspect-[4/3] place-items-center bg-pri-tint text-[13px] text-pri">Kimaya</div>}
                            <div className="p-4">
                                {p.category && <div className="text-[11px] font-semibold uppercase tracking-wide text-[#8C8C8C]">{p.category}</div>}
                                <div className="text-[15px] font-semibold leading-snug">{p.name}</div>
                                <div className="mt-1 text-[13px] text-[#5F5F5F]">Mulai <b className="text-pri">{rp(p.dari)}</b></div>
                            </div>
                        </Link>
                    );
                })}
            </div>
        </EtalaseLayout>
    );
}
