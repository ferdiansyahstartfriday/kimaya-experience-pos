import { Head, useForm, usePage } from '@inertiajs/react';
import { useState } from 'react';
import { Badge, Btn, Field, Icon, inputCls, Modal, Pager, Th, Toggle, zebra } from '@/Components/ui';
import PengaturanLayout from '@/Layouts/PengaturanLayout';
import type { Paged, SharedProps } from '@/types';

type Metode = { id: number; name: string; type: Tipe; is_active: number; branch_ids: number[] | null };
type Tipe = 'cash' | 'qris' | 'edc' | 'transfer' | 'voucher' | 'point';
type Cabang = { id: number; name: string };

const TIPE = { cash: ['Tunai', 'green'], qris: ['QRIS', 'blue'], edc: ['EDC', 'purple'], transfer: ['Transfer', 'gold'], voucher: ['Voucher', 'red'], point: ['Poin', 'gold'] } as const;
const REF = { cash: 'Tidak dipakai', voucher: 'Kode voucher', point: 'Khusus member', qris: 'Opsional', edc: 'Opsional', transfer: 'Opsional' } as const;
const short = (n: string) => n.replace(/^Kimaya Experience /, '');

// "Semua cabang" bila tanpa batasan; selain itu tiga nama pertama + "+N"
const cabangLabel = (m: Metode, branches: Cabang[]) => {
    if (!m.branch_ids) return null;
    const nama = branches.filter((b) => m.branch_ids!.includes(b.id)).map((b) => short(b.name));
    return nama.slice(0, 3).join(', ') + (nama.length > 3 ? ` +${nama.length - 3}` : '');
};

export default function MetodePage({ methods, branches }: { methods: Paged<Metode>; branches: Cabang[] }) {
    const { can } = usePage<SharedProps>().props;
    const [form, setForm] = useState<Metode | 'baru' | null>(null);

    return (
        <PengaturanLayout
            title="Metode bayar"
            sub="Dicatat manual, tanpa integrasi mesin EDC/QRIS. Tanpa batasan cabang = berlaku di semua cabang."
            action={can.pengaturanUbah && <Btn onClick={() => setForm('baru')} className="flex items-center gap-2"><Icon name="plus" className="size-4" /> Metode baru</Btn>}
        >
            <Head title="Metode bayar" />
            <table className="w-full border-separate border-spacing-0 text-[14px]">
                <thead><tr><Th className="w-14">No</Th><Th>Nama</Th><Th>Tipe</Th><Th>Cabang berlaku</Th><Th>Nomor referensi</Th><Th>Status</Th>{can.pengaturanUbah && <Th>Aksi</Th>}</tr></thead>
                <tbody>
                    {methods.rows.map((m, i) => {
                        const label = cabangLabel(m, branches);
                        return (
                            <tr key={m.id} className={zebra(i)}>
                                <td className="px-4 py-3.5 text-[#8C8C8C]">{(methods.page - 1) * methods.per + i + 1}</td>
                                <td className={`whitespace-nowrap px-4 py-3.5 font-semibold ${m.is_active ? '' : 'text-[#8C8C8C]'}`}>{m.name}</td>
                                <td className="px-4 py-3.5"><Badge tone={TIPE[m.type][1]}>{TIPE[m.type][0]}</Badge></td>
                                <td className={`px-4 py-3.5 ${label ? 'font-medium' : 'text-[#8C8C8C]'}`}>{label ?? 'Semua cabang'}</td>
                                <td className="whitespace-nowrap px-4 py-3.5 text-[#5F5F5F]">{REF[m.type]}</td>
                                <td className="px-4 py-3.5"><span className="flex items-center gap-2 text-[12px] font-medium"><Toggle on={!!m.is_active} /> {m.is_active ? 'Aktif' : 'Nonaktif'}</span></td>
                                {can.pengaturanUbah && <td className="px-4 py-3.5"><button onClick={() => setForm(m)} className="rounded-full border border-[#DADADA] px-3 py-1 text-[12px] font-semibold">Edit</button></td>}
                            </tr>
                        );
                    })}
                </tbody>
            </table>
            <Pager total={methods.total} page={methods.page} per={methods.per} noun="metode" />
            <p className="mt-4 rounded-xl bg-pri-tint px-4 py-2.5 text-[13px] text-pri">Metode yang sudah dipakai transaksi tidak bisa dihapus, hanya dinonaktifkan. Settlement harian dicocokkan per metode.</p>

            {form && <MetodeForm metode={form === 'baru' ? null : form} branches={branches} onClose={() => setForm(null)} />}
        </PengaturanLayout>
    );
}

