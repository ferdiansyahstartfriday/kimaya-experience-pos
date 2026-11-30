import { Head, useForm, usePage } from '@inertiajs/react';
import { useState } from 'react';
import CabangScope, { cabangLabel, type CabangOpt } from '@/Components/CabangScope';
import { Cari, Tabs } from '@/Components/Filter';
import { InputRp, Badge, Btn, Field, Icon, inputCls, Modal, Pager, Th, Toggle, zebra } from '@/Components/ui';
import PengaturanLayout from '@/Layouts/PengaturanLayout';
import type { Paged, SharedProps } from '@/types';

type Diskon = { id: number; name: string; type: 'percent' | 'nominal'; value: number; all_branches: number; is_active: number; branch_ids: number[] | null };
type Props = {
    discounts: Paged<Diskon>;
    counts: { semua: number; aktif: number; nonaktif: number };
    filter: { status: 'aktif' | 'nonaktif' | null; q: string };
    branches: CabangOpt[];
};

const rp = (n: number) => 'Rp ' + n.toLocaleString('id-ID');
const potongan = (d: Pick<Diskon, 'type' | 'value'>) => (d.type === 'percent' ? `${d.value}%` : rp(d.value));

export default function DiskonPage({ discounts, counts, filter, branches }: Props) {
    const { can } = usePage<SharedProps>().props;
    const [form, setForm] = useState<Diskon | 'baru' | null>(null);

    return (
        <PengaturanLayout
            title="Tipe diskon"
            sub="Diskon siap pakai yang dipilih CS di kasir, per item atau per transaksi."
            action={can.pengaturanUbah && <Btn onClick={() => setForm('baru')} className="flex items-center gap-2"><Icon name="plus" className="size-4" /> Tipe diskon baru</Btn>}
        >
            <Head title="Tipe diskon" />
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <Tabs param="status" value={filter.status} items={[{ key: null, label: 'Semua', n: counts.semua }, { key: 'aktif', label: 'Aktif', n: counts.aktif }, { key: 'nonaktif', label: 'Nonaktif', n: counts.nonaktif }]} />
                <Cari initial={filter.q} placeholder="Cari nama diskon" />
            </div>

            <table className="w-full border-separate border-spacing-0 text-[14px]">
                <thead><tr><Th className="w-14">No</Th><Th>Nama diskon</Th><Th>Potongan</Th><Th>Cabang berlaku</Th><Th>Status</Th>{can.pengaturanUbah && <Th>Aksi</Th>}</tr></thead>
                <tbody>
                    {discounts.rows.length === 0 && <tr><td colSpan={6} className="px-4 py-10 text-center text-[#8C8C8C]">Tidak ada tipe diskon yang cocok.</td></tr>}
                    {discounts.rows.map((d, i) => {
                        const label = cabangLabel(d.branch_ids, branches);
                        return (
                            <tr key={d.id} className={zebra(i)}>
                                <td className="px-4 py-3.5 text-[#8C8C8C]">{(discounts.page - 1) * discounts.per + i + 1}</td>
                                <td className={`px-4 py-3.5 font-semibold ${d.is_active ? '' : 'text-[#8C8C8C]'}`}>{d.name}</td>
                                <td className="px-4 py-3.5"><Badge tone={d.type === 'percent' ? 'gold' : 'blue'}>{potongan(d)}</Badge></td>
                                <td className={`px-4 py-3.5 ${label ? 'font-medium' : 'text-[#8C8C8C]'}`}>{label ?? 'Semua cabang'}</td>
                                <td className="px-4 py-3.5"><Toggle on={!!d.is_active} /></td>
                                {can.pengaturanUbah && <td className="px-4 py-3.5"><button onClick={() => setForm(d)} className="rounded-full border border-[#DADADA] px-3 py-1 text-[12px] font-semibold">Edit</button></td>}
                            </tr>
                        );
                    })}
                </tbody>
            </table>
            <Pager total={discounts.total} page={discounts.page} per={discounts.per} noun="tipe diskon" />
            <p className="mt-4 rounded-xl bg-pri-tint px-4 py-3 text-[13px] text-pri">CS tetap bisa mengetik diskon manual di kasir dengan alasan wajib. Diskon member 15% diatur di Membership & poin dan tidak bisa digabung dengan tipe diskon ini maupun kode voucher. Semua diskon tercatat di laporan Ringkasan diskon.</p>

            {form && <DiskonForm diskon={form === 'baru' ? null : form} branches={branches} onClose={() => setForm(null)} />}
        </PengaturanLayout>
    );
}

