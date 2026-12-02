import { Head, router, useForm, usePage } from '@inertiajs/react';
import { useState, type ReactNode } from 'react';
import { shortName, type CabangOpt } from '@/Components/CabangScope';
import { Btn, CariLokal, cocok, Field, inputCls, Modal, Toggle } from '@/Components/ui';
import PengaturanLayout from '@/Layouts/PengaturanLayout';
import { num, rp } from '@/lib/format';
import { CabangPill } from '@/Pages/Analitik/shared';
import type { SharedProps } from '@/types';

type Varian = { id: number; service_id: number; name: string; duration_min: number };
type Layanan = { id: number; name: string; is_active: number; variants: Varian[] };
type Props = {
    services: Layanan[];
    selected: Record<number, number[]>;
    membership: { price: number; discount_percent: number; birthday_variant_id: number | null; birthday_months: number };
    poin: { enabled: boolean; per_amount: number; min_transaction: number; redeem_step: number; redeem_value: number; earn_on_redeem: boolean };
    branches: CabangOpt[];
    cabang: number;
};

// Input angka dengan awalan atau akhiran (Rp, %, bulan, poin)
function Angka({ value, onChange, pre, post, disabled }: { value: string; onChange: (v: string) => void; pre?: string; post?: string; disabled: boolean }) {
    return (
        <div className="relative">
            {pre && <span className="absolute left-4 top-3 text-[14px] text-[#5F5F5F]">{pre}</span>}
            {/* Rupiah: tampil 100.000 tapi state tetap angka polos; satuan lain: input angka biasa */}
            <input type={pre ? 'text' : 'number'} inputMode="numeric" min="0" disabled={disabled} className={`${inputCls} ${pre ? 'pl-11' : ''} ${post ? 'pr-16' : ''} disabled:bg-[#F7F7F7]`}
                value={pre && value !== '' ? num(Number(value)) : value} onChange={(e) => onChange(pre ? e.target.value.replace(/\D/g, '') : e.target.value)} />
            {post && <span className="absolute right-4 top-3 text-[13px] text-[#8C8C8C]">{post}</span>}
        </div>
    );
}

const durasi = (l: Layanan, ids: number[]) => (ids.length >= l.variants.length ? 'semua varian' : l.variants.filter((v) => ids.includes(v.id)).map((v) => v.duration_min).join(', ') + ' menit');

