import { Head, Link, useForm } from '@inertiajs/react';
import { useState } from 'react';
import { shortName, type CabangOpt } from '@/Components/CabangScope';
import { visit } from '@/Components/Filter';
import { ProdukTabs } from '@/Components/Stok';
import { Btn, Field, inputCls, Th, zebra } from '@/Components/ui';
import AppLayout from '@/Layouts/AppLayout';
import { num } from '@/lib/format';

type Produk = { id: number; sku: string; name: string; unit: string; qty: number };
type Props = { products: Produk[]; branches: CabangOpt[]; cabang: number };

export default function Opname({ products, branches, cabang }: Props) {
    const { data, setData, post, processing, errors } = useForm({ branch_id: String(cabang), note: '', items: [] as { product_id: number; qty: string }[] });
    const [cari, setCari] = useState('');

    const byId = new Map(products.map((p) => [p.id, p]));
    const dipakai = new Set(data.items.map((i) => i.product_id));
    const hasil = cari.trim() ? products.filter((p) => !dipakai.has(p.id) && (p.name + ' ' + p.sku).toLowerCase().includes(cari.trim().toLowerCase())).slice(0, 8) : [];
    const selisih = (i: { product_id: number; qty: string }) => (i.qty === '' ? null : parseInt(i.qty, 10) - (byId.get(i.product_id)?.qty ?? 0));
    const adaSelisih = data.items.filter((i) => selisih(i)).length;
    const siap = data.items.length > 0 && data.items.every((i) => i.qty !== '' && parseInt(i.qty, 10) >= 0);

    const ubah = (idx: number, qty: string) => setData('items', data.items.map((x, j) => (j === idx ? { ...x, qty } : x)));
    const gantiCabang = (id: string) => { setData('branch_id', id); visit({ cabang: id }); };

    return (
        <AppLayout title="Opname stok" back={{ href: '/produk', label: 'Produk' }} subtitle="Isi hasil hitung fisik. Selisih dengan stok sistem dicatat sebagai pergerakan opname dan stok mengikuti hasil hitung.">
            <Head title="Opname stok" />
            <ProdukTabs cabang={cabang} />
            <form onSubmit={(e) => { e.preventDefault(); post('/produk/opname'); }} className="space-y-5">
                <section className="grid grid-cols-[260px_1fr] gap-5 rounded-3xl bg-white p-6">
                    <Field label="Cabang" error={errors.branch_id}><select className={inputCls} value={data.branch_id} onChange={(e) => gantiCabang(e.target.value)}>{branches.map((b) => <option key={b.id} value={b.id}>{shortName(b.name)}</option>)}</select></Field>
                    <Field label="Catatan" error={errors.note}><input className={inputCls} placeholder="mis. Opname akhir bulan Nov 2026" value={data.note} onChange={(e) => setData('note', e.target.value)} /></Field>
                </section>

                <section className="rounded-3xl bg-white p-6">
                    <div className="mb-4 flex items-center justify-between">
                        <h2 className="text-[17px] font-semibold">Produk dihitung</h2>
                        <div className="flex items-center gap-4">
                            <button type="button" onClick={() => setData('items', products.map((p) => ({ product_id: p.id, qty: '' })))} className="text-[13px] font-semibold text-pri">Tambah semua produk</button>
                            <div className="relative w-[360px]">
                                <input className="h-10 w-full rounded-full bg-[#F4F4F4] px-5 text-[13px] outline-none focus:ring-2 focus:ring-pri/30" placeholder="Tambah produk: cari nama atau SKU" value={cari} onChange={(e) => setCari(e.target.value)} />
                                {hasil.length > 0 && (
                                    <ul className="absolute z-10 mt-2 w-full overflow-hidden rounded-2xl bg-white shadow-lg ring-1 ring-black/10">
                                        {hasil.map((p) => <li key={p.id}><button type="button" onClick={() => { setData('items', [...data.items, { product_id: p.id, qty: '' }]); setCari(''); }} className="flex w-full items-center justify-between px-4 py-2.5 text-left text-[13px] hover:bg-[#F7F7F7]"><span><b>{p.name}</b> <span className="text-[#8C8C8C]">{p.sku}</span></span><span className="text-[#8C8C8C]">sistem {num(p.qty)} {p.unit}</span></button></li>)}
                                    </ul>
                                )}
                            </div>
                        </div>
                    </div>
                    {errors.items && <p className="mb-2 text-[12px] text-[#E5483B]">Tambahkan minimal satu produk.</p>}

                    <div className="overflow-x-auto">
                        <table className="w-full border-separate border-spacing-0 text-[13px]">
                            <thead><tr><Th className="!px-3">No</Th><Th className="!px-3">Produk</Th><Th className="!px-3">Satuan</Th><Th className="!px-3">Stok sistem</Th><Th className="!px-3">Stok fisik</Th><Th className="!px-3">Selisih</Th><Th className="!px-3">Aksi</Th></tr></thead>
                            <tbody>
                                {data.items.length === 0 && <tr><td colSpan={7} className="px-3 py-10 text-center text-[#8C8C8C]">Belum ada produk. Cari satu per satu atau klik Tambah semua produk.</td></tr>}
                                {data.items.map((it, idx) => {
                                    const p = byId.get(it.product_id)!;
                                    const s = selisih(it);
                                    return (
                                        <tr key={it.product_id} className={zebra(idx)}>
                                            <td className="px-3 py-3 text-[#8C8C8C]">{idx + 1}</td>
                                            <td className="px-3 py-3"><div className="text-[14px] font-semibold">{p.name}</div><div className="text-[11px] text-[#8C8C8C]">{p.sku}</div></td>
                                            <td className="px-3 py-3 text-[#5F5F5F]">{p.unit}</td>
                                            <td className={`whitespace-nowrap px-3 py-3 text-[14px] font-semibold ${p.qty <= 0 ? 'text-[#E5483B]' : ''}`}>{num(p.qty)} {p.unit}</td>
                                            <td className="px-3 py-3">
                                                <div className="relative w-36">
                                                    <input type="number" min="0" className="h-10 w-full rounded-[10px] border border-[#DADADA] pl-3 pr-12 text-[14px] font-semibold outline-none focus:border-pri" value={it.qty} onChange={(e) => ubah(idx, e.target.value)} />
                                                    <span className="absolute right-3 top-2.5 text-[12px] text-[#8C8C8C]">{p.unit}</span>
                                                </div>
                                            </td>
                                            <td className={`whitespace-nowrap px-3 py-3 text-[14px] font-semibold ${s === null || s === 0 ? 'text-[#8C8C8C]' : s > 0 ? 'text-[#2EAE74]' : 'text-[#E5483B]'}`}>{s === null ? '-' : s === 0 ? 'Cocok' : (s > 0 ? '+' : '') + num(s)}</td>
                                            <td className="px-3 py-3"><button type="button" onClick={() => setData('items', data.items.filter((_, j) => j !== idx))} className="rounded-full bg-[#FDE8E6] px-3 py-1 text-[12px] font-semibold text-[#E5483B]">Hapus</button></td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>

                    <div className="mt-4 flex items-center justify-between border-t border-[#EEE] pt-5">
                        <div className="text-[13px] text-[#5F5F5F]">{data.items.length} produk dihitung · <b className="text-[#2B2B2B]">{adaSelisih}</b> ada selisih{!siap && data.items.length > 0 ? ' · isi semua stok fisik dulu' : ''}</div>
                        <div className="flex gap-3">
                            <Link href={`/produk?cabang=${cabang}`} className="grid h-12 w-44 place-items-center rounded-full border border-[#DADADA] bg-white text-[14px] font-semibold">Batal</Link>
                            <Btn disabled={processing || !siap} className="!h-12 w-52">Simpan opname</Btn>
                        </div>
                    </div>
                </section>
            </form>
        </AppLayout>
    );
}
