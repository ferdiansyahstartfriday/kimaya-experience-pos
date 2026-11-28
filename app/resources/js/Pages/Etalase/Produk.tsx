import { Head, router } from '@inertiajs/react';
import { useState } from 'react';
import { rp } from '@/lib/format';
import EtalaseLayout, { keranjang } from './Layout';

type V = { id: number; kind: 'voucher' | 'membership'; duration_min: number | null; price: number; normal_price: number | null; masa: string; habis: boolean };
type Props = { p: { id: number; name: string; description: string | null; terms: string | null; images: string | null; cabang_code: string; cabang_name: string }; variants: V[] };

export default function Produk({ p, variants }: Props) {
    const [qty, setQty] = useState<Record<number, number>>({});
    const cover = p.images ? (JSON.parse(p.images) as string[])[0] : null;
    const total = variants.reduce((s, v) => s + (qty[v.id] ?? 0) * v.price, 0);
    const ubah = (v: V, d: number) => setQty({ ...qty, [v.id]: v.kind === 'membership' ? Math.min(1, Math.max(0, (qty[v.id] ?? 0) + d)) : Math.min(20, Math.max(0, (qty[v.id] ?? 0) + d)) });
    // keranjang di browser hanya menyimpan id dan jumlah; harga selalu dihitung ulang server di halaman checkout
    const lanjut = () => {
        const k = { ...keranjang.baca() };
        for (const v of variants) delete k[v.id];
        for (const [id, q] of Object.entries(qty)) if (q > 0) k[Number(id)] = q;
        keranjang.simpan(k);
        router.visit(`/etalase/checkout?i=${keranjang.query(k)}`);
    };

    return (
        <EtalaseLayout back={{ href: `/etalase?c=${p.cabang_code}`, label: 'Semua produk' }}>
            <Head title={p.name} />
            <div className="grid gap-6 md:grid-cols-[1fr_1fr]">
                <div>
                    {cover && <img src={cover} alt={p.name} className="w-full rounded-3xl object-cover" />}
                    {p.description && <p className="mt-4 whitespace-pre-line text-[14px] leading-relaxed text-[#5F5F5F]">{p.description}</p>}
                    {p.terms && <div className="mt-4 rounded-2xl bg-white p-4 text-[13px]"><b>Syarat dan ketentuan</b><p className="mt-1 whitespace-pre-line text-[#5F5F5F]">{p.terms}</p></div>}
                </div>
                <div>
                    <h1 className="text-[22px] font-semibold">{p.name}</h1>
                    <div className="text-[13px] text-[#8C8C8C]">Cabang {p.cabang_name}</div>
                    <div className="mt-4 space-y-3">
                        {variants.map((v) => (
                            <div key={v.id} className={`rounded-2xl bg-white p-4 ${v.habis ? 'opacity-50' : ''}`}>
                                <div className="flex items-start justify-between gap-3">
                                    <div>
                                        <div className="text-[15px] font-semibold">{v.kind === 'membership' ? 'Magic Card' : v.duration_min ? `${v.duration_min} menit` : 'Voucher'}</div>
                                        <div className="text-[12px] text-[#8C8C8C]">{v.masa}</div>
                                    </div>
                                    <div className="text-right">
                                        <div className="text-[16px] font-semibold text-pri">{rp(v.price)}</div>
                                        {v.normal_price && <div className="text-[12px] text-[#8C8C8C] line-through">{rp(v.normal_price)}</div>}
                                    </div>
                                </div>
                                <div className="mt-3 flex items-center justify-end gap-3">
                                    {v.habis ? <span className="text-[13px] font-semibold text-[#E5483B]">Habis</span> : (
                                        <>
                                            <button onClick={() => ubah(v, -1)} aria-label="Kurangi" className="size-9 rounded-full border border-[#DADADA] text-[18px]">-</button>
                                            <span className="w-6 text-center text-[15px] font-semibold">{qty[v.id] ?? 0}</span>
                                            <button onClick={() => ubah(v, 1)} aria-label="Tambah" className="size-9 rounded-full bg-pri text-[18px] text-white">+</button>
                                        </>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                    <button disabled={total === 0} onClick={lanjut} className="mt-5 h-12 w-full rounded-full bg-pri text-[15px] font-semibold text-white disabled:opacity-50">{total ? `Lanjut bayar ${rp(total)}` : 'Pilih jumlah dulu'}</button>
                </div>
            </div>
        </EtalaseLayout>
    );
}
