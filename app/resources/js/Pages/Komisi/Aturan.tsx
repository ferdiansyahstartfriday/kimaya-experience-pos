import { Head, useForm, usePage } from '@inertiajs/react';
import { useState } from 'react';
import { Cari } from '@/Components/Filter';
import { InputRp, Badge, Btn, CariLokal, cocok, Field, inputCls, Pager, Th, Toggle, zebra } from '@/Components/ui';
import AppLayout from '@/Layouts/AppLayout';
import { rp } from '@/lib/format';
import type { Paged, SharedProps } from '@/types';

type Scope = 'service' | 'product' | 'voucher' | 'membership';
const keCs = (s: Scope) => s === 'voucher' || s === 'membership';   // dibayarkan ke CS bertugas, tanpa terapis/item
type Tipe = 'percent' | 'fixed';
type Aturan = { id: number; scope: Scope; recipient: 'terapis' | 'cs'; therapist_id: number | null; item_id: number | null; type: Tipe; value: number; note: string | null; is_active: number; therapist: string | null; item_name: string | null; skor: 0 | 1 | 2 | 3 };
type Props = {
    rules: Paged<Aturan>; q: string; total: number;
    terapis: { id: number; name: string; branch: string }[]; varian: { id: number; name: string; service: string }[]; produk: { id: number; name: string }[];
};

const SCOPE: Record<Scope, string> = { service: 'Layanan', product: 'Produk', voucher: 'Voucher', membership: 'Magic Card' };
const SEMUA: Record<Scope, string> = { service: 'Semua layanan', product: 'Semua produk', voucher: 'Voucher yang dicentang', membership: 'Magic Card' };
const PRIORITAS = [['Umum', 'grey'], ['Item', 'gold'], ['Terapis', 'blue'], ['Terapis + item', 'purple']] as const;
// baris dibayarkan ke CS bertugas: voucher, Magic Card, atau produk ber-penerima CS
const untukCs = (r: { scope: Scope; recipient: string }) => keCs(r.scope) || (r.scope === 'product' && r.recipient === 'cs');
const nilai = (r: { type: Tipe; value: number }) => (r.type === 'percent' ? `${r.value}%` : `${rp(r.value)}/unit`);