function DiskonForm({ diskon, branches, onClose }: { diskon: Diskon | null; branches: CabangOpt[]; onClose: () => void }) {
    const { data, setData, post, put, processing, errors } = useForm({
        name: diskon?.name ?? '', type: diskon?.type ?? 'percent', value: diskon ? String(diskon.value) : '',
        scope: (diskon?.branch_ids ? 'some' : 'all') as 'all' | 'some', branch_ids: diskon?.branch_ids ?? ([] as number[]), is_active: diskon ? !!diskon.is_active : true,
    });
    const simpan = (e: React.FormEvent) => {
        e.preventDefault();
        const opt = { preserveScroll: true, onSuccess: onClose };
        diskon ? put(`/pengaturan/diskon/${diskon.id}`, opt) : post('/pengaturan/diskon', opt);
    };

    return (
        <Modal title={diskon ? 'Edit tipe diskon' : 'Tipe diskon baru'} sub="Diskon siap pakai di kasir" onClose={onClose}>
            <form onSubmit={simpan} className="space-y-3">
                <Field label="Nama diskon" error={errors.name} hint="Contoh: Happy Hour Surabaya, Kompensasi, Diskon Staf"><input className={inputCls} value={data.name} onChange={(e) => setData('name', e.target.value)} /></Field>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Field label="Jenis potongan">
                        <div className="grid grid-cols-2 rounded-xl bg-[#F4F4F4] p-1">
                            {([['percent', 'Persen'], ['nominal', 'Nominal']] as const).map(([v, l]) => (
                                <button type="button" key={v} onClick={() => setData('type', v)} className={`rounded-lg py-2 text-[13px] font-semibold ${data.type === v ? 'bg-white text-pri shadow-sm' : 'text-[#5F5F5F]'}`}>{l}</button>
                            ))}
                        </div>
                    </Field>
                    <Field label="Nilai" error={errors.value}>
                        <div className="relative">
                            {data.type === 'nominal' && <span className="absolute left-4 top-3 text-[13px] text-[#8C8C8C]">Rp</span>}
                            {data.type === 'nominal'
                                ? <InputRp prefix={false} className={`${inputCls} pl-11`} value={data.value} onChange={(d) => setData('value', d)} />
                                : <input type="number" min="1" max={100} className={`${inputCls} pr-9`} value={data.value} onChange={(e) => setData('value', e.target.value)} />}
                            {data.type === 'percent' && <span className="absolute right-4 top-3 text-[13px] text-[#8C8C8C]">%</span>}
                        </div>
                    </Field>
                </div>
                <CabangScope scope={data.scope} ids={data.branch_ids} branches={branches} error={errors.branch_ids} onScope={(v) => setData('scope', v)} onIds={(v) => setData('branch_ids', v)} />
                <div className="flex items-center gap-3 border-t border-[#EEE] pt-4">
                    <span className="text-[13px] font-medium">Status</span>
                    <Toggle on={data.is_active} onChange={(v) => setData('is_active', v)} />
                    <span className="text-[13px]">{data.is_active ? 'Aktif, muncul di kasir' : 'Nonaktif, tidak muncul di kasir'}</span>
                </div>
                <div className="grid grid-cols-2 gap-3 pt-2">
                    <Btn type="button" tone="line" onClick={onClose}>Batal</Btn>
                    <Btn disabled={processing}>{diskon ? 'Simpan perubahan' : 'Simpan diskon'}</Btn>
                </div>
            </form>
        </Modal>
    );
}
