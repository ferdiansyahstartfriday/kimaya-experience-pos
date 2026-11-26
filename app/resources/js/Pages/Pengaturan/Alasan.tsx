import { Head, useForm, usePage } from '@inertiajs/react';
import { useState } from 'react';
import { Btn, Field, inputCls, Modal, Pager, Th, Toggle, zebra } from '@/Components/ui';
import PengaturanLayout from '@/Layouts/PengaturanLayout';
import type { Paged, SharedProps } from '@/types';

type Alasan = { id: number; name: string; is_active: number };

export default function AlasanPage({ reasons }: { reasons: Paged<Alasan> }) {
    const { can } = usePage<SharedProps>().props;
    const [edit, setEdit] = useState<Alasan | null>(null);
    const tambah = useForm({ name: '' });

    return (
        <PengaturanLayout title="Alasan pembatalan" sub="Wajib dipilih CS saat agenda dibatalkan atau customer tidak datang (no-show).">
            <Head title="Alasan pembatalan" />
            {can.pengaturanUbah && (
                <form onSubmit={(e) => { e.preventDefault(); tambah.post('/pengaturan/alasan', { preserveScroll: true, onSuccess: () => tambah.reset() }); }} className="mb-5">
                    <Field label="Tambah alasan" error={tambah.errors.name}>
                        <div className="flex gap-4">
                            <input className={inputCls} placeholder="Contoh: Customer pindah jadwal ke cabang lain" value={tambah.data.name} onChange={(e) => tambah.setData('name', e.target.value)} />
                            <Btn disabled={tambah.processing || !tambah.data.name.trim()} className="w-44 shrink-0">Tambah</Btn>
                        </div>
                    </Field>
                </form>
            )}

            <table className="w-full border-separate border-spacing-0 text-[14px]">
                <thead><tr><Th className="w-14">No</Th><Th>Alasan</Th><Th>Status</Th>{can.pengaturanUbah && <Th>Aksi</Th>}</tr></thead>
                <tbody>
                    {reasons.rows.length === 0 && <tr><td colSpan={4} className="px-4 py-10 text-center text-[#8C8C8C]">Belum ada alasan. Tambahkan lewat kolom di atas.</td></tr>}
                    {reasons.rows.map((r, i) => (
                        <tr key={r.id} className={zebra(i)}>
                            <td className="px-4 py-3.5 text-[#8C8C8C]">{(reasons.page - 1) * reasons.per + i + 1}</td>
                            <td className={`px-4 py-3.5 font-semibold ${r.is_active ? '' : 'text-[#8C8C8C]'}`}>{r.name}</td>
                            <td className="px-4 py-3.5"><span className="flex items-center gap-2 text-[12px] font-medium"><Toggle on={!!r.is_active} /> {r.is_active ? 'Aktif' : 'Nonaktif'}</span></td>
                            {can.pengaturanUbah && <td className="px-4 py-3.5"><button onClick={() => setEdit(r)} className="rounded-full border border-[#DADADA] px-3 py-1 text-[12px] font-semibold">Edit</button></td>}
                        </tr>
                    ))}
                </tbody>
            </table>
            <Pager total={reasons.total} page={reasons.page} per={reasons.per} noun="alasan" />

            {edit && <AlasanForm alasan={edit} onClose={() => setEdit(null)} />}
        </PengaturanLayout>
    );
}

function AlasanForm({ alasan, onClose }: { alasan: Alasan; onClose: () => void }) {
    const { data, setData, put, processing, errors } = useForm({ name: alasan.name, is_active: !!alasan.is_active });
    return (
        <Modal title="Edit alasan" sub="Alasan nonaktif tidak muncul lagi di pilihan, riwayat lama tetap utuh" onClose={onClose}>
            <form onSubmit={(e) => { e.preventDefault(); put(`/pengaturan/alasan/${alasan.id}`, { preserveScroll: true, onSuccess: onClose }); }} className="space-y-3">
                <Field label="Alasan" error={errors.name}><input className={inputCls} value={data.name} onChange={(e) => setData('name', e.target.value)} /></Field>
                <div className="flex items-center gap-3 border-t border-[#EEE] pt-4">
                    <span className="text-[13px] font-medium">Status</span>
                    <Toggle on={data.is_active} onChange={(v) => setData('is_active', v)} />
                    <span className="text-[13px]">{data.is_active ? 'Aktif' : 'Nonaktif'}</span>
                </div>
                <div className="grid grid-cols-2 gap-3 pt-2">
                    <Btn type="button" tone="line" onClick={onClose}>Batal</Btn>
                    <Btn disabled={processing}>Simpan perubahan</Btn>
                </div>
            </form>
        </Modal>
    );
}
