import { router, useForm } from '@inertiajs/react';
import { useState } from 'react';
import { shortName, type CabangOpt } from '@/Components/CabangScope';
import { visit } from '@/Components/Filter';
import { Btn, Field, inputCls, Modal, Pager, Th, zebra } from '@/Components/ui';
import { num } from '@/lib/format';
import type { Paged } from '@/types';

export type Bahan = { id: number; variant_id: number; variant: string; product_id: number; product: string; sku: string; unit: string; qty: number; is_choice: number };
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

// ---------- Resep bahan per durasi dan cabang: bahan tetap (selalu terpotong) dan pilihan bahan (CS memilih satu di kasir)
type Jenis = 'tetap' | 'pilihan';

function TabelBahan({ judul, sub, rows, kosong, canEdit, param, onEdit, onHapus }: {
    judul: string; sub: string; rows: Paged<Bahan>; kosong: string; canEdit: boolean; param: string; onEdit: (b: Bahan) => void; onHapus: (b: Bahan) => void;
}) {
    return (
        <div className="mt-5">
            <div className="text-[13px] font-semibold">{judul}</div>
            <div className="text-[11px] text-[#8C8C8C]">{sub}</div>
            <div className="mt-2 overflow-x-auto">
                <table className="w-full border-separate border-spacing-0 text-[13px]">
                    <thead><tr><Th className="!px-3">No</Th><Th className="!px-3">Durasi</Th><Th className="!px-3">Bahan</Th><Th className="!px-3">Takaran</Th>{canEdit && <Th className="!px-3">Aksi</Th>}</tr></thead>
                    <tbody>
                        {rows.rows.length === 0 && <tr><td colSpan={5} className="px-3 py-8 text-center text-[#8C8C8C]">{kosong}</td></tr>}
                        {rows.rows.map((m, i) => (
                            <tr key={m.id} className={zebra(i)}>
                                <td className="px-3 py-3 text-[#8C8C8C]">{(rows.page - 1) * rows.per + i + 1}</td>
                                <td className="whitespace-nowrap px-3 py-3 font-semibold">{m.variant}</td>
                                <td className="px-3 py-3 text-[#5F5F5F]">{m.product}</td>
                                <td className="whitespace-nowrap px-3 py-3 font-semibold">{num(m.qty)} {m.unit}</td>
                                {canEdit && <td className="px-3 py-3"><div className="flex gap-1.5"><button onClick={() => onEdit(m)} className={mini}>Edit</button><button onClick={() => onHapus(m)} className={miniHapus}>Hapus</button></div></td>}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            <Pager total={rows.total} page={rows.page} per={rows.per} noun="bahan" param={param} />
        </div>
    );
}

export function ResepSection({ serviceId, cabang, branches, variants, materials, choices, products, canEdit }: {
    serviceId: number; cabang: number; branches: CabangOpt[]; variants: Varian[]; materials: Paged<Bahan>; choices: Paged<Bahan>; products: ProdukOpt[]; canEdit: boolean;
}) {
    const [form, setForm] = useState<{ bahan: Bahan | null; jenis: Jenis } | null>(null);
    const [salin, setSalin] = useState(false);
    const [hapus, setHapus] = useState<Bahan | null>(null);
    const edit = (b: Bahan) => setForm({ bahan: b, jenis: b.is_choice ? 'pilihan' : 'tetap' });

    return (
        <div className="mt-6 border-t border-[#EEE] pt-5">
            <div className="flex items-center justify-between">
                <div><div className="text-[14px] font-semibold">Resep bahan</div><div className="text-[11px] text-[#8C8C8C]">Per durasi dan cabang. Dipotong dari stok saat dibayar.</div></div>
                <div className="flex items-center gap-3">
                    <select value={cabang} onChange={(e) => visit({ cabang: e.target.value })} className="h-9 rounded-full bg-[#F4F4F4] px-4 text-[13px] font-medium outline-none">{branches.map((b) => <option key={b.id} value={b.id}>{shortName(b.name)}</option>)}</select>
                    {canEdit && materials.total + choices.total > 0 && <button onClick={() => setSalin(true)} className={linkCls}>Salin ke cabang</button>}
                    {canEdit && variants.length > 0 && <button onClick={() => setForm({ bahan: null, jenis: 'tetap' })} className={linkCls}>+ Bahan tetap</button>}
                    {canEdit && variants.length > 0 && <button onClick={() => setForm({ bahan: null, jenis: 'pilihan' })} className={linkCls}>+ Pilihan bahan</button>}
                </div>
            </div>

            <TabelBahan judul="Bahan tetap" sub="Selalu terpotong di setiap treatment, tanpa dipilih." rows={materials} kosong="Belum ada bahan tetap di cabang ini." canEdit={canEdit} param="rpage" onEdit={edit} onHapus={setHapus} />
            <TabelBahan judul="Pilihan bahan" sub="CS memilih satu di kasir. Hanya bahan yang dipilih yang terpotong, sebesar takarannya." rows={choices} kosong="Belum ada pilihan bahan di cabang ini." canEdit={canEdit} param="cpage" onEdit={edit} onHapus={setHapus} />

            {form && <BahanForm key={form.bahan?.id ?? `baru-${form.jenis}`} serviceId={serviceId} cabang={cabang} bahan={form.bahan} jenis={form.jenis} variants={variants} products={products} onClose={() => setForm(null)} />}
            {salin && <SalinForm serviceId={serviceId} cabang={cabang} branches={branches} onClose={() => setSalin(false)} />}
            {hapus && <Konfirmasi title="Hapus bahan?" sub={`${hapus.variant} · ${hapus.product}`} onClose={() => setHapus(null)} onYes={() => router.delete(`/bahan/${hapus.id}`, { preserveScroll: true, onSuccess: () => setHapus(null) })} />}
        </div>
    );
}

function BahanForm({ serviceId, cabang, bahan, jenis, variants, products, onClose }: { serviceId: number; cabang: number; bahan: Bahan | null; jenis: Jenis; variants: Varian[]; products: ProdukOpt[]; onClose: () => void }) {
    const { data, setData, post, put, processing, errors } = useForm({
        branch_id: String(cabang), variant_id: String(bahan?.variant_id ?? variants[0]?.id ?? ''), product_id: bahan ? String(bahan.product_id) : '', qty: bahan ? String(bahan.qty) : '', jenis,
    });
    const unit = products.find((p) => String(p.id) === data.product_id)?.unit;
    const simpan = (e: React.FormEvent) => {
        e.preventDefault();
        const opt = { preserveScroll: true, onSuccess: onClose };
        bahan ? put(`/bahan/${bahan.id}`, opt) : post(`/layanan/${serviceId}/bahan`, opt);
    };

    return (
        <Modal title={bahan ? 'Edit bahan' : data.jenis === 'pilihan' ? 'Pilihan bahan baru' : 'Bahan tetap baru'} sub="Berlaku untuk cabang yang sedang dipilih" onClose={onClose}>
            <form onSubmit={simpan} className="space-y-3">
                <Field label="Durasi" error={errors.variant_id}><select className={inputCls} value={data.variant_id} onChange={(e) => setData('variant_id', e.target.value)}>{variants.map((v) => <option key={v.id} value={v.id}>{v.name}</option>)}</select></Field>
                <Field label="Jenis" error={errors.jenis} hint={data.jenis === 'pilihan' ? 'CS memilih satu bahan dari daftar pilihan durasi ini saat kasir.' : 'Selalu terpotong di setiap treatment.'}>
                    <select className={inputCls} value={data.jenis} onChange={(e) => setData('jenis', e.target.value as Jenis)}><option value="tetap">Bahan tetap</option><option value="pilihan">Pilihan bahan</option></select>
                </Field>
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
        <Modal title="Salin resep ke cabang lain" sub={`Dari ${shortName(branches.find((b) => b.id === cabang)?.name ?? '')}, semua durasi layanan ini`} onClose={onClose}>
            <form onSubmit={(e) => { e.preventDefault(); post(`/layanan/${serviceId}/resep/salin`, { preserveScroll: true, onSuccess: onClose }); }} className="space-y-3">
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
