import { router, useForm } from '@inertiajs/react';
import { useState, type ReactNode } from 'react';
import { shortName, type CabangOpt } from '@/Components/CabangScope';
import { visit } from '@/Components/Filter';
import { Btn, Field, inputCls, Modal, Pager, Th, zebra } from '@/Components/ui';
import { num } from '@/lib/format';
import type { Paged } from '@/types';

export type Bahan = { id: number; variant_id: number; variant: string; product_id: number; product: string; sku: string; unit: string; qty: number };
export type Grup = { id: number; name: string; items: { product_id: number; qty: number; name: string; unit: string }[] };
export type ProdukOpt = { id: number; sku: string; name: string; unit: string };
type Varian = { id: number; name: string };

const linkCls = 'whitespace-nowrap text-[13px] font-semibold text-pri';
const mini = 'rounded-full border border-[#DADADA] px-3 py-1 text-[12px] font-semibold';
const miniHapus = 'rounded-full bg-[#FDE8E6] px-3 py-1 text-[12px] font-semibold text-[#E5483B]';

function Konfirmasi({ title, sub, onYes, onClose }: { title: string; sub: string; onYes: () => void; onClose: () => void }) {
    return (
        <Modal title={title} sub={sub} onClose={onClose}>
            <div className="mt-1 grid grid-cols-2 gap-3"><Btn tone="line" onClick={onClose}>Batal</Btn><Btn tone="danger" onClick={onYes}>Hapus</Btn></div>
        </Modal>
    );
}

const SelectProduk = ({ products, value, onChange }: { products: ProdukOpt[]; value: string; onChange: (v: string) => void }) => (
    <select className={inputCls} value={value} onChange={(e) => onChange(e.target.value)}>
        <option value="">Pilih produk</option>
        {products.map((p) => <option key={p.id} value={p.id}>{p.name} ({p.unit})</option>)}
    </select>
);