function MetodeForm({ metode, branches, onClose }: { metode: Metode | null; branches: Cabang[]; onClose: () => void }) {
    const { data, setData, post, put, processing, errors } = useForm({
        name: metode?.name ?? '', type: metode?.type ?? 'edc', is_active: metode ? !!metode.is_active : true,
        scope: metode?.branch_ids ? 'some' : 'all', branch_ids: metode?.branch_ids ?? ([] as number[]),
    });
    const simpan = (e: React.FormEvent) => {
        e.preventDefault();
        const opt = { preserveScroll: true, onSuccess: onClose };
        metode ? put(`/pengaturan/metode/${metode.id}`, opt) : post('/pengaturan/metode', opt);
    };
    const pilih = (id: number) => setData('branch_ids', data.branch_ids.includes(id) ? data.branch_ids.filter((x) => x !== id) : [...data.branch_ids, id]);

    return (
        <Modal title={metode ? 'Edit metode bayar' : 'Metode baru'} sub={metode ? `Tipe ${TIPE[metode.type][0]} tidak bisa diubah` : 'Dicatat manual, tanpa integrasi mesin'} onClose={onClose}>
            <form onSubmit={simpan} className="space-y-3">
                <div className="grid grid-cols-2 gap-4">
                    <Field label="Nama" error={errors.name} hint="Contoh: EDC BCA, Transfer BCA"><input className={inputCls} value={data.name} onChange={(e) => setData('name', e.target.value)} /></Field>
                    <Field label="Tipe" error={errors.type}>
                        {metode
                            ? <div className={`${inputCls} flex items-center bg-[#F7F7F7]`}>{TIPE[metode.type][0]}</div>
                            : <select className={inputCls} value={data.type} onChange={(e) => setData('type', e.target.value as Tipe)}>{(['cash', 'qris', 'edc', 'transfer'] as const).map((t) => <option key={t} value={t}>{TIPE[t][0]}</option>)}</select>}
                    </Field>
                </div>

                <Field label="Cabang berlaku" error={errors.branch_ids}>
                    <div className="flex w-fit rounded-xl bg-[#F4F4F4] p-1">
                        {([['all', 'Semua cabang'], ['some', 'Cabang tertentu']] as const).map(([v, l]) => (
                            <button type="button" key={v} onClick={() => setData('scope', v)} className={`rounded-lg px-5 py-2 text-[13px] font-semibold ${data.scope === v ? 'bg-white text-pri shadow-sm' : 'text-[#5F5F5F]'}`}>{l}</button>
                        ))}
                    </div>
                </Field>
                {data.scope === 'some' && (
                    <div className="grid max-h-44 grid-cols-3 gap-2 overflow-y-auto rounded-xl border border-[#E4E4E4] p-3">
                        {branches.map((b) => (
                            <label key={b.id} className="flex items-center gap-2 text-[13px]"><input type="checkbox" className="size-4 accent-[#2563EB]" checked={data.branch_ids.includes(b.id)} onChange={() => pilih(b.id)} />{short(b.name)}</label>
                        ))}
                    </div>
                )}

                <div className="flex items-center gap-3 border-t border-[#EEE] pt-4">
                    <span className="text-[13px] font-medium">Status</span>
                    <Toggle on={data.is_active} onChange={(v) => setData('is_active', v)} />
                    <span className="text-[13px]">{data.is_active ? 'Aktif, muncul di kasir' : 'Nonaktif, tidak muncul di kasir'}</span>
                </div>
                <div className="grid grid-cols-2 gap-3 pt-2">
                    <Btn type="button" tone="line" onClick={onClose}>Batal</Btn>
                    <Btn disabled={processing}>{metode ? 'Simpan perubahan' : 'Simpan metode'}</Btn>
                </div>
            </form>
        </Modal>
    );
}
