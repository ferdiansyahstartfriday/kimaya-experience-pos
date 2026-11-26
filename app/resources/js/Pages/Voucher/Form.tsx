import { Head, Link, useForm } from '@inertiajs/react';
import { Btn, Field, inputCls, Toggle } from '@/Components/ui';
import AppLayout from '@/Layouts/AppLayout';
import { num, rp, tglLokal } from '@/lib/format';
import { nilaiTeks, TIPE, type Tipe } from './shared';

type Varian = { id: number; name: string; duration_min: number };
type Props = {
    template: {
        id: number; name: string; type: Tipe; value: number | null; max_discount: number | null; min_transaction: number | null; sell_price: number | null;
        validity_mode: 'days' | 'date'; validity_days: number | null; valid_until: string | null; is_active: boolean;
        branch_ids: number[] | null; services: { service_id: number; variant_ids: number[] | null }[] | null;
    } | null;
    branches: { id: number; name: string }[];
    kategori: { name: string; services: { id: number; name: string; variants: Varian[] }[] }[];
};

// Input rupiah: tampil 100.000, state tetap digit polos
function Rupiah({ value, onChange, placeholder }: { value: string; onChange: (v: string) => void; placeholder?: string }) {
    return (
        <div className="relative">
            <span className="absolute left-4 top-3 text-[14px] text-[#5F5F5F]">Rp</span>
            <input inputMode="numeric" placeholder={placeholder} className={`${inputCls} pl-11`} value={value ? num(Number(value)) : ''} onChange={(e) => onChange(e.target.value.replace(/\D/g, ''))} />
        </div>
    );
}

const radio = (on: boolean, disabled = false) => `flex items-center gap-2 text-[14px] ${on ? 'font-semibold' : 'text-[#5F5F5F]'} ${disabled ? 'opacity-40' : ''}`;
const dot = (on: boolean) => <span className={`grid size-5 place-items-center rounded-full border-2 ${on ? 'border-pri' : 'border-[#DADADA]'}`}>{on && <span className="size-2.5 rounded-full bg-pri" />}</span>;

