import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import { useState } from 'react';
import { shortName, type CabangOpt } from '@/Components/CabangScope';
import { Cari, visit } from '@/Components/Filter';
import { InputRp, Badge, Btn, Field, Icon, inputCls, Modal, Pager, Th, Toggle, zebra } from '@/Components/ui';
import KartuLayout from '@/Layouts/KartuLayout';
import { CabangPill } from '@/Pages/Analitik/shared';
import { ResepSection, type Bahan, type ProdukOpt } from './LayananResep';
import type { Paged, SharedProps } from '@/types';

type Layanan = { id: number; name: string; is_active: number; category: string; variants?: number };
type Varian = { id: number; name: string; duration_min: number; base_price: number; is_active: number };
type Props = {
    services: Paged<Layanan>;
    service: Layanan | null;
    variants: Paged<Varian>;
    materials: Paged<Bahan>;
    products: ProdukOpt[];
    branches: CabangOpt[];
    cabang: number;
    jumlah: Record<number, number>;
    categories: { id: number; name: string }[];
    kategoriCabang: { id: number; name: string; n: number }[];
    filter: { q: string; kategori: number | null };
};

const rp = (n: number) => 'Rp ' + n.toLocaleString('id-ID');
const linkCls = 'text-[13px] font-semibold text-pri';

