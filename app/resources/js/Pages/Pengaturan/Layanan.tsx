import { Head, router, useForm, usePage } from '@inertiajs/react';
import { useState } from 'react';
import { shortName, type CabangOpt } from '@/Components/CabangScope';
import { Cari, visit } from '@/Components/Filter';
import { Badge, Btn, Field, Icon, inputCls, Modal, Pager, Th, Toggle, zebra } from '@/Components/ui';
import PengaturanLayout from '@/Layouts/PengaturanLayout';
import { PilihanSection, ResepSection, type Bahan, type Grup, type ProdukOpt } from './LayananResep';
import type { Paged, SharedProps } from '@/types';

type Layanan = { id: number; name: string; is_active: number; category: string; variants?: number; option_group?: string | null };
type Varian = { id: number; name: string; duration_min: number; base_price: number; is_active: number; price_here: number | null; available_here: number };
type Harga = { branch_id: number; price: number | null; is_available: number };
type Props = {
    services: Paged<Layanan>;
    service: Layanan | null;
    variants: Paged<Varian>;
    prices: Record<number, Harga[]>;
    materials: Paged<Bahan>;
    groups: Grup[];
    variantList: { id: number; name: string }[];
    products: ProdukOpt[];
    branches: CabangOpt[];
    cabang: number;
    categories: { id: number; name: string }[];
    filter: { q: string };
};

const rp = (n: number) => 'Rp ' + n.toLocaleString('id-ID');
const linkCls = 'text-[13px] font-semibold text-pri';

