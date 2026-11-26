import { Head, router, useForm, usePage } from '@inertiajs/react';
import { useState } from 'react';
import { Badge, Btn, Field, Icon, inputCls, Modal, Pager, Th, Toggle, zebra } from '@/Components/ui';
import PengaturanLayout from '@/Layouts/PengaturanLayout';
import type { Paged, SharedProps } from '@/types';

type Branch = {
    id: number; code: string; name: string; address: string | null; phone: string | null; opening_hours: string | null;
    tax_enabled: number; tax_percent: string; service_enabled: number; service_percent: string;
    price_mode: 'exclusive' | 'inclusive'; is_active: number;
};

const kosong = { code: '', name: '', address: '', phone: '', opening_hours: '', tax_enabled: false, tax_percent: '', service_enabled: false, service_percent: '', price_mode: 'exclusive', is_active: true };
const pct = (on: number, v: string) => (on ? `${Number(v)}%` : 'Nonaktif');

export default function Cabang({ branches }: { branches: Paged<Branch> }) {
    const { can, errors } = usePage<SharedProps>().props;
    const [form, setForm] = useState<Branch | 'baru' | null>(null);
    const [hapus, setHapus] = useState<Branch | null>(null);

    return (
        <PengaturanLayout
            title="Cabang, pajak & service charge"
            sub="Persen yang berlaku disalin ke transaksi saat disimpan, jadi perubahan tidak mengubah transaksi lama."
            action={can.pengaturanUbah && <Btn onClick={() => setForm('baru')} className="flex items-center gap-2"><Icon name="plus" className="size-4" /> Cabang baru</Btn>}
        >
            <Head title="Cabang & pajak" />
            <table className="w-full border-separate border-spacing-0 text-[14px]">
                <thead>
                    <tr><Th className="w-14">No</Th><Th>Cabang</Th><Th>Pajak</Th><Th>Service charge</Th><Th>Mode harga</Th><Th>Status</Th>{can.pengaturanUbah && <Th>Aksi</Th>}</tr>
                </thead>
                <tbody>
                    {branches.rows.map((b, i) => (
                        <tr key={b.id} className={zebra(i)}>
                            <td className="px-4 py-3 text-[#8C8C8C]">{(branches.page - 1) * branches.per + i + 1}</td>
                            <td className="px-4 py-3"><div className="font-semibold">{b.name.replace(/^Kimaya Experience /, '')}</div><div className="text-[11px] text-[#8C8C8C]">{b.code} &middot; {b.address}</div></td>
                            <td className="px-4 py-3"><span className="flex items-center gap-2"><Toggle on={!!b.tax_enabled} /> {pct(b.tax_enabled, b.tax_percent)}</span></td>
                            <td className="px-4 py-3"><span className="flex items-center gap-2"><Toggle on={!!b.service_enabled} /> {pct(b.service_enabled, b.service_percent)}</span></td>
                            <td className="px-4 py-3"><Badge tone={b.price_mode === 'inclusive' ? 'gold' : 'grey'}>{b.price_mode === 'inclusive' ? 'Inclusive' : 'Exclusive'}</Badge></td>
                            <td className="px-4 py-3"><Badge tone={b.is_active ? 'green' : 'grey'}>{b.is_active ? 'Aktif' : 'Nonaktif'}</Badge></td>
                            {can.pengaturanUbah && (
                                <td className="px-4 py-3">
                                    <div className="flex gap-2">
                                        <button onClick={() => setForm(b)} className="rounded-full border border-[#DADADA] px-3 py-1 text-[12px] font-semibold">Edit</button>
                                        <button onClick={() => setHapus(b)} className="rounded-full bg-[#FDE8E6] px-3 py-1 text-[12px] font-semibold text-[#E5483B]">Hapus</button>
                                    </div>
                                </td>
                            )}
                        </tr>
                    ))}
                </tbody>
            </table>
            <Pager total={branches.total} page={branches.page} per={branches.per} noun="cabang" />

            {form && <CabangForm branch={form === 'baru' ? null : form} onClose={() => setForm(null)} />}

            {hapus && (
                <Modal title="Hapus cabang?" sub={hapus.name} onClose={() => setHapus(null)}>
                    {errors.hapus && <p className="mb-3 rounded-xl bg-[#FDE8E6] p-3 text-[13px] text-[#E5483B]">{errors.hapus}</p>}
                    <p className="text-[14px] text-[#5F5F5F]">Cabang yang sudah punya akun atau transaksi tidak bisa dihapus, nonaktifkan lewat Edit.</p>
                    <div className="mt-5 grid grid-cols-2 gap-3">
                        <Btn tone="line" onClick={() => setHapus(null)}>Batal</Btn>
                        <Btn tone="danger" onClick={() => router.delete(`/pengaturan/cabang/${hapus.id}`, { preserveScroll: true, onSuccess: () => setHapus(null) })}>Hapus</Btn>
                    </div>
                </Modal>
            )}
        </PengaturanLayout>
    );
}