// ---------- Resep bahan: per varian, per cabang
export function ResepSection({ serviceId, cabang, branches, variants, materials, products, canEdit }: {
    serviceId: number; cabang: number; branches: CabangOpt[]; variants: Varian[]; materials: Paged<Bahan>; products: ProdukOpt[]; canEdit: boolean;
}) {
    const [form, setForm] = useState<Bahan | 'baru' | null>(null);
    const [salin, setSalin] = useState(false);
    const [hapus, setHapus] = useState<Bahan | null>(null);

    return (
        <div className="mt-6 border-t border-[#EEE] pt-5">
            <div className="flex items-center justify-between">
                <div><div className="text-[14px] font-semibold">Resep bahan</div><div className="text-[11px] text-[#8C8C8C]">Dipotong dari stok saat dibayar</div></div>
                <div className="flex items-center gap-3">
                    <select value={cabang} onChange={(e) => visit({ cabang: e.target.value })} className="h-9 rounded-full bg-[#F4F4F4] px-4 text-[13px] font-medium outline-none">{branches.map((b) => <option key={b.id} value={b.id}>{shortName(b.name)}</option>)}</select>
                    {canEdit && materials.total > 0 && <button onClick={() => setSalin(true)} className={linkCls}>Salin ke cabang</button>}
                    {canEdit && variants.length > 0 && <button onClick={() => setForm('baru')} className={linkCls}>+ Bahan</button>}
                </div>
            </div>

            <div className="mt-3 overflow-x-auto">
                <table className="w-full border-separate border-spacing-0 text-[13px]">
                    <thead><tr><Th className="!px-3">No</Th><Th className="!px-3">Varian</Th><Th className="!px-3">Bahan</Th><Th className="!px-3">Takaran</Th>{canEdit && <Th className="!px-3">Aksi</Th>}</tr></thead>
                    <tbody>
                        {materials.rows.length === 0 && <tr><td colSpan={5} className="px-3 py-8 text-center text-[#8C8C8C]">Belum ada resep di cabang ini.</td></tr>}
                        {materials.rows.map((m, i) => (
                            <tr key={m.id} className={zebra(i)}>
                                <td className="px-3 py-3 text-[#8C8C8C]">{(materials.page - 1) * materials.per + i + 1}</td>
                                <td className="whitespace-nowrap px-3 py-3 font-semibold">{m.variant}</td>
                                <td className="px-3 py-3 text-[#5F5F5F]">{m.product}</td>
                                <td className="whitespace-nowrap px-3 py-3 font-semibold">{num(m.qty)} {m.unit}</td>
                                {canEdit && <td className="px-3 py-3"><div className="flex gap-1.5"><button onClick={() => setForm(m)} className={mini}>Edit</button><button onClick={() => setHapus(m)} className={miniHapus}>Hapus</button></div></td>}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            <Pager total={materials.total} page={materials.page} per={materials.per} noun="bahan" param="rpage" />

            {form && <BahanForm key={form === 'baru' ? 'baru' : form.id} serviceId={serviceId} cabang={cabang} bahan={form === 'baru' ? null : form} variants={variants} products={products} onClose={() => setForm(null)} />}
            {salin && <SalinForm serviceId={serviceId} cabang={cabang} branches={branches} onClose={() => setSalin(false)} />}
            {hapus && <Konfirmasi title="Hapus bahan?" sub={`${hapus.variant} · ${hapus.product}`} onClose={() => setHapus(null)} onYes={() => router.delete(`/pengaturan/bahan/${hapus.id}`, { preserveScroll: true, onSuccess: () => setHapus(null) })} />}
        </div>
    );
}

function BahanForm({ serviceId, cabang, bahan, variants, products, onClose }: { serviceId: number; cabang: number; bahan: Bahan | null; variants: Varian[]; products: ProdukOpt[]; onClose: () => void }) {
    const { data, setData, post, put, processing, errors } = useForm({
        branch_id: String(cabang), variant_id: String(bahan?.variant_id ?? variants[0]?.id ?? ''), product_id: bahan ? String(bahan.product_id) : '', qty: bahan ? String(bahan.qty) : '',
    });
    const unit = products.find((p) => String(p.id) === data.product_id)?.unit;
    const simpan = (e: React.FormEvent) => {
        e.preventDefault();
        const opt = { preserveScroll: true, onSuccess: onClose };
        bahan ? put(`/pengaturan/bahan/${bahan.id}`, opt) : post(`/pengaturan/layanan/${serviceId}/bahan`, opt);
    };

    return (
        <Modal title={bahan ? 'Edit bahan' : 'Bahan baru'} sub="Resep berlaku untuk cabang yang sedang dipilih" onClose={onClose}>
            <form onSubmit={simpan} className="space-y-3">
                <Field label="Varian" error={errors.variant_id}><select className={inputCls} value={data.variant_id} onChange={(e) => setData('variant_id', e.target.value)}>{variants.map((v) => <option key={v.id} value={v.id}>{v.name}</option>)}</select></Field>
                <Field label="Bahan" error={errors.product_id}><SelectProduk products={products} value={data.product_id} onChange={(v) => setData('product_id', v)} /></Field>
                <Field label={`Takaran per treatment${unit ? ` (${unit})` : ''}`} error={errors.qty} hint="Dalam satuan produk, mis. 30 untuk 30 ml.">
                    <input type="number" min="1" className={inputCls} value={data.qty} onChange={(e) => setData('qty', e.target.value)} />
                </Field>
                <div className="grid grid-cols-2 gap-3 pt-2"><Btn type="button" tone="line" onClick={onClose}>Batal</Btn><Btn disabled={processing}>{bahan ? 'Simpan perubahan' : 'Simpan bahan'}</Btn></div>
            </form>
        </Modal>
    );
}

function SalinForm({ serviceId, cabang, branches, onClose }: { serviceId: number; cabang: number; branches: CabangOpt[]; onClose: () => void }) {
    const { data, setData, post, processing, errors } = useForm({ from: cabang, to: [] as number[] });
    const lain = branches.filter((b) => b.id !== cabang);
    const toggle = (id: number) => setData('to', data.to.includes(id) ? data.to.filter((x) => x !== id) : [...data.to, id]);

    return (
        <Modal title="Salin resep ke cabang lain" sub={`Dari ${shortName(branches.find((b) => b.id === cabang)?.name ?? '')}, semua varian layanan ini`} onClose={onClose}>
            <form onSubmit={(e) => { e.preventDefault(); post(`/pengaturan/layanan/${serviceId}/resep/salin`, { preserveScroll: true, onSuccess: onClose }); }} className="space-y-3">
                <Field label="Cabang tujuan" error={errors.from ?? errors.to} hint="Resep layanan ini di cabang tujuan akan diganti dengan resep cabang asal.">
                    <div className="grid max-h-52 grid-cols-3 gap-2 overflow-y-auto rounded-xl border border-[#E4E4E4] p-3">
                        {lain.map((b) => <label key={b.id} className="flex items-center gap-2 text-[13px]"><input type="checkbox" className="size-4 accent-[#2563EB]" checked={data.to.includes(b.id)} onChange={() => toggle(b.id)} />{shortName(b.name)}</label>)}
                    </div>
                </Field>
                <div className="grid grid-cols-2 gap-3 pt-2"><Btn type="button" tone="line" onClick={onClose}>Batal</Btn><Btn disabled={processing || data.to.length === 0}>Salin resep</Btn></div>
            </form>
        </Modal>
    );
}

// ---------- Pilihan produk (mis. aroma scrub): grup per layanan, takaran per pilihan
export function PilihanSection({ serviceId, groups, products, canEdit }: { serviceId: number; groups: Grup[]; products: ProdukOpt[]; canEdit: boolean }) {
    const [form, setForm] = useState<Grup | 'baru' | null>(null);
    const [hapus, setHapus] = useState<Grup | null>(null);
    const head: ReactNode = <div><div className="text-[14px] font-semibold">Pilihan produk</div><div className="text-[11px] text-[#8C8C8C]">Wajib dipilih CS di kasir, mis. aroma scrub. Takaran dipotong dari stok sesuai pilihan.</div></div>;

    return (
        <div className="mt-6 border-t border-[#EEE] pt-5">
            <div className="flex items-center justify-between">{head}{canEdit && <button onClick={() => setForm('baru')} className={linkCls}>+ Grup pilihan</button>}</div>
            <div className="mt-3 overflow-x-auto">
                <table className="w-full border-separate border-spacing-0 text-[13px]">
                    <thead><tr><Th className="!px-3">No</Th><Th className="!px-3">Grup</Th><Th className="!px-3">Pilihan dan takaran</Th>{canEdit && <Th className="!px-3">Aksi</Th>}</tr></thead>
                    <tbody>
                        {groups.length === 0 && <tr><td colSpan={4} className="px-3 py-8 text-center text-[#8C8C8C]">Layanan ini tanpa pilihan produk.</td></tr>}
                        {groups.map((g, i) => (
                            <tr key={g.id} className={zebra(i)}>
                                <td className="px-3 py-3 text-[#8C8C8C]">{i + 1}</td>
                                <td className="whitespace-nowrap px-3 py-3 font-semibold">{g.name}</td>
                                <td className="px-3 py-3 text-[#5F5F5F]">{g.items.map((o) => `${o.name} ${num(o.qty)} ${o.unit}`).join(', ')}</td>
                                {canEdit && <td className="px-3 py-3"><div className="flex gap-1.5"><button onClick={() => setForm(g)} className={mini}>Edit</button><button onClick={() => setHapus(g)} className={miniHapus}>Hapus</button></div></td>}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            {form && <GrupForm key={form === 'baru' ? 'baru' : form.id} serviceId={serviceId} grup={form === 'baru' ? null : form} products={products} onClose={() => setForm(null)} />}
            {hapus && <Konfirmasi title="Hapus grup pilihan?" sub={hapus.name} onClose={() => setHapus(null)} onYes={() => router.delete(`/pengaturan/grup/${hapus.id}`, { preserveScroll: true, onSuccess: () => setHapus(null) })} />}
        </div>
    );
}

function GrupForm({ serviceId, grup, products, onClose }: { serviceId: number; grup: Grup | null; products: ProdukOpt[]; onClose: () => void }) {
    const { data, setData, post, put, processing, errors } = useForm({
        name: grup?.name ?? '',
        items: grup ? grup.items.map((o) => ({ product_id: String(o.product_id), qty: String(o.qty) })) : [{ product_id: '', qty: '' }],
    });
    const ubah = (i: number, patch: Partial<(typeof data.items)[number]>) => setData('items', data.items.map((x, j) => (j === i ? { ...x, ...patch } : x)));
    const simpan = (e: React.FormEvent) => {
        e.preventDefault();
        const opt = { preserveScroll: true, onSuccess: onClose };
        grup ? put(`/pengaturan/grup/${grup.id}`, opt) : post(`/pengaturan/layanan/${serviceId}/grup`, opt);
    };
    const err = (k: string) => errors[k as keyof typeof errors];

    return (
        <Modal title={grup ? 'Edit grup pilihan' : 'Grup pilihan baru'} sub="CS wajib memilih salah satu saat layanan dimasukkan ke kasir" onClose={onClose}>
            <form onSubmit={simpan} className="space-y-3">
                <Field label="Nama grup" error={errors.name} hint="Contoh: Aroma Scrub"><input className={inputCls} value={data.name} onChange={(e) => setData('name', e.target.value)} /></Field>
                <div>
                    <div className="mb-1 flex items-center justify-between"><span className="text-[13px] font-medium">Pilihan</span><button type="button" onClick={() => setData('items', [...data.items, { product_id: '', qty: '' }])} className={linkCls}>+ Pilihan</button></div>
                    {errors.items && <span className="text-[12px] text-[#E5483B]">Tambahkan minimal satu pilihan.</span>}
                    <div className="max-h-64 space-y-2 overflow-y-auto">
                        {data.items.map((it, i) => (
                            <div key={i}>
                                <div className="grid grid-cols-[1fr_110px_auto] items-center gap-2">
                                    <SelectProduk products={products} value={it.product_id} onChange={(v) => ubah(i, { product_id: v })} />
                                    <input type="number" min="1" placeholder="Takaran" className={inputCls} value={it.qty} onChange={(e) => ubah(i, { qty: e.target.value })} />
                                    <button type="button" aria-label="Hapus pilihan" disabled={data.items.length === 1} onClick={() => setData('items', data.items.filter((_, j) => j !== i))} className={`${miniHapus} disabled:opacity-40`}>Hapus</button>
                                </div>
                                {(err(`items.${i}.product_id`) || err(`items.${i}.qty`)) && <span className="text-[12px] text-[#E5483B]">Pilih produk (tidak boleh ganda) dan isi takaran bulat 1 atau lebih.</span>}
                            </div>
                        ))}
                    </div>
                </div>
                <div className="grid grid-cols-2 gap-3 pt-2"><Btn type="button" tone="line" onClick={onClose}>Batal</Btn><Btn disabled={processing}>{grup ? 'Simpan perubahan' : 'Simpan grup'}</Btn></div>
            </form>
        </Modal>
    );
}