export default function Form({ template: t, branches, kategori }: Props) {
    const semuaVarian = (id: number) => kategori.flatMap((k) => k.services).find((s) => s.id === id)?.variants.map((v) => v.id) ?? [];
    const awalLayanan: Record<number, number[]> = {};
    for (const s of t?.services ?? []) awalLayanan[s.service_id] = s.variant_ids ?? semuaVarian(s.service_id);

    const { data, setData, post, put, transform, processing, errors } = useForm({
        name: t?.name ?? '', type: (t?.type ?? 'nominal') as Tipe, value: String(t?.value ?? ''), max_discount: String(t?.max_discount ?? ''), min_transaction: String(t?.min_transaction ?? ''), sell_price: String(t?.sell_price ?? ''),
        validity_mode: t?.validity_mode ?? 'days', validity_days: String(t?.validity_days ?? 90), valid_until: t?.valid_until ?? '',
        branch_scope: t && t.branch_ids ? 'some' : 'all', branch_ids: t?.branch_ids ?? ([] as number[]),
        service_scope: t && t.services ? 'some' : 'all', selected: awalLayanan, is_active: t?.is_active ?? true,
    });
    const err = (k: string) => (errors as Record<string, string>)[k];
    const free = data.type === 'free_treatment';
    const ke = (v: string) => (v === '' ? null : Number(v));

    transform((d) => ({
        name: d.name, type: d.type, value: free ? null : ke(d.value), max_discount: d.type === 'percent' ? ke(d.max_discount) : null, min_transaction: ke(d.min_transaction), sell_price: ke(d.sell_price),
        validity_mode: d.validity_mode, validity_days: d.validity_mode === 'days' ? ke(d.validity_days) : null, valid_until: d.validity_mode === 'date' ? d.valid_until || null : null,
        branch_scope: d.branch_scope, branch_ids: d.branch_scope === 'some' ? d.branch_ids : [],
        service_scope: free ? 'some' : d.service_scope, services: Object.entries(d.selected).filter(([, v]) => v.length).map(([id, variants]) => ({ service_id: Number(id), variants })), is_active: d.is_active,
    }));

    const setLayanan = (id: number, ids: number[]) => setData('selected', { ...data.selected, [id]: ids });
    const semuaLayanan = !free && data.service_scope === 'all';
    const ids = (id: number) => data.selected[id] ?? [];

    // pratinjau di kotak biru
    const layananDipilih = kategori.flatMap((k) => k.services).filter((s) => ids(s.id).length).map((s) => s.name);
    const cabangDipilih = data.branch_scope === 'all' ? 'Semua cabang' : branches.filter((b) => data.branch_ids.includes(b.id)).map((b) => b.name.replace('Kimaya Experience ', '')).join(', ') || '-';
    const potongan = data.type === 'free_treatment' ? 'Gratis treatment' : `Potongan ${nilaiTeks(data.type, Number(data.value) || 0, Number(data.max_discount) || null)}`;
    const berlaku = data.validity_mode === 'days' ? `${data.validity_days || 0} hari sejak terbit` : data.valid_until ? `s/d ${tglLokal(data.valid_until, true)}` : '-';

    const simpan = (e: React.FormEvent) => { e.preventDefault(); t ? put(`/voucher/template/${t.id}`) : post('/voucher/template'); };

    return (
        <AppLayout title={t ? 'Edit template voucher' : 'Template voucher baru'} subtitle="Perubahan hanya berlaku untuk kode yang diterbitkan setelah disimpan" back={{ href: '/voucher/template', label: 'Voucher' }}>
            <Head title="Template voucher" />
            <form onSubmit={simpan} className="grid grid-cols-3 items-start gap-5">
                {/* ---------- informasi */}
                <section className="rounded-3xl bg-white p-6">
                    <h2 className="text-[17px] font-semibold">Informasi voucher</h2>
                    <div className="mt-4 space-y-4">
                        <Field label="Nama voucher" error={err('name')}><input value={data.name} onChange={(e) => setData('name', e.target.value)} className={inputCls} /></Field>
                        <div>
                            <div className="text-[13px] font-medium">Tipe</div>
                            <div className="mt-1 flex rounded-xl bg-[#F4F4F4] p-1">
                                {(Object.keys(TIPE) as Tipe[]).map((k) => <button type="button" key={k} onClick={() => setData('type', k)} className={`h-9 flex-1 rounded-lg text-[13px] ${data.type === k ? 'bg-white font-semibold text-pri shadow-sm' : 'text-[#5F5F5F]'}`}>{TIPE[k][0]}</button>)}
                            </div>
                        </div>
                        {!free && (
                            <div className="grid grid-cols-2 gap-3">
                                <Field label="Nilai potongan" error={err('value')}>
                                    {data.type === 'percent'
                                        ? <div className="relative"><input inputMode="numeric" className={`${inputCls} pr-10`} value={data.value} onChange={(e) => setData('value', e.target.value.replace(/\D/g, ''))} /><span className="absolute right-4 top-3 text-[#8C8C8C]">%</span></div>
                                        : <Rupiah value={data.value} onChange={(v) => setData('value', v)} />}
                                </Field>
                                {data.type === 'percent' && <Field label="Maks potongan" error={err('max_discount')} hint="Kosongkan bila tanpa batas"><Rupiah value={data.max_discount} onChange={(v) => setData('max_discount', v)} /></Field>}
                            </div>
                        )}
                        <Field label="Minimal transaksi" error={err('min_transaction')} hint="Kosongkan bila tanpa minimal"><Rupiah value={data.min_transaction} onChange={(v) => setData('min_transaction', v)} /></Field>
                        <Field label="Harga jual" error={err('sell_price')} hint="Kosongkan bila hanya diterbitkan gratis oleh Admin"><Rupiah value={data.sell_price} onChange={(v) => setData('sell_price', v)} /></Field>
                        <div>
                            <div className="text-[13px] font-medium">Masa berlaku</div>
                            <div className="mt-1 flex rounded-xl bg-[#F4F4F4] p-1">
                                {([['days', 'Jumlah hari'], ['date', 'Sampai tanggal']] as const).map(([k, l]) => <button type="button" key={k} onClick={() => setData('validity_mode', k)} className={`h-9 flex-1 rounded-lg text-[13px] ${data.validity_mode === k ? 'bg-white font-semibold text-pri shadow-sm' : 'text-[#5F5F5F]'}`}>{l}</button>)}
                            </div>
                            <div className="mt-3">
                                {data.validity_mode === 'days'
                                    ? <Field label="Berlaku selama" error={err('validity_days')} hint="dihitung sejak kode diterbitkan"><div className="relative"><input inputMode="numeric" className={`${inputCls} pr-14`} value={data.validity_days} onChange={(e) => setData('validity_days', e.target.value.replace(/\D/g, ''))} /><span className="absolute right-4 top-3 text-[13px] text-[#8C8C8C]">hari</span></div></Field>
                                    : <Field label="Berlaku sampai" error={err('valid_until')}><input type="date" className={inputCls} value={data.valid_until} onChange={(e) => setData('valid_until', e.target.value)} /></Field>}
                            </div>
                        </div>
                        <div>
                            <div className="text-[13px] font-medium">Status</div>
                            <div className="mt-2 flex items-center gap-3"><Toggle on={data.is_active} onChange={(v) => setData('is_active', v)} /><span className="text-[14px]">{data.is_active ? 'Aktif, bisa dijual dan diterbitkan' : 'Nonaktif'}</span></div>
                        </div>
                    </div>
                </section>

                {/* ---------- treatment dan varian */}
                <section className="rounded-3xl bg-white p-6">
                    <h2 className="text-[17px] font-semibold">Treatment &amp; varian berlaku</h2>
                    <div className="mt-3 flex gap-6">
                        <button type="button" disabled={free} onClick={() => setData('service_scope', 'all')} className={radio(semuaLayanan, free)}>{dot(semuaLayanan)}Semua layanan</button>
                        <button type="button" onClick={() => setData('service_scope', 'some')} className={radio(!semuaLayanan)}>{dot(!semuaLayanan)}Pilih layanan</button>
                    </div>
                    {err('services') && <p className="mt-2 text-[12px] text-[#E5483B]">{err('services')}</p>}
                    {free && <p className="mt-2 text-[12px] text-[#8C8C8C]">Voucher gratis treatment wajib memilih layanan dan varian yang berlaku.</p>}
                    {!semuaLayanan && (
                        <div className="mt-4 max-h-[560px] space-y-3 overflow-y-auto">
                            {kategori.map((k) => (
                                <div key={k.name} className="rounded-2xl bg-[#F8F8F8] p-4">
                                    <div className="text-[14px] font-semibold">{k.name}</div>
                                    {k.services.map((s) => {
                                        const on = ids(s.id).length > 0;
                                        return (
                                            <div key={s.id} className="mt-2">
                                                <label className="flex items-center gap-3 text-[14px] font-medium"><input type="checkbox" className="size-5 accent-[#2563EB]" checked={on} onChange={() => setLayanan(s.id, on ? [] : s.variants.map((v) => v.id))} />{s.name}</label>
                                                <div className="ml-8 mt-1 flex flex-wrap gap-x-5 gap-y-1">
                                                    {s.variants.map((v) => (
                                                        <label key={v.id} className="flex items-center gap-2 text-[13px] text-[#5F5F5F]"><input type="checkbox" className="size-4 accent-[#2563EB]" checked={ids(s.id).includes(v.id)} onChange={() => setLayanan(s.id, ids(s.id).includes(v.id) ? ids(s.id).filter((x) => x !== v.id) : [...ids(s.id), v.id])} />{v.duration_min} menit</label>
                                                    ))}
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            ))}
                        </div>
                    )}
                    {!semuaLayanan && <p className="mt-3 text-[12px] text-[#8C8C8C]">Layanan dicentang tanpa memilih varian = semua varian layanan itu. Varian yang tidak dicentang tidak bisa dipakai (tidak ada upgrade durasi).</p>}
                </section>

                {/* ---------- cabang dan pratinjau */}
                <div className="space-y-5">
                    <section className="rounded-3xl bg-white p-6">
                        <h2 className="text-[17px] font-semibold">Cabang berlaku</h2>
                        <div className="mt-3 flex gap-6">
                            <button type="button" onClick={() => setData('branch_scope', 'all')} className={radio(data.branch_scope === 'all')}>{dot(data.branch_scope === 'all')}Semua cabang</button>
                            <button type="button" onClick={() => setData('branch_scope', 'some')} className={radio(data.branch_scope === 'some')}>{dot(data.branch_scope === 'some')}Pilih cabang</button>
                        </div>
                        {err('branch_ids') && <p className="mt-2 text-[12px] text-[#E5483B]">{err('branch_ids')}</p>}
                        {data.branch_scope === 'some' && (
                            <div className="mt-3 rounded-2xl bg-[#F8F8F8] p-3">
                                {branches.map((b) => (
                                    <label key={b.id} className="flex items-center gap-3 rounded-xl px-2 py-2 text-[14px]">
                                        <input type="checkbox" className="size-5 accent-[#2563EB]" checked={data.branch_ids.includes(b.id)} onChange={() => setData('branch_ids', data.branch_ids.includes(b.id) ? data.branch_ids.filter((x) => x !== b.id) : [...data.branch_ids, b.id])} />{b.name.replace('Kimaya Experience ', '')}
                                    </label>
                                ))}
                            </div>
                        )}
                        <p className="mt-3 text-[12px] text-[#8C8C8C]">Voucher hanya dijual di cabang tempat voucher berlaku.</p>
                    </section>

                    <div className="rounded-3xl bg-pri-tint p-5 text-[13px]">
                        <div className="font-semibold text-pri">Pratinjau di struk</div>
                        <div className="mt-1 text-[17px] font-semibold">{data.name || 'Nama voucher'}</div>
                        <div className="mt-1 leading-5 text-[#5F5F5F]">{potongan}{data.min_transaction ? ` · min. ${rp(Number(data.min_transaction))}` : ''} · {semuaLayanan ? 'Semua layanan' : layananDipilih.join(', ') || 'Pilih layanan'} · {cabangDipilih} · {berlaku}</div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                        <Link href="/voucher/template" className="grid h-12 place-items-center rounded-full border border-[#DADADA] bg-white text-[14px] font-semibold">Batal</Link>
                        <Btn disabled={processing} className="!h-12">{t ? 'Simpan perubahan' : 'Simpan template'}</Btn>
                    </div>
                </div>
            </form>
        </AppLayout>
    );
}
