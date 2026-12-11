import { router, useForm } from '@inertiajs/react';
import { useState } from 'react';
import { Badge, Btn, Field, Icon, inputCls, Modal, Pager, Th, Toggle, zebra } from '@/Components/ui';
import { num } from '@/lib/format';
import type { Paged } from '@/types';

export type Bahan = { id: number; product_id: number; product: string; sku: string; unit: string; qty: number; is_choice: boolean | number };
export type ProdukOpt = { id: number; sku: string; name: string; unit: string };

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

// Dropdown ke bawah dengan kolom cari (nama atau SKU); klik di luar menutup
const SelectProduk = ({ products, value, onChange }: { products: ProdukOpt[]; value: string; onChange: (v: string) => void }) => {
    const [buka, setBuka] = useState(false);
    const [q, setQ] = useState('');
    const dipilih = products.find((p) => String(p.id) === value);
    const daftar = products.filter((p) => (p.name + ' ' + p.sku).toLowerCase().includes(q.trim().toLowerCase()));
    const tutup = () => { setBuka(false); setQ(''); };

    return (
        <div className="relative">
            <button type="button" onClick={() => setBuka(!buka)} className={`${inputCls} flex items-center justify-between gap-2 text-left`}>
                <span className={`truncate ${dipilih ? '' : 'text-[#8C8C8C]'}`}>{dipilih ? `${dipilih.name} (${dipilih.unit})` : 'Pilih produk'}</span>
                <svg viewBox="0 0 20 20" className="size-4 shrink-0 text-[#8C8C8C]" fill="none" stroke="currentColor" strokeWidth="2"><path d="m5 8 5 5 5-5" /></svg>
            </button>
            {buka && (
                <>
                    <div className="fixed inset-0 z-10" onClick={tutup} />
                    <div className="absolute left-0 right-0 top-full z-20 mt-1 rounded-2xl border border-[#E4E4E4] bg-white p-2 shadow-lg">
                        <label className="flex h-10 items-center gap-2 rounded-xl bg-[#F7F7F7] px-3">
                            <Icon name="search" className="size-4 shrink-0 text-[#8C8C8C]" />
                            <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Cari nama atau SKU" className="w-full min-w-0 bg-transparent text-[13px] outline-none" />
                        </label>
                        <div className="mt-2 max-h-56 overflow-y-auto">
                            {daftar.map((p) => (
                                <button key={p.id} type="button" onClick={() => { onChange(String(p.id)); tutup(); }} className={`flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2 text-left text-[13px] hover:bg-pri-tint ${String(p.id) === value ? 'bg-pri-tint font-semibold' : ''}`}>
                                    <span className="min-w-0 truncate">{p.name}</span>
                                    <span className="shrink-0 text-[11px] text-[#8C8C8C]">{p.sku} · {p.unit}</span>
                                </button>
                            ))}
                            {!daftar.length && <p className="py-4 text-center text-[12px] text-[#8C8C8C]">Tidak ada produk yang cocok.</p>}
                        </div>
                    </div>
                </>
            )}
        </div>
    );
};