function CabangForm({ branch, onClose }: { branch: Branch | null; onClose: () => void }) {
    const { data, setData, post, put, processing, errors } = useForm(branch ? {
        ...branch, address: branch.address ?? '', phone: branch.phone ?? '', opening_hours: branch.opening_hours ?? '',
        tax_enabled: !!branch.tax_enabled, service_enabled: !!branch.service_enabled, is_active: !!branch.is_active,
        tax_percent: String(Number(branch.tax_percent)), service_percent: String(Number(branch.service_percent)),
    } : kosong);
    const simpan = (e: React.FormEvent) => {
        e.preventDefault();
        const opt = { preserveScroll: true, onSuccess: onClose };
        branch ? put(`/pengaturan/cabang/${branch.id}`, opt) : post('/pengaturan/cabang', opt);
    };
    const persen = (on: 'tax_enabled' | 'service_enabled', val: 'tax_percent' | 'service_percent') => (
        <div className="flex items-center gap-3">
            <Toggle on={data[on]} onChange={(v) => setData(on, v)} />
            <div className="relative flex-1">
                <input type="number" step="0.01" min="0" max="100" disabled={!data[on]} value={data[val]} onChange={(e) => setData(val, e.target.value)} className={`${inputCls} pr-9 disabled:bg-[#F7F7F7]`} />
                <span className="absolute right-4 top-3 text-[13px] text-[#8C8C8C]">%</span>
            </div>
        </div>
    );

    return (
        <Modal title={branch ? 'Edit cabang' : 'Cabang baru'} sub={branch?.name} onClose={onClose}>
            <form onSubmit={simpan} className="grid grid-cols-2 gap-x-4 gap-y-3">
                <Field label="Kode" hint="Dipakai di nomor faktur" error={errors.code}><input className={`${inputCls} uppercase`} maxLength={10} value={data.code} onChange={(e) => setData('code', e.target.value)} /></Field>
                <Field label="Nama cabang" error={errors.name}><input className={inputCls} value={data.name} onChange={(e) => setData('name', e.target.value)} /></Field>
                <Field label="Alamat" error={errors.address} className="col-span-2"><input className={inputCls} value={data.address} onChange={(e) => setData('address', e.target.value)} /></Field>
                <Field label="Telepon" error={errors.phone}><input className={inputCls} value={data.phone} onChange={(e) => setData('phone', e.target.value)} /></Field>
                <Field label="Jam buka" error={errors.opening_hours}><input className={inputCls} placeholder="10.00 - 21.00" value={data.opening_hours} onChange={(e) => setData('opening_hours', e.target.value)} /></Field>

                <h3 className="col-span-2 mt-2 border-t border-[#EEE] pt-4 text-[15px] font-semibold">Pajak & service charge</h3>
                <Field label="Pajak" error={errors.tax_percent}>{persen('tax_enabled', 'tax_percent')}</Field>
                <Field label="Service charge" error={errors.service_percent}>{persen('service_enabled', 'service_percent')}</Field>
                <div className="col-span-2 flex items-center gap-4">
                    <div className="flex rounded-xl bg-[#F4F4F4] p-1">
                        {(['exclusive', 'inclusive'] as const).map((m) => (
                            <button type="button" key={m} onClick={() => setData('price_mode', m)} className={`rounded-lg px-6 py-2 text-[13px] font-semibold capitalize ${data.price_mode === m ? 'bg-white text-pri shadow-sm' : 'text-[#5F5F5F]'}`}>{m}</button>
                        ))}
                    </div>
                    <span className="text-[12px] text-[#8C8C8C]">{data.price_mode === 'exclusive' ? 'Exclusive: pajak ditambahkan di atas harga' : 'Inclusive: pajak sudah termasuk di harga, struk menampilkan rinciannya'}</span>
                </div>

                <div className="col-span-2 flex items-center gap-3 border-t border-[#EEE] pt-4">
                    <span className="text-[15px] font-semibold">Status cabang</span>
                    <Toggle on={data.is_active} onChange={(v) => setData('is_active', v)} />
                    <span className="text-[13px]">{data.is_active ? 'Aktif, bisa dipakai transaksi' : 'Nonaktif'}</span>
                </div>
                <Btn type="button" tone="line" onClick={onClose} className="col-span-1">Batal</Btn>
                <Btn disabled={processing}>{branch ? 'Simpan perubahan' : 'Simpan cabang'}</Btn>
            </form>
        </Modal>
    );
}