export default function LayananPage({ services, service, variants, materials, products, branches, cabang, jumlah, categories, kategoriCabang, filter }: Props) {
    const { can, errors } = usePage<SharedProps>().props as SharedProps & { errors: Record<string, string> };
    const [layanan, setLayanan] = useState<Layanan | 'baru' | null>(null);
    const [varian, setVarian] = useState<Varian | 'baru' | null>(null);
    const [hapus, setHapus] = useState<Varian | null>(null);
    const [salin, setSalin] = useState(false);
    const namaCabang = shortName(branches.find((b) => b.id === cabang)?.name ?? '');

    // pindah layanan: bawa pencarian, halaman daftar & cabang; varian kembali ke halaman 1
    const pilih = (id: number) => {
        const next: Record<string, string> = { ...Object.fromEntries(new URLSearchParams(window.location.search)), id: String(id) };
        delete next.vpage;
        delete next.rpage;
        router.get(window.location.pathname, next, { preserveState: true, preserveScroll: true });
    };

    return (
        <KartuLayout
            title="Layanan & durasi"
            sub="Tiap cabang punya daftar layanan, durasi, harga, dan bahannya sendiri."
            action={<><Link href={`/layanan/paket?cabang=${cabang}`} className="flex h-11 items-center rounded-full border border-[#DADADA] bg-white px-6 text-[14px] font-semibold">Paket</Link>{can.pengaturanUbah && <Btn tone="line" onClick={() => setSalin(true)}>Salin dari cabang</Btn>}{can.pengaturanUbah && <Btn onClick={() => setLayanan('baru')} className="flex items-center gap-2"><Icon name="plus" className="size-4" /> Layanan baru</Btn>}</>}
        >
            <Head title="Layanan & durasi" />
            <div className="grid grid-cols-1 lg:grid-cols-[264px_1fr] gap-5 border-t border-[#EEE] pt-5">
                <div className="min-w-0">
                    <div className="mb-3"><CabangPill branches={branches} cabang={cabang} semua={false} onChange={(v) => router.get('/layanan', { cabang: v })} /></div>
                    <Cari initial={filter.q} placeholder="Cari layanan" className="w-full" />
                    {kategoriCabang.length > 1 && (
                        <select value={filter.kategori ?? ''} onChange={(e) => visit({ kategori: e.target.value || null })} className={`${inputCls} mt-2 !h-10 !rounded-full !bg-[#F4F4F4] !px-4 !text-[13px]`} aria-label="Filter kategori">
                            <option value="">Semua kategori ({kategoriCabang.reduce((a, k) => a + k.n, 0)})</option>
                            {kategoriCabang.map((k) => <option key={k.id} value={k.id}>{k.name} ({k.n})</option>)}
                        </select>
                    )}
                    <div className="mt-3 space-y-1">
                        {services.rows.length === 0 && <p className="py-6 text-center text-[13px] text-[#8C8C8C]">{filter.q || filter.kategori ? 'Tidak ada layanan yang cocok.' : `Belum ada layanan di ${namaCabang}.`}</p>}
                        {services.rows.map((s) => (
                            <button key={s.id} onClick={() => pilih(s.id)} className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left ${service?.id === s.id ? 'bg-pri-tint' : 'hover:bg-[#F7F7F7]'}`}>
                                <span>
                                    <span className={`block text-[14px] font-semibold ${service?.id === s.id ? 'text-pri' : s.is_active ? '' : 'text-[#8C8C8C]'}`}>{s.name}</span>
                                    <span className="text-[11px] text-[#8C8C8C]">{s.category} · {s.variants} durasi</span>
                                </span>
                                {!s.is_active && <Badge tone="grey">Nonaktif</Badge>}
                            </button>
                        ))}
                    </div>
                    <Pager total={services.total} page={services.page} per={services.per} noun="layanan" compact tetap />
                </div>

                <div className="min-w-0 border-l border-[#EEE] pl-5">
                    {!service ? (
                        <p className="py-16 text-center text-[14px] text-[#8C8C8C]">Belum ada layanan di {namaCabang}. Tambahkan lewat tombol Layanan baru, atau salin dari cabang lain.</p>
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
                                <span className="text-[14px] font-semibold">Durasi</span>
                                {can.pengaturanUbah && <button onClick={() => setVarian('baru')} className={linkCls}>+ Durasi</button>}
                            </div>

                            <div className="overflow-x-auto"><table className="w-full border-separate border-spacing-0 text-[13px]">
                                <thead><tr><Th className="!px-3">No</Th><Th className="!px-3">Durasi</Th><Th className="!px-3">Harga</Th>{can.pengaturanUbah && <Th className="!px-3">Aksi</Th>}</tr></thead>
                                <tbody>
                                    {variants.rows.length === 0 && <tr><td colSpan={6} className="px-3 py-8 text-center text-[#8C8C8C]">Belum ada durasi.</td></tr>}
                                    {variants.rows.map((v, i) => (
                                        <tr key={v.id} className={zebra(i)}>
                                            <td className="px-3 py-3 text-[#8C8C8C]">{(variants.page - 1) * variants.per + i + 1}</td>
                                            <td className={`whitespace-nowrap px-3 py-3 font-semibold ${v.is_active ? '' : 'text-[#8C8C8C]'}`}>{v.duration_min} menit{!v.is_active && <span className="ml-2 align-middle"><Badge tone="grey">Nonaktif</Badge></span>}</td>
                                            <td className="whitespace-nowrap px-3 py-3 font-semibold">{rp(v.base_price)}</td>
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
                            <Pager total={variants.total} page={variants.page} per={variants.per} noun="durasi" param="vpage" />
                            <ResepSection serviceId={service.id} materials={materials} products={products} canEdit={!!can.pengaturanUbah} />
                        </>
                    )}
                </div>
            </div>

            {layanan && <LayananForm layanan={layanan === 'baru' ? null : layanan} cabang={cabang} namaCabang={namaCabang} categories={categories} onClose={() => setLayanan(null)} />}
            {varian && service && <VarianForm key={varian === 'baru' ? 'baru' : varian.id} serviceId={service.id} varian={varian === 'baru' ? null : varian} onClose={() => setVarian(null)} />}
            {salin && <SalinForm cabang={cabang} namaCabang={namaCabang} branches={branches.filter((b) => b.id !== cabang && jumlah[b.id])} jumlah={jumlah} onClose={() => setSalin(false)} />}
            {hapus && (
                <Modal title="Hapus durasi?" sub={`${service?.name} · ${hapus.name}`} onClose={() => setHapus(null)}>
                    {errors.hapus && <p className="mb-3 rounded-xl bg-[#FDE8E6] p-3 text-[13px] text-[#E5483B]">{errors.hapus}</p>}
                    <p className="text-[14px] text-[#5F5F5F]">Durasi yang sudah dipakai agenda atau transaksi tidak bisa dihapus, nonaktifkan lewat Edit.</p>
                    <div className="mt-5 grid grid-cols-2 gap-3">
                        <Btn tone="line" onClick={() => setHapus(null)}>Batal</Btn>
                        <Btn tone="danger" onClick={() => router.delete(`/varian/${hapus.id}`, { preserveScroll: true, onSuccess: () => setHapus(null) })}>Hapus</Btn>
                    </div>
                </Modal>
            )}
        </KartuLayout>
    );
}

function LayananForm({ layanan, cabang, namaCabang, categories, onClose }: { layanan: Layanan | null; cabang: number; namaCabang: string; categories: Props['categories']; onClose: () => void }) {
    const { data, setData, post, put, processing, errors } = useForm({ branch_id: cabang, name: layanan?.name ?? '', category: layanan?.category ?? '', is_active: layanan ? !!layanan.is_active : true });
    const simpan = (e: React.FormEvent) => {
        e.preventDefault();
        const opt = { preserveScroll: true, onSuccess: onClose };
        layanan ? put(`/layanan/${layanan.id}`, opt) : post('/layanan', opt);
    };

    return (
        <Modal title={layanan ? 'Edit layanan' : 'Layanan baru'} sub={`Cabang ${namaCabang} · durasi ditambahkan setelah layanan disimpan`} onClose={onClose}>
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

function VarianForm({ serviceId, varian, onClose }: { serviceId: number; varian: Varian | null; onClose: () => void }) {
    const { data, setData, post, put, processing, errors } = useForm({
        duration_min: varian ? String(varian.duration_min) : '60', base_price: varian ? String(varian.base_price) : '', is_active: varian ? !!varian.is_active : true,
    });
    const simpan = (e: React.FormEvent) => {
        e.preventDefault();
        const opt = { preserveScroll: true, onSuccess: onClose };
        varian ? put(`/varian/${varian.id}`, opt) : post(`/layanan/${serviceId}/varian`, opt);
    };

    return (
        <Modal title={varian ? 'Edit durasi' : 'Durasi baru'} sub="Yang dijual, dijadwalkan, dan dihitung di kasir" onClose={onClose}>
            <form onSubmit={simpan} className="space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Field label="Durasi (menit)" error={errors.duration_min}><input type="number" min="5" className={inputCls} value={data.duration_min} onChange={(e) => setData('duration_min', e.target.value)} /></Field>
                    <Field label="Harga" error={errors.base_price}>
                        <InputRp value={data.base_price} onChange={(d) => setData('base_price', d)} />
                    </Field>
                </div>
                <div className="flex items-center gap-3 border-t border-[#EEE] pt-4">
                    <span className="text-[13px] font-medium">Status</span>
                    <Toggle on={data.is_active} onChange={(v) => setData('is_active', v)} />
                    <span className="text-[13px]">{data.is_active ? 'Aktif, bisa dijual' : 'Nonaktif, tidak muncul di kasir dan agenda'}</span>
                </div>
                <div className="grid grid-cols-2 gap-3 pt-2">
                    <Btn type="button" tone="line" onClick={onClose}>Batal</Btn>
                    <Btn disabled={processing}>{varian ? 'Simpan perubahan' : 'Simpan durasi'}</Btn>
                </div>
            </form>
        </Modal>
    );
}

// Salin layanan (durasi, harga, bahan) + paket dari cabang lain ke cabang yang sedang dibuka. Nama yang sudah ada dilewati.
function SalinForm({ cabang, namaCabang, branches, jumlah, onClose }: { cabang: number; namaCabang: string; branches: CabangOpt[]; jumlah: Record<number, number>; onClose: () => void }) {
    const { data, setData, post, processing, errors } = useForm({ branch_id: cabang, dari: branches[0] ? String(branches[0].id) : '' });
    const simpan = (e: React.FormEvent) => {
        e.preventDefault();
        post('/layanan/salin', { onSuccess: onClose });
    };

    return (
        <Modal title="Salin dari cabang lain" sub={`Ke cabang ${namaCabang}`} onClose={onClose}>
            {branches.length === 0 ? (
                <>
                    <p className="text-[14px] text-[#5F5F5F]">Belum ada cabang lain yang punya layanan.</p>
                    <Btn tone="line" onClick={onClose} className="mt-5 w-full">Tutup</Btn>
                </>
            ) : (
                <form onSubmit={simpan} className="space-y-3">
                    <Field label="Salin dari" error={errors.dari}>
                        <select className={inputCls} value={data.dari} onChange={(e) => setData('dari', e.target.value)}>
                            {branches.map((b) => <option key={b.id} value={b.id}>{shortName(b.name)} ({jumlah[b.id]} layanan)</option>)}
                        </select>
                    </Field>
                    <p className="rounded-xl bg-pri-tint p-3 text-[13px] text-pri">Layanan, durasi, harga, bahan, dan paket ikut disalin. Yang namanya sudah ada di {namaCabang} dilewati, tidak ditimpa. Setelah disalin, data {namaCabang} berdiri sendiri: mengubahnya tidak mengubah cabang sumber.</p>
                    <div className="grid grid-cols-2 gap-3 pt-2">
                        <Btn type="button" tone="line" onClick={onClose}>Batal</Btn>
                        <Btn disabled={processing || !data.dari}>Salin</Btn>
                    </div>
                </form>
            )}
        </Modal>
    );
}