export default function AturanKomisi({ rules, q, total, terapis, varian, produk }: Props) {
    const { can } = usePage<SharedProps>().props;
    const [edit, setEdit] = useState<Aturan | null>(null);
    const kolom = can.komisiKelola ? 8 : 7;

    return (
        <AppLayout title="Aturan komisi" subtitle="Yang paling spesifik menang. Komisi dihitung dari nilai baris setelah diskon, voucher tidak mengurangi." back={{ href: '/komisi', label: 'Komisi' }}>
            <Head title="Aturan komisi" />
            <div className={`grid items-start gap-5 ${can.komisiKelola ? 'grid-cols-1 lg:grid-cols-[1fr_420px]' : ''}`}>
                <section className="rounded-3xl bg-white p-6">
                    <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                        <h2 className="text-[17px] font-semibold">Daftar aturan</h2>
                        <Cari initial={q} placeholder="Cari terapis, item, atau catatan" />
                    </div>
                    <div className="overflow-x-auto"><table className="w-full border-separate border-spacing-0 text-[13px]">
                        <thead><tr><Th className="w-14">No</Th><Th>Cakupan</Th><Th>Penerima</Th><Th>Item</Th><Th>Nilai</Th><Th>Prioritas</Th><Th>Status</Th>{can.komisiKelola && <Th>Aksi</Th>}</tr></thead>
                        <tbody>
                            {rules.rows.length === 0 && <tr><td colSpan={kolom} className="px-4 py-10 text-center text-[#8C8C8C]">Belum ada aturan yang cocok.</td></tr>}
                            {rules.rows.map((r, i) => (
                                <tr key={r.id} className={`${edit?.id === r.id ? 'bg-pri-tint' : zebra(i)} ${r.is_active ? '' : 'text-[#8C8C8C]'}`}>
                                    <td className="px-4 py-3 text-[#8C8C8C]">{(rules.page - 1) * rules.per + i + 1}</td>
                                    <td className="px-4 py-3">{SCOPE[r.scope]}</td>
                                    <td className={`px-4 py-3 ${r.therapist ? 'font-bold' : ''}`}>{untukCs(r) ? 'CS bertugas' : r.therapist ?? 'Semua terapis'}</td>
                                    <td className="px-4 py-3"><div className="font-bold">{r.item_name ?? SEMUA[r.scope]}</div>{r.note && <div className="text-[11px] font-normal text-[#8C8C8C]">{r.note}</div>}</td>
                                    <td className="whitespace-nowrap px-4 py-3 font-bold">{nilai(r)}</td>
                                    <td className="px-4 py-3">{untukCs(r) ? <span className="text-[#8C8C8C]">-</span> : <Badge tone={PRIORITAS[r.skor][1]}>{PRIORITAS[r.skor][0]}</Badge>}</td>
                                    <td className="px-4 py-3">{r.is_active ? <Badge tone="green">Aktif</Badge> : <Badge tone="grey">Nonaktif</Badge>}</td>
                                    {can.komisiKelola && (
                                        <td className="whitespace-nowrap px-4 py-3">
                                            <button onClick={() => setEdit(r)} className="rounded-full border border-[#DADADA] px-3 py-1 text-[12px] font-semibold">Edit</button>
                                        </td>
                                    )}
                                </tr>
                            ))}
                        </tbody>
                    </table></div>
                    <Pager total={rules.total} page={rules.page} per={rules.per} noun={`aturan (dari ${total})`} />
                    <p className="mt-3 text-[12px] text-[#8C8C8C]">Aturan tidak dihapus, cukup dinonaktifkan lewat Edit supaya riwayatnya tetap ada. Transaksi lama tidak berubah. Voucher dan Magic Card dibayarkan ke CS bertugas di kasir; produk bisa dipilih untuk Terapis atau CS bertugas (kalau ada aturan CS untuk produk itu, hanya CS yang dapat); komisi Voucher hanya untuk voucher yang dicentang "Beri komisi CS" di form voucher.</p>
                    <div className="mt-5 border-t border-[#EEE] pt-4">
                        <div className="text-[13px] font-semibold">Urutan prioritas</div>
                        <div className="mt-2 flex flex-wrap items-center gap-2">
                            {[3, 2, 1, 0].map((s, i) => <span key={s} className="flex items-center gap-2">{i > 0 && <span className="text-[#8C8C8C]">&rarr;</span>}<Badge tone={PRIORITAS[s][1]}>{i + 1} {PRIORITAS[s][0]}</Badge></span>)}
                        </div>
                    </div>
                </section>

                {can.komisiKelola && <Form key={edit?.id ?? 'baru'} edit={edit} terapis={terapis} varian={varian} produk={produk} onSelesai={() => setEdit(null)} />}
            </div>

        </AppLayout>
    );
}

