import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import { useState } from 'react';
import { type CabangOpt } from '@/Components/CabangScope';
import { Cari } from '@/Components/Filter';
import { CabangPill } from '@/Pages/Analitik/shared';
import { Badge, Btn, CariLokal, cocok, Field, Icon, InputRp, inputCls, Modal, Pager, Th, Toggle, zebra } from '@/Components/ui';
import KartuLayout from '@/Layouts/KartuLayout';
import type { Paged, SharedProps } from '@/types';

type Isi = { id: number; variant_id: number; product_id: number | null; price: number; service: string; duration_min: number; base_price: number; bahan: string | null };
type Paket = { id: number; name: string; is_active: number; items: Isi[] };
type Varian = { id: number; service: string; duration_min: number; base_price: number; bahan: { id: number; name: string }[] };

const rp = (n: number) => 'Rp ' + n.toLocaleString('id-ID');

// Paket layanan per cabang: beberapa durasi dijual bersama dengan satu harga flat (bukan dijumlah dari harga tiap isi).
export default function PaketPage({ packages, varian, branches, cabang, filter }: { packages: Paged<Paket>; varian: Varian[]; branches: CabangOpt[]; cabang: number; filter: { q: string } }) {
    const { can } = usePage<SharedProps>().props;
    const [form, setForm] = useState<Paket | 'baru' | null>(null);
    const normal = (p: Paket) => p.items.reduce((n, i) => n + i.base_price, 0);

    return (
        <KartuLayout
            title="Paket layanan"
            sub="Beberapa layanan dijual bersama dengan harga paket. Di kasir semua isinya masuk keranjang sekaligus."
            action={<>
                <CabangPill branches={branches} cabang={cabang} semua={false} onChange={(v) => router.get('/layanan/paket', { cabang: v })} />
                <Link href={`/layanan?cabang=${cabang}`} className="text-[14px] font-semibold text-pri">&lsaquo; Layanan &amp; durasi</Link>
                {can.layananUbah && <Btn onClick={() => setForm('baru')} className="flex items-center gap-2"><Icon name="plus" className="size-4" /> Paket baru</Btn>}
            </>}
        >
            <Head title="Paket layanan" />
            <div className="mb-4"><Cari initial={filter.q} placeholder="Cari paket" className="w-full sm:w-[260px]" /></div>
            <table className="w-full border-separate border-spacing-0 text-[14px]">
                <thead><tr><Th className="w-14">No</Th><Th>Nama paket</Th><Th>Isi</Th><Th>Harga paket</Th><Th>Status</Th>{can.layananUbah && <Th>Aksi</Th>}</tr></thead>
                <tbody>
                    {packages.rows.length === 0 && <tr><td colSpan={6} className="px-4 py-10 text-center text-[#8C8C8C]">Belum ada paket di cabang ini.</td></tr>}
                    {packages.rows.map((p, i) => {
                        const harga = p.items.reduce((n, x) => n + x.price, 0);
                        return (
                            <tr key={p.id} className={zebra(i)}>
                                <td className="px-4 py-3.5 align-top text-[#8C8C8C]">{(packages.page - 1) * packages.per + i + 1}</td>
                                <td className={`px-4 py-3.5 align-top font-semibold ${p.is_active ? '' : 'text-[#8C8C8C]'}`}>{p.name}</td>
                                <td className="px-4 py-3.5 align-top text-[13px]">{p.items.map((x) => <div key={x.id}>{x.service} {x.duration_min} mnt{x.bahan && ` - ${x.bahan}`} <span className="text-[#8C8C8C]">({rp(x.base_price)})</span></div>)}</td>
                                <td className="whitespace-nowrap px-4 py-3.5 align-top"><b>{rp(harga)}</b>{normal(p) > harga && <s className="ml-2 text-[12px] text-[#8C8C8C]">{rp(normal(p))}</s>}</td>
                                <td className="px-4 py-3.5 align-top">{p.is_active ? <Badge tone="green">Aktif</Badge> : <Badge tone="grey">Nonaktif</Badge>}</td>
                                {can.layananUbah && <td className="px-4 py-3.5 align-top"><button onClick={() => setForm(p)} className="rounded-full border border-[#DADADA] px-3 py-1 text-[12px] font-semibold">Edit</button></td>}
                            </tr>
                        );
                    })}
                </tbody>
            </table>
            <Pager total={packages.total} page={packages.page} per={packages.per} noun="paket" />
            {form && <PaketForm paket={form === 'baru' ? null : form} varian={varian} cabang={cabang} onClose={() => setForm(null)} />}
        </KartuLayout>
    );
}