// ---------- Bahan layanan: berlaku di semua cabang. 1 bahan = terpotong otomatis, 2+ bahan = CS memilih satu di Agenda saat Mulai dikerjakan.
export function ResepSection({ serviceId, materials, products, canEdit }: { serviceId: number; materials: Paged<Bahan>; products: ProdukOpt[]; canEdit: boolean }) {
    const [form, setForm] = useState<Bahan | 'baru' | null>(null);
    const [hapus, setHapus] = useState<Bahan | null>(null);

    return (
        <div className="mt-6 border-t border-[#EEE] pt-5">
            <div className="flex items-center justify-between">
                <div><div className="text-[14px] font-semibold">Bahan</div><div className="text-[11px] text-[#8C8C8C]">Dipotong dari stok cabang saat dibayar. Bahan tetap selalu terpotong; dari bahan pilihan, CS memilih satu di Agenda saat Mulai dikerjakan.</div></div>
                {canEdit && <button onClick={() => setForm('baru')} className={linkCls}>+ Bahan</button>}
            </div>

            <div className="mt-3 overflow-x-auto">
                <table className="w-full border-separate border-spacing-0 text-[13px]">
                    <thead><tr><Th className="!px-3">No</Th><Th className="!px-3">Bahan</Th><Th className="!px-3">Qty</Th><Th className="!px-3">Dipilih di agenda</Th>{canEdit && <Th className="!px-3">Aksi</Th>}</tr></thead>
                    <tbody>
                        {materials.rows.length === 0 && <tr><td colSpan={5} className="px-3 py-8 text-center text-[#8C8C8C]">Belum ada bahan untuk layanan ini.</td></tr>}
                        {materials.rows.map((m, i) => (
                            <tr key={m.id} className={zebra(i)}>
                                <td className="px-3 py-3 text-[#8C8C8C]">{(materials.page - 1) * materials.per + i + 1}</td>
                                <td className="px-3 py-3 font-semibold">{m.product}</td>
                                <td className="whitespace-nowrap px-3 py-3 font-semibold">{num(m.qty)} {m.unit}</td>
                                <td className="px-3 py-3">{m.is_choice ? <Badge tone="blue">Pilihan</Badge> : <span className="text-[#8C8C8C]">Tetap</span>}</td>
                                {canEdit && <td className="px-3 py-3"><div className="flex gap-1.5"><button onClick={() => setForm(m)} className={mini}>Edit</button><button onClick={() => setHapus(m)} className={miniHapus}>Hapus</button></div></td>}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            <Pager total={materials.total} page={materials.page} per={materials.per} noun="bahan" param="rpage" />

            {form && <BahanForm key={form === 'baru' ? 'baru' : form.id} serviceId={serviceId} bahan={form === 'baru' ? null : form} products={products} onClose={() => setForm(null)} />}
            {hapus && <Konfirmasi title="Hapus bahan?" sub={hapus.product} onClose={() => setHapus(null)} onYes={() => router.delete(`/bahan/${hapus.id}`, { preserveScroll: true, onSuccess: () => setHapus(null) })} />}
        </div>
    );
}

function BahanForm({ serviceId, bahan, products, onClose }: { serviceId: number; bahan: Bahan | null; products: ProdukOpt[]; onClose: () => void }) {
    const { data, setData, post, put, processing, errors } = useForm({ product_id: bahan ? String(bahan.product_id) : '', qty: bahan ? String(bahan.qty) : '', is_choice: !!bahan?.is_choice });
    const unit = products.find((p) => String(p.id) === data.product_id)?.unit;
    const simpan = (e: React.FormEvent) => {
        e.preventDefault();
        const opt = { preserveScroll: true, onSuccess: onClose };
        bahan ? put(`/bahan/${bahan.id}`, opt) : post(`/layanan/${serviceId}/bahan`, opt);
    };

    return (
        <Modal title={bahan ? 'Edit bahan' : 'Bahan baru'} sub="Berlaku di semua cabang" onClose={onClose}>
            <form onSubmit={simpan} className="space-y-3">
                <Field label="Bahan" error={errors.product_id}><SelectProduk products={products} value={data.product_id} onChange={(v) => setData('product_id', v)} /></Field>
                <Field label={`Qty per treatment${unit ? ` (${unit})` : ''}`} error={errors.qty} hint="Dalam satuan produk, mis. 100 untuk 100 ml.">
                    <input type="number" min="1" className={inputCls} value={data.qty} onChange={(e) => setData('qty', e.target.value)} />
                </Field>
                <label className="flex items-center justify-between gap-4 rounded-xl bg-[#F7F7F7] px-4 py-3">
                    <span><span className="block text-[14px] font-semibold">Dipilih di agenda</span><span className="block text-[12px] text-[#8C8C8C]">Mati = bahan tetap, selalu terpotong. Nyala = salah satu pilihan (mis. jenis oil), CS memilih satu.</span></span>
                    <Toggle on={data.is_choice} onChange={(v) => setData('is_choice', v)} />
                </label>
                <div className="grid grid-cols-2 gap-3 pt-2"><Btn type="button" tone="line" onClick={onClose}>Batal</Btn><Btn disabled={processing}>{bahan ? 'Simpan perubahan' : 'Simpan bahan'}</Btn></div>
            </form>
        </Modal>
    );
}