// Panel kanan: tambah aturan baru, atau ubah yang dipilih (key berganti = form dibuat ulang dengan isi baru)
function Form({ edit, terapis, varian, produk, onSelesai }: { edit: Aturan | null; terapis: Props['terapis']; varian: Props['varian']; produk: Props['produk']; onSelesai: () => void }) {
    const { data, setData, post, put, processing, errors, reset } = useForm({
        scope: (edit?.scope ?? 'service') as Scope, recipient: (edit?.recipient ?? 'terapis') as 'terapis' | 'cs', therapist_id: edit?.therapist_id ? String(edit.therapist_id) : '', item_id: edit?.item_id ? String(edit.item_id) : '', item_ids: (edit?.item_id ? [String(edit.item_id)] : []) as string[],
        type: (edit?.type ?? 'percent') as Tipe, value: edit ? String(edit.value) : '', note: edit?.note ?? '', is_active: edit ? !!edit.is_active : true,
    });
    const opsi = { preserveScroll: true, onSuccess: () => { reset(); onSelesai(); } };
    const simpan = (e: React.FormEvent) => { e.preventDefault(); edit ? put(`/komisi/aturan/${edit.id}`, opsi) : post('/komisi/aturan', opsi); };
    const v = Number(data.value) || 0;
    const persen = data.type === 'percent';
    const [q, setQ] = useState('');
    const tampil = varian.filter((x) => String(x.id) === data.item_id || cocok(`${x.service} ${x.name}`, q));
    const kelompok = [...new Set(tampil.map((x) => x.service))];
    // produk dicentang: tambah = boleh banyak (satu aturan per produk), edit = satu aturan satu produk
    const centang = (id: string) => {
        const ids = edit ? [id] : data.item_ids.includes(id) ? data.item_ids.filter((x) => x !== id) : [...data.item_ids, id];
        setData({ ...data, item_ids: ids, item_id: ids[0] ?? '' });
    };

    return (
        <form onSubmit={simpan} className="rounded-3xl bg-white p-6">
            <h2 className="text-[17px] font-semibold">{edit ? `Edit aturan #${edit.id}` : 'Tambah aturan'}</h2>
            <p className="text-[12px] text-[#8C8C8C]">Berlaku untuk transaksi baru</p>

            <div className="mt-4 space-y-3">
                <Field label="Cakupan" error={errors.scope}>
                    <div className="flex rounded-xl bg-[#F4F4F4] p-1">
                        {(Object.keys(SCOPE) as Scope[]).map((s) => <button type="button" key={s} onClick={() => { setData({ ...data, scope: s, item_id: '', item_ids: [], therapist_id: keCs(s) ? '' : data.therapist_id }); }} className={`flex-1 rounded-lg py-2 text-[13px] ${data.scope === s ? 'bg-white font-semibold text-pri shadow-sm' : 'text-[#5F5F5F]'}`}>{SCOPE[s]}</button>)}
                    </div>
                </Field>
                {keCs(data.scope) ? (
                    <Field label="Penerima"><div className="flex h-11 items-center rounded-xl bg-[#F4F4F4] px-4 text-[14px] text-[#5F5F5F]">CS bertugas yang dipilih di kasir</div></Field>
                ) : (<>
                {data.scope === 'product' && (
                    <Field label="Penerima" hint={data.recipient === 'cs' ? 'CS bertugas yang dipilih di kasir. Terapis tidak dapat komisi untuk produk ini.' : undefined}>
                        <div className="flex rounded-xl bg-[#F4F4F4] p-1">
                            {([['terapis', 'Terapis'], ['cs', 'CS bertugas']] as const).map(([k, l]) => <button type="button" key={k} onClick={() => setData({ ...data, recipient: k, therapist_id: k === 'cs' ? '' : data.therapist_id })} className={`flex-1 rounded-lg py-2 text-[13px] ${data.recipient === k ? 'bg-white font-semibold text-pri shadow-sm' : 'text-[#5F5F5F]'}`}>{l}</button>)}
                        </div>
                    </Field>
                )}
                {!(data.scope === 'product' && data.recipient === 'cs') && <Field label="Terapis" error={errors.therapist_id} hint="Kosongkan = semua terapis">
                    <select value={data.therapist_id} onChange={(e) => setData('therapist_id', e.target.value)} className={inputCls}>
                        <option value="">Semua terapis</option>
                        {terapis.map((t) => <option key={t.id} value={t.id}>{t.name} - {t.branch.replace(/^Kimaya Experience /, '')}</option>)}
                    </select>
                </Field>}
                <Field label="Item" error={errors.item_id} hint={data.scope === 'product' ? (edit ? 'Satu aturan untuk satu produk' : 'Centang beberapa produk = satu aturan dibuat untuk tiap produk') : `Kosongkan = ${SEMUA[data.scope].toLowerCase()}`}>
                    <CariLokal value={q} onChange={setQ} placeholder={data.scope === 'service' ? 'Cari layanan' : 'Cari produk'} className="mb-2" />
                    {data.scope === 'service' ? (
                        <select value={data.item_id} onChange={(e) => setData('item_id', e.target.value)} className={inputCls}>
                            <option value="">{SEMUA[data.scope]}</option>
                            {kelompok.map((k) => <optgroup key={k} label={k}>{tampil.filter((x) => x.service === k).map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</optgroup>)}
                        </select>
                    ) : (
                        <div className="max-h-60 overflow-y-auto rounded-xl border border-[#E5E5E5]">
                            <label className="flex cursor-pointer items-center gap-3 border-b border-[#EEE] px-4 py-2.5 text-[13px] font-semibold">
                                <input type="checkbox" checked={data.item_ids.length === 0} onChange={() => setData({ ...data, item_ids: [], item_id: '' })} className="size-4 accent-[#2563EB]" /> Semua produk
                            </label>
                            {produk.filter((p) => data.item_ids.includes(String(p.id)) || cocok(p.name, q)).map((p) => (
                                <label key={p.id} className="flex cursor-pointer items-center gap-3 px-4 py-2 text-[13px] hover:bg-[#F7F7F7]">
                                    <input type="checkbox" checked={data.item_ids.includes(String(p.id))} onChange={() => centang(String(p.id))} className="size-4 accent-[#2563EB]" /> {p.name}
                                </label>
                            ))}
                        </div>
                    )}
                    {data.scope === 'product' && data.item_ids.length > 1 && <div className="mt-1.5 text-[12px] font-semibold text-pri">{data.item_ids.length} produk dipilih</div>}
                </Field>
                </>)}
                <Field label="Tipe">
                    <div className="flex rounded-xl bg-[#F4F4F4] p-1">
                        {([['percent', 'Persen'], ['fixed', 'Nominal / unit']] as const).map(([k, l]) => <button type="button" key={k} onClick={() => setData('type', k)} className={`flex-1 rounded-lg py-2 text-[13px] ${data.type === k ? 'bg-white font-semibold text-pri shadow-sm' : 'text-[#5F5F5F]'}`}>{l}</button>)}
                    </div>
                </Field>
                <Field label="Nilai" error={errors.value} hint={data.scope === 'membership' ? 'Per Magic Card terjual. Isi 0 bila tanpa komisi' : data.scope === 'voucher' ? 'Per voucher terjual (persen dari harga jual), untuk voucher yang dicentang di form voucher' : 'Isi 0 bila terapis atau item ini sengaja tanpa komisi'}>
                    <div className="relative">
                        {persen
                            ? <input type="number" min={0} max={100} value={data.value} onChange={(e) => setData('value', e.target.value)} className={`${inputCls} pr-12`} />
                            : <InputRp prefix={false} className={`${inputCls} pr-12`} value={data.value} onChange={(d) => setData('value', d)} />}
                        <span className="absolute right-4 top-3 text-[13px] text-[#8C8C8C]">{persen ? '%' : 'Rp'}</span>
                    </div>
                </Field>
                <Field label="Catatan" error={errors.note} hint="Opsional, mis. alasan aturan ini dibuat">
                    <input value={data.note} onChange={(e) => setData('note', e.target.value)} maxLength={255} className={inputCls} />
                </Field>
                {edit && (
                    <Field label="Status" error={errors.is_active}>
                        <div className="flex items-center gap-3 pt-1"><Toggle on={data.is_active} onChange={(v) => setData('is_active', v)} /><span className="text-[13px]">{data.is_active ? 'Aktif, dipakai untuk transaksi baru' : 'Nonaktif, tidak dipakai'}</span></div>
                    </Field>
                )}
            </div>

            {data.value !== '' && (
                <div className="mt-4 rounded-2xl bg-[#F7F7F7] px-4 py-3 text-[12px] text-[#5F5F5F]">
                    {persen ? <>Contoh: dasar Rp 200.000 x {v}%<div className="mt-1 text-[14px] font-bold text-[#2EAE74]">Komisi {rp(Math.round((200000 * v) / 100))}</div></> : <>Contoh: 2 unit x {rp(v)}<div className="mt-1 text-[14px] font-bold text-[#2EAE74]">Komisi {rp(2 * v)}</div></>}
                </div>
            )}

            <div className="mt-5 grid grid-cols-2 gap-3">
                <Btn type="button" tone="line" onClick={() => { reset(); onSelesai(); }}>Batal</Btn>
                <Btn disabled={processing || data.value === ''}>{edit ? 'Simpan aturan' : data.scope === 'product' && data.item_ids.length > 1 ? `Tambah ${data.item_ids.length} aturan` : 'Tambah aturan'}</Btn>
            </div>
        </form>
    );
}