function PaketForm({ paket, varian, cabang, onClose }: { paket: Paket | null; varian: Varian[]; cabang: number; onClose: () => void }) {
    const kosong = { variant_id: '', product_id: '', discount_mode: 'nominal' as 'nominal' | 'percent', discount: '0' };
    const cari = (vid: number) => varian.find((x) => x.id === vid);
    const { data, setData, post, put, processing, errors } = useForm({
        branch_id: cabang, name: paket?.name ?? '', is_active: paket ? !!paket.is_active : true,
        items: paket ? paket.items.map((i) => ({ variant_id: String(i.variant_id), product_id: i.product_id ? String(i.product_id) : '', discount_mode: 'nominal' as const, discount: String(Math.max(0, (cari(i.variant_id)?.base_price ?? i.price) - i.price)) })) : [kosong, kosong],
    });
    const [hapus, setHapus] = useState(false);
    const [q, setQ] = useState('');
    const err = errors as Record<string, string>;
    const ubah = (n: number, patch: Partial<typeof kosong>) => setData('items', data.items.map((x, i) => (i === n ? { ...x, ...patch } : x)));
    const v = (id: string) => varian.find((x) => x.id === Number(id));
    const potongan = (it: (typeof data.items)[number]) => it.discount_mode === 'percent' ? Math.round((v(it.variant_id)?.base_price ?? 0) * Number(it.discount || 0) / 100) : Number(it.discount || 0);
    const harga = (it: (typeof data.items)[number]) => Math.max(0, (v(it.variant_id)?.base_price ?? 0) - potongan(it));
    const total = data.items.reduce((n, i) => n + harga(i), 0);
    const normal = data.items.reduce((n, i) => n + (v(i.variant_id)?.base_price ?? 0), 0);
    const simpan = (e: React.FormEvent) => {
        e.preventDefault();
        const opt = { preserveScroll: true, onSuccess: onClose };
        paket ? put(`/paket/${paket.id}`, opt) : post('/paket', opt);
    };

    if (hapus && paket) {
        return (
            <Modal title="Hapus paket?" sub={paket.name} onClose={() => setHapus(false)}>
                <p className="text-[14px] text-[#5F5F5F]">Paket hilang dari kasir. Agenda yang sudah memesan paket ini kembali ke harga normal. Transaksi yang sudah dibayar tidak berubah. Kalau hanya ingin berhenti menjual sementara, cukup nonaktifkan.</p>
                <div className="mt-5 grid grid-cols-2 gap-3"><Btn tone="line" onClick={() => setHapus(false)}>Batal</Btn><Btn tone="danger" onClick={() => router.delete(`/paket/${paket.id}`, { preserveScroll: true, onSuccess: onClose })}>Hapus paket</Btn></div>
            </Modal>
        );
    }

    return (
        <Modal title={paket ? 'Edit paket' : 'Paket baru'} sub="Tiap isi didiskon dari harga normalnya; harga paket = jumlah setelah diskon" onClose={onClose}>
            <form onSubmit={simpan} className="space-y-3">
                <Field label="Nama paket" error={errors.name}><input className={inputCls} value={data.name} onChange={(e) => setData('name', e.target.value)} /></Field>
                <div>
                    <div className="flex flex-wrap items-center justify-between gap-2"><div className="text-[13px] font-medium">Isi paket</div><CariLokal value={q} onChange={setQ} className="w-full sm:w-[240px]" /></div>
                    {err.items && <div className="text-[12px] text-[#E5483B]">{err.items}</div>}
                    <div className="mt-1 space-y-2">
                        {data.items.map((it, n) => {
                            const vv = v(it.variant_id);
                            return (
                                <div key={n} className="rounded-xl bg-[#F7F7F7] p-3">
                                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-[1fr_72px_110px_auto]">
                                        <select className={inputCls} value={it.variant_id} onChange={(e) => ubah(n, { variant_id: e.target.value, product_id: '' })}>
                                            <option value="">Pilih layanan &amp; durasi</option>
                                            {varian.filter((x) => String(x.id) === it.variant_id || cocok(x.service, q)).map((x) => <option key={x.id} value={x.id}>{x.service} {x.duration_min} menit ({rp(x.base_price)})</option>)}
                                        </select>
                                        <select className={inputCls} value={it.discount_mode} onChange={(e) => ubah(n, { discount_mode: e.target.value as 'nominal' | 'percent' })}>
                                            <option value="nominal">Rp</option>
                                            <option value="percent">%</option>
                                        </select>
                                        {it.discount_mode === 'percent'
                                            ? <input inputMode="numeric" placeholder="Persen" value={it.discount} onChange={(e) => ubah(n, { discount: e.target.value.replace(/\D/g, '') })} className={inputCls} />
                                            : <InputRp value={it.discount} onChange={(d) => ubah(n, { discount: d })} placeholder="Diskon" />}
                                        <button type="button" title="Hapus" disabled={data.items.length <= 2} onClick={() => setData('items', data.items.filter((_, i) => i !== n))} className="grid place-items-center text-[#E5483B] disabled:text-[#B5B5B5]"><Icon name="trash" className="size-5" /></button>
                                    </div>
                                    {vv && <div className="mt-1 text-[12px] text-[#8C8C8C]">Harga normal {rp(vv.base_price)} &rarr; jadi {rp(harga(it))}</div>}
                                    {vv && vv.bahan.length > 0 && (
                                        <select className={`${inputCls} mt-2`} value={it.product_id} onChange={(e) => ubah(n, { product_id: e.target.value })}>
                                            <option value="">Bahan dipilih CS di Agenda</option>
                                            {vv.bahan.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
                                        </select>
                                    )}
                                    {(err[`items.${n}.variant_id`] || err[`items.${n}.discount`] || err[`items.${n}.product_id`]) && <div className="mt-1 text-[12px] text-[#E5483B]">{err[`items.${n}.variant_id`] || err[`items.${n}.discount`] || err[`items.${n}.product_id`]}</div>}
                                </div>
                            );
                        })}
                    </div>
                    <button type="button" disabled={data.items.length >= 10} onClick={() => setData('items', [...data.items, kosong])} className="mt-2 text-[13px] font-semibold text-pri">+ Tambah layanan</button>
                </div>
                <div className="flex items-center justify-between rounded-xl bg-pri-tint px-4 py-3 text-[14px] text-pri"><span>Harga paket</span><span><b>{rp(total)}</b>{normal > total && <s className="ml-2 text-[12px]">{rp(normal)}</s>}</span></div>
                <label className="flex items-center justify-between rounded-xl bg-[#F7F7F7] px-4 py-3"><span className="text-[14px] font-semibold">Aktif (tampil di kasir)</span><Toggle on={data.is_active} onChange={(x) => setData('is_active', x)} /></label>
                <div className="grid grid-cols-2 gap-3 pt-2">
                    {paket ? <Btn type="button" tone="line" onClick={() => setHapus(true)} className="!text-[#E5483B]">Hapus</Btn> : <Btn type="button" tone="line" onClick={onClose}>Batal</Btn>}
                    <Btn disabled={processing}>{paket ? 'Simpan perubahan' : 'Simpan paket'}</Btn>
                </div>
            </form>
        </Modal>
    );
}