export default function LayananPage({ services, service, variants, prices, materials, groups, variantList, products, branches, cabang, categories, filter }: Props) {
    const { can, errors } = usePage<SharedProps>().props as SharedProps & { errors: Record<string, string> };
    const [layanan, setLayanan] = useState<Layanan | 'baru' | null>(null);
    const [varian, setVarian] = useState<Varian | 'baru' | null>(null);
    const [hapus, setHapus] = useState<Varian | null>(null);
    const namaCabang = shortName(branches.find((b) => b.id === cabang)?.name ?? '');

    // pindah layanan: bawa pencarian, halaman daftar & cabang; varian kembali ke halaman 1
    const pilih = (id: number) => {
        const next: Record<string, string> = { ...Object.fromEntries(new URLSearchParams(window.location.search)), id: String(id) };
        delete next.vpage;
        delete next.rpage;
        router.get(window.location.pathname, next, { preserveState: true, preserveScroll: true });
    };

    return (
        <PengaturanLayout
            title="Layanan & varian"
            sub="Yang dijual dan dijadwalkan adalah varian. Harga cabang kosong = harga dasar."
            action={can.pengaturanUbah && <Btn onClick={() => setLayanan('baru')} className="flex items-center gap-2"><Icon name="plus" className="size-4" /> Layanan baru</Btn>}
        >
            <Head title="Layanan & varian" />
            <div className="grid grid-cols-[264px_1fr] gap-5 border-t border-[#EEE] pt-5">
                <div className="min-w-0">
                    <Cari initial={filter.q} placeholder="Cari layanan" />
                    <div className="mt-3 space-y-1">
                        {services.rows.length === 0 && <p className="py-6 text-center text-[13px] text-[#8C8C8C]">Tidak ada layanan yang cocok.</p>}
                        {services.rows.map((s) => (
                            <button key={s.id} onClick={() => pilih(s.id)} className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left ${service?.id === s.id ? 'bg-pri-tint' : 'hover:bg-[#F7F7F7]'}`}>
                                <span>
                                    <span className={`block text-[14px] font-semibold ${service?.id === s.id ? 'text-pri' : s.is_active ? '' : 'text-[#8C8C8C]'}`}>{s.name}</span>
                                    <span className="text-[11px] text-[#8C8C8C]">{s.category} · {s.variants} varian{s.option_group ? ` · pilihan ${s.option_group.toLowerCase()}` : ''}</span>
                                </span>
                                {!s.is_active && <Badge tone="grey">Nonaktif</Badge>}
                            </button>
                        ))}
                    </div>
                    <Pager total={services.total} page={services.page} per={services.per} noun="layanan" compact />
                </div>

                <div className="min-w-0 border-l border-[#EEE] pl-5">
                    {!service ? (
                        <p className="py-16 text-center text-[14px] text-[#8C8C8C]">Belum ada layanan. Tambahkan lewat tombol Layanan baru.</p>
                    ) : (
                        <>
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <h3 className="text-[18px] font-semibold">{service.name}</h3>
                                    <Badge tone="grey">{service.category}</Badge>
                                    <Badge tone={service.is_active ? 'green' : 'grey'}>{service.is_active ? 'Aktif' : 'Nonaktif'}</Badge>
                                </div>
                                {can.pengaturanUbah && <button onClick={() => setLayanan(service)} className={linkCls}>Edit layanan</button>}
                            </div>

                            <div className="mb-2 mt-3 flex items-center justify-between">
                                <span className="text-[14px] font-semibold">Varian</span>
                                <div className="flex items-center gap-4">
                                    <select value={cabang} onChange={(e) => visit({ cabang: e.target.value })} className="h-9 rounded-full bg-[#F4F4F4] px-4 text-[13px] font-medium outline-none">
                                        {branches.map((b) => <option key={b.id} value={b.id}>Harga di {shortName(b.name)}</option>)}
                                    </select>
                                    {can.pengaturanUbah && <button onClick={() => setVarian('baru')} className={linkCls}>+ Varian</button>}
                                </div>
                            </div>

                            <div className="overflow-x-auto"><table className="w-full border-separate border-spacing-0 text-[13px]">
                                <thead><tr><Th className="!px-3">No</Th><Th className="!px-3">Varian</Th><Th className="!px-3">Durasi</Th><Th className="!px-3">Harga dasar</Th><Th className="!px-3">Harga {namaCabang}</Th>{can.pengaturanUbah && <Th className="!px-3">Aksi</Th>}</tr></thead>
                                <tbody>
                                    {variants.rows.length === 0 && <tr><td colSpan={6} className="px-3 py-8 text-center text-[#8C8C8C]">Belum ada varian.</td></tr>}
                                    {variants.rows.map((v, i) => (
                                        <tr key={v.id} className={zebra(i)}>
                                            <td className="px-3 py-3 text-[#8C8C8C]">{(variants.page - 1) * variants.per + i + 1}</td>
                                            <td className={`whitespace-nowrap px-3 py-3 font-semibold ${v.is_active ? '' : 'text-[#8C8C8C]'}`}>{v.name}{!v.is_active && <span className="ml-2 align-middle"><Badge tone="grey">Nonaktif</Badge></span>}</td>
                                            <td className="whitespace-nowrap px-3 py-3 text-[#5F5F5F]">{v.duration_min} menit</td>
                                            <td className="whitespace-nowrap px-3 py-3 text-[#5F5F5F]">{rp(v.base_price)}</td>
                                            <td className="whitespace-nowrap px-3 py-3">
                                                {!v.available_here ? <Badge tone="red">Nonaktif di sini</Badge> : v.price_here === null ? <span className="text-[#8C8C8C]">harga dasar</span> : <span className="font-semibold">{rp(v.price_here)}</span>}
                                            </td>
                                            {can.pengaturanUbah && (
                                                <td className="px-3 py-3">
                                                    <div className="flex gap-1.5">
                                                        <button onClick={() => setVarian(v)} className="rounded-full border border-[#DADADA] px-3 py-1 text-[12px] font-semibold">Edit</button>
                                                        <button onClick={() => setHapus(v)} className="rounded-full bg-[#FDE8E6] px-3 py-1 text-[12px] font-semibold text-[#E5483B]">Hapus</button>
                                                    </div>
                                                </td>
                                            )}
                                        </tr>
                                    ))}
                                </tbody>
                            </table></div>
                            <Pager total={variants.total} page={variants.page} per={variants.per} noun="varian" param="vpage" />
                            <ResepSection serviceId={service.id} cabang={cabang} branches={branches} variants={variantList} materials={materials} products={products} canEdit={!!can.pengaturanUbah} />
                            <PilihanSection serviceId={service.id} groups={groups} products={products} canEdit={!!can.pengaturanUbah} />
                        </>
                    )}
                </div>
            </div>

            {layanan && <LayananForm layanan={layanan === 'baru' ? null : layanan} categories={categories} onClose={() => setLayanan(null)} />}
            {varian && service && <VarianForm key={varian === 'baru' ? 'baru' : varian.id} serviceId={service.id} varian={varian === 'baru' ? null : varian} harga={varian === 'baru' ? [] : prices[varian.id] ?? []} branches={branches} onClose={() => setVarian(null)} />}
            {hapus && (
                <Modal title="Hapus varian?" sub={`${service?.name} · ${hapus.name}`} onClose={() => setHapus(null)}>
                    {errors.hapus && <p className="mb-3 rounded-xl bg-[#FDE8E6] p-3 text-[13px] text-[#E5483B]">{errors.hapus}</p>}
                    <p className="text-[14px] text-[#5F5F5F]">Varian yang sudah dipakai agenda atau transaksi tidak bisa dihapus, nonaktifkan lewat Edit.</p>
                    <div className="mt-5 grid grid-cols-2 gap-3">
                        <Btn tone="line" onClick={() => setHapus(null)}>Batal</Btn>
                        <Btn tone="danger" onClick={() => router.delete(`/pengaturan/varian/${hapus.id}`, { preserveScroll: true, onSuccess: () => setHapus(null) })}>Hapus</Btn>
                    </div>
                </Modal>
            )}
        </PengaturanLayout>
    );
}

function LayananForm({ layanan, categories, onClose }: { layanan: Layanan | null; categories: Props['categories']; onClose: () => void }) {
    const { data, setData, post, put, processing, errors } = useForm({ name: layanan?.name ?? '', category: layanan?.category ?? '', is_active: layanan ? !!layanan.is_active : true });
    const simpan = (e: React.FormEvent) => {
        e.preventDefault();
        const opt = { preserveScroll: true, onSuccess: onClose };
        layanan ? put(`/pengaturan/layanan/${layanan.id}`, opt) : post('/pengaturan/layanan', opt);
    };

    return (
        <Modal title={layanan ? 'Edit layanan' : 'Layanan baru'} sub="Varian ditambahkan setelah layanan disimpan" onClose={onClose}>
            <form onSubmit={simpan} className="space-y-3">
                <Field label="Nama layanan" error={errors.name}><input className={inputCls} value={data.name} onChange={(e) => setData('name', e.target.value)} /></Field>
                <Field label="Kategori" error={errors.category} hint="Pilih yang ada atau ketik nama baru, kategori baru otomatis dibuat.">
                    <input list="kategori" className={inputCls} value={data.category} onChange={(e) => setData('category', e.target.value)} />
                    <datalist id="kategori">{categories.map((c) => <option key={c.id} value={c.name} />)}</datalist>
                </Field>
                <div className="flex items-center gap-3 border-t border-[#EEE] pt-4">
                    <span className="text-[13px] font-medium">Status</span>
                    <Toggle on={data.is_active} onChange={(v) => setData('is_active', v)} />
                    <span className="text-[13px]">{data.is_active ? 'Aktif, muncul di kasir dan agenda' : 'Nonaktif, tidak muncul di kasir dan agenda'}</span>
                </div>
                <div className="grid grid-cols-2 gap-3 pt-2">
                    <Btn type="button" tone="line" onClick={onClose}>Batal</Btn>
                    <Btn disabled={processing}>{layanan ? 'Simpan perubahan' : 'Simpan layanan'}</Btn>
                </div>
            </form>
        </Modal>
    );
}

function VarianForm({ serviceId, varian, harga, branches, onClose }: { serviceId: number; varian: Varian | null; harga: Harga[]; branches: CabangOpt[]; onClose: () => void }) {
    const { data, setData, post, put, processing, errors } = useForm({
        name: varian?.name ?? '', duration_min: varian ? String(varian.duration_min) : '60', base_price: varian ? String(varian.base_price) : '', is_active: varian ? !!varian.is_active : true,
        // satu baris per cabang; price kosong = ikut harga dasar
        prices: branches.map((b) => {
            const h = harga.find((x) => x.branch_id === b.id);
            return { branch_id: b.id, price: h?.price != null ? String(h.price) : '', is_available: h ? !!h.is_available : true };
        }),
    });
    const ubah = (i: number, patch: Partial<(typeof data.prices)[number]>) => setData('prices', data.prices.map((p, j) => (j === i ? { ...p, ...patch } : p)));
    const simpan = (e: React.FormEvent) => {
        e.preventDefault();
        const opt = { preserveScroll: true, onSuccess: onClose };
        varian ? put(`/pengaturan/varian/${varian.id}`, opt) : post(`/pengaturan/layanan/${serviceId}/varian`, opt);
    };

    return (
        <Modal title={varian ? 'Edit varian' : 'Varian baru'} sub="Yang dijual, dijadwalkan, dan dihitung di kasir" onClose={onClose}>
            <form onSubmit={simpan} className="space-y-3">
                <Field label="Nama varian" error={errors.name} hint="Contoh: Balinese 60"><input className={inputCls} value={data.name} onChange={(e) => setData('name', e.target.value)} /></Field>
                <div className="grid grid-cols-2 gap-4">
                    <Field label="Durasi (menit)" error={errors.duration_min}><input type="number" min="5" className={inputCls} value={data.duration_min} onChange={(e) => setData('duration_min', e.target.value)} /></Field>
                    <Field label="Harga dasar" error={errors.base_price}>
                        <div className="relative">
                            <span className="absolute left-4 top-3 text-[13px] text-[#8C8C8C]">Rp</span>
                            <input type="number" min="0" className={`${inputCls} pl-11`} value={data.base_price} onChange={(e) => setData('base_price', e.target.value)} />
                        </div>
                    </Field>
                </div>

                <div>
                    <span className="text-[13px] font-medium">Harga per cabang</span>
                    <p className="text-[11px] text-[#8C8C8C]">Kosongkan harga = ikut harga dasar. Matikan Tersedia bila varian tidak dijual di cabang itu.</p>
                    <div className="mt-2 max-h-56 space-y-2 overflow-y-auto rounded-xl border border-[#E4E4E4] p-3">
                        {data.prices.map((p, i) => (
                            <div key={p.branch_id} className="grid grid-cols-[1fr_130px_110px] items-center gap-3">
                                <span className={`text-[13px] ${p.is_available ? '' : 'text-[#8C8C8C]'}`}>{shortName(branches[i].name)}</span>
                                <input type="number" min="0" placeholder="harga dasar" disabled={!p.is_available} className="h-9 w-full rounded-lg border border-[#E4E4E4] px-3 text-[13px] outline-none focus:border-pri disabled:bg-[#F7F7F7]" value={p.price} onChange={(e) => ubah(i, { price: e.target.value })} />
                                <span className="flex items-center gap-2 text-[12px]"><Toggle on={p.is_available} onChange={(v) => ubah(i, { is_available: v })} />{p.is_available ? 'Tersedia' : 'Mati'}</span>
                            </div>
                        ))}
                    </div>
                    {Object.keys(errors).some((k) => k.startsWith('prices')) && <span className="text-[12px] text-[#E5483B]">Harga cabang harus berupa angka rupiah.</span>}
                </div>

                <div className="flex items-center gap-3 border-t border-[#EEE] pt-4">
                    <span className="text-[13px] font-medium">Status</span>
                    <Toggle on={data.is_active} onChange={(v) => setData('is_active', v)} />
                    <span className="text-[13px]">{data.is_active ? 'Aktif, bisa dijual' : 'Nonaktif di semua cabang'}</span>
                </div>
                <div className="grid grid-cols-2 gap-3 pt-2">
                    <Btn type="button" tone="line" onClick={onClose}>Batal</Btn>
                    <Btn disabled={processing}>{varian ? 'Simpan perubahan' : 'Simpan varian'}</Btn>
                </div>
            </form>
        </Modal>
    );
}