export default function Membership({ services, selected, membership, poin, branches, cabang }: Props) {
    const { can } = usePage<SharedProps>().props;
    const ubah = !!can.pengaturanUbah;
    const [pilih, setPilih] = useState<Layanan | null>(null);
    const [q, setQ] = useState('');

    const awal = {
        price: String(membership.price), discount_percent: String(membership.discount_percent), birthday_variant_id: membership.birthday_variant_id ? String(membership.birthday_variant_id) : '', birthday_months: String(membership.birthday_months),
        selected: Object.fromEntries(Object.entries(selected).map(([k, v]) => [k, v])) as Record<string, number[]>,
        enabled: poin.enabled, per_amount: String(poin.per_amount), min_transaction: String(poin.min_transaction), redeem_step: String(poin.redeem_step), redeem_value: String(poin.redeem_value), earn_on_redeem: poin.earn_on_redeem,
    };
    const { data, setData, put, transform, processing, errors, reset, recentlySuccessful } = useForm(awal);
    const err = (k: string) => (errors as Record<string, string>)[k];

    transform((d) => ({
        branch_id: cabang,
        membership: { price: d.price, discount_percent: d.discount_percent, birthday_variant_id: d.birthday_variant_id || null, birthday_months: d.birthday_months },
        services: Object.entries(d.selected).filter(([, v]) => v.length > 0).map(([id, variants]) => ({ service_id: Number(id), variants })),
        poin: { enabled: d.enabled, per_amount: d.per_amount, min_transaction: d.min_transaction, redeem_step: d.redeem_step, redeem_value: d.redeem_value, earn_on_redeem: d.earn_on_redeem },
    }));

    const setLayanan = (id: number, ids: number[]) => setData('selected', { ...data.selected, [id]: ids });
    const semuaVarian = (l: Layanan) => l.variants.map((v) => v.id);
    const dicentang = services.filter((s) => (data.selected[s.id] ?? []).length > 0).length;
    const gratis = services.flatMap((s) => s.variants.map((v) => ({ ...v, label: `${s.name} ${v.duration_min} menit` })));

    // contoh hitungan di kotak biru, ikut berubah saat angka diubah
    const perAmount = Math.max(1, Number(data.per_amount) || 1);
    const step = Math.max(1, Number(data.redeem_step) || 1);
    const saldo = 1240;

    return (
        <PengaturanLayout title="Membership & poin" sub="Harga, diskon, dan poin berlaku di semua cabang. Treatment member dan treatment ulang tahun diatur per cabang (pilih cabang di kanan atas)." action={<CabangPill branches={branches} cabang={cabang} semua={false} onChange={(v) => router.get('/pengaturan/membership', { cabang: v })} />}>
            <Head title="Membership & poin" />
            <form onSubmit={(e) => { e.preventDefault(); put('/pengaturan/membership', { preserveScroll: true }); }}>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    {/* ---- Magic Card */}
                    <div>
                        <h3 className="text-[17px] font-semibold">Magic Card</h3>
                        <p className="text-[12px] text-[#8C8C8C]">Membership lifetime, berlaku di semua cabang.</p>
                        <div className="mt-3 grid grid-cols-3 gap-3">
                            <Field label="Harga jual" error={err('membership.price')}><Angka pre="Rp" disabled={!ubah} value={data.price} onChange={(v) => setData('price', v)} /></Field>
                            <Field label="Diskon member" error={err('membership.discount_percent')}><Angka post="%" disabled={!ubah} value={data.discount_percent} onChange={(v) => setData('discount_percent', v)} /></Field>
                            <Field label="Benefit ultah berlaku" error={err('membership.birthday_months')} hint="setelah ulang tahun"><Angka post="bulan" disabled={!ubah} value={data.birthday_months} onChange={(v) => setData('birthday_months', v)} /></Field>
                        </div>

                        <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-[#EEE] pt-4">
                            <div><h4 className="text-[14px] font-semibold">Treatment per cabang: {shortName(branches.find((b) => b.id === cabang)?.name ?? '')}</h4><p className="text-[12px] text-[#8C8C8C]">Simpan dulu sebelum ganti cabang, isian yang belum disimpan akan hilang.</p></div>
                        </div>
                        <div className="mt-3 flex flex-wrap items-center justify-between gap-2"><div className="text-[13px] font-medium">Treatment yang dapat harga member</div><CariLokal value={q} onChange={setQ} className="w-full sm:w-[260px]" /></div>
                        <div className="mt-2 max-h-[300px] overflow-y-auto rounded-2xl bg-[#F8F8F8] p-2">
                            {services.length === 0 && <p className="px-3 py-6 text-center text-[13px] text-[#8C8C8C]">Cabang ini belum punya layanan. Isi dulu di menu Layanan.</p>}
                            {services.length > 0 && !services.some((s) => cocok(s.name, q)) && <p className="px-3 py-6 text-center text-[13px] text-[#8C8C8C]">Tidak ada layanan yang cocok.</p>}
                            {services.filter((s) => cocok(s.name, q)).map((s) => {
                                const ids = data.selected[s.id] ?? [];
                                const on = ids.length > 0;
                                return (
                                    <div key={s.id} className="flex items-center gap-3 rounded-xl px-3 py-2.5">
                                        <input type="checkbox" disabled={!ubah} className="size-5 accent-[#2563EB]" checked={on} onChange={() => setLayanan(s.id, on ? [] : semuaVarian(s))} />
                                        <span className={`flex-1 text-[14px] ${on ? '' : 'text-[#8C8C8C]'}`}>{s.name}{!s.is_active && <span className="ml-2 text-[11px] text-[#8C8C8C]">nonaktif</span>}</span>
                                        {on ? <button type="button" disabled={!ubah} onClick={() => setPilih(s)} className="text-[13px] font-medium text-pri">{durasi(s, ids)}</button> : <span className="text-[13px] text-[#8C8C8C]">-</span>}
                                    </div>
                                );
                            })}
                        </div>
                        <p className="mt-2 text-[12px] text-[#8C8C8C]">{dicentang} dari {services.length} layanan dicentang{ubah ? ' · klik keterangan biru untuk memilih varian' : ''}</p>

                        <div className="mt-4">
                            <Field label="Treatment gratis ulang tahun" error={err('membership.birthday_variant_id')}>
                                <select disabled={!ubah} className={`${inputCls} disabled:bg-[#F7F7F7]`} value={data.birthday_variant_id} onChange={(e) => setData('birthday_variant_id', e.target.value)}>
                                    <option value="">Pilih treatment</option>
                                    {gratis.filter((v) => String(v.id) === String(data.birthday_variant_id) || cocok(v.label, q)).map((v) => <option key={v.id} value={v.id}>{v.label}</option>)}
                                </select>
                            </Field>
                        </div>
                        <p className="mt-3 rounded-xl bg-[#FFF4DB] px-4 py-3 text-[13px] text-[#9A6A00]">Diskon member tidak bisa digabung diskon lain maupun kode voucher. Komisi penjual Magic Card diatur di menu Komisi.</p>
                    </div>

                    {/* ---- Loyalty point */}
                    <div className="border-l border-[#EEE] pl-8">
                        <div className="flex items-center justify-between">
                            <div><h3 className="text-[17px] font-semibold">Loyalty point</h3><p className="text-[12px] text-[#8C8C8C]">Hanya member. Dipakai di kasir sebagai metode bayar "Poin".</p></div>
                            <Toggle on={data.enabled} onChange={ubah ? (v) => setData('enabled', v) : undefined} />
                        </div>
                        <div className="mt-3 grid grid-cols-2 gap-3">
                            <Field label="Dapat 1 poin setiap" error={err('poin.per_amount')} hint="dari nilai layanan setelah diskon"><Angka pre="Rp" disabled={!ubah} value={data.per_amount} onChange={(v) => setData('per_amount', v)} /></Field>
                            <Field label="Minimal transaksi" error={err('poin.min_transaction')}><Angka pre="Rp" disabled={!ubah} value={data.min_transaction} onChange={(v) => setData('min_transaction', v)} /></Field>
                            <Field label="Tukar kelipatan" error={err('poin.redeem_step')}><Angka post="poin" disabled={!ubah} value={data.redeem_step} onChange={(v) => setData('redeem_step', v)} /></Field>
                            <Field label="Senilai" error={err('poin.redeem_value')}><Angka pre="Rp" disabled={!ubah} value={data.redeem_value} onChange={(v) => setData('redeem_value', v)} /></Field>
                        </div>

                        <Baris judul="Poin kedaluwarsa" sub="Tidak ada, poin berlaku selamanya" aksi={<span className="text-[13px] font-medium text-[#8C8C8C]">Tidak ada</span>} />
                        <Baris judul="Tukar poin tetap dapat poin" sub="Transaksi yang dibayar poin tetap menghasilkan poin" aksi={<Toggle on={data.earn_on_redeem} onChange={ubah ? (v) => setData('earn_on_redeem', v) : undefined} />} />

                        <div className="mt-4 rounded-2xl bg-pri-tint px-5 py-4 text-[13px] leading-6">
                            <div className="font-semibold text-pri">Contoh</div>
                            <div>Layanan {rp(350000)} setelah diskon {'>'} dapat {num(350000 >= (Number(data.min_transaction) || 0) ? Math.floor(350000 / perAmount) : 0)} poin.</div>
                            <div>Produk, voucher, dan Magic Card tidak menghasilkan poin.</div>
                            <div>Saldo {num(saldo)} poin {'>'} bisa tukar {num(Math.floor(saldo / step) * step)} poin = {rp(Math.floor(saldo / step) * (Number(data.redeem_value) || 0))}.</div>
                        </div>
                        <p className="mt-3 text-[12px] text-[#8C8C8C]">Penyesuaian poin manual dilakukan dari profil customer, wajib alasan, tercatat di audit log.</p>
                    </div>
                </div>

                {ubah && (
                    <div className="mt-6 flex items-center justify-end gap-3 border-t border-[#EEE] pt-5">
                        {recentlySuccessful && <span className="mr-2 text-[13px] font-medium text-[#2EAE74]">Tersimpan</span>}
                        <Btn type="button" tone="line" className="!w-40" onClick={() => reset()}>Batal</Btn>
                        <Btn disabled={processing} className="!w-48">Simpan</Btn>
                    </div>
                )}
            </form>

            {pilih && (
                <Modal title={pilih.name} sub="Varian yang mendapat harga member" onClose={() => setPilih(null)}>
                    <div className="space-y-1">
                        {pilih.variants.map((v) => {
                            const ids = data.selected[pilih.id] ?? [];
                            return (
                                <label key={v.id} className="flex items-center gap-3 rounded-xl px-2 py-2 text-[14px] hover:bg-[#F7F7F7]">
                                    <input type="checkbox" className="size-5 accent-[#2563EB]" checked={ids.includes(v.id)} onChange={() => setLayanan(pilih.id, ids.includes(v.id) ? ids.filter((x) => x !== v.id) : [...ids, v.id])} />
                                    {v.name} <span className="text-[#8C8C8C]">{v.duration_min} menit</span>
                                </label>
                            );
                        })}
                    </div>
                    <div className="mt-4"><Btn type="button" onClick={() => setPilih(null)}>Selesai</Btn></div>
                </Modal>
            )}
        </PengaturanLayout>
    );
}

const Baris = ({ judul, sub, aksi }: { judul: string; sub: string; aksi: ReactNode }) => (
    <div className="mt-3 flex items-center justify-between border-t border-[#EEE] pt-3">
        <div><div className="text-[14px] font-semibold">{judul}</div><div className="text-[12px] text-[#8C8C8C]">{sub}</div></div>
        {aksi}
    </div>
);
