import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import { useState } from 'react';
import { shortName, type CabangOpt } from '@/Components/CabangScope';
import { visit } from '@/Components/Filter';
import { Badge, Btn, Field, JamInput, Th, inputCls, Modal, zebra } from '@/Components/ui';
import { tglHari } from '@/lib/format';
import KartuLayout from '@/Layouts/KartuLayout';
import type { SharedProps } from '@/types';

type Baris = { id: number; name: string; category: 'terapis' | 'cs'; aktif: boolean; status: 'kerja' | 'libur' | 'cuti'; jadwal: string | null; masuk: string | null; pulang: string | null; durasi: number | null; telat: number | null; note: string | null };
type Props = { rows: Baris[]; branches: CabangOpt[]; cabang: number; tgl: string; today: string; prev: string; next: string | null; jumlah: Partial<Record<'terapis' | 'cs', number>> };

const jam = (s: string | null) => (s ? s.replace(':', '.') : '-');
const lama = (m: number) => (m >= 60 ? `${Math.floor(m / 60)}j ${m % 60}m` : `${m}m`);

// Tab ketiga menu Staff: CS mencatat jam masuk dan pulang staf (staf tidak punya akun). Dipakai laporan Kehadiran staf.
export default function Kehadiran({ rows, branches, cabang, tgl, today, prev, next, jumlah }: Props) {
    const { can, errors } = usePage<SharedProps>().props;
    const [ubah, setUbah] = useState<Baris | null>(null);
    const [proses, setProses] = useState<number | null>(null);
    const hariIni = tgl === today;
    const hadir = rows.filter((r) => r.masuk).length;
    const terjadwal = rows.filter((r) => r.status === 'kerja').length;
    const nav = 'grid size-8 place-items-center rounded-full text-[16px] hover:bg-white disabled:opacity-30';
    const catat = (r: Baris, jenis: 'masuk' | 'pulang') => {
        setProses(r.id);
        router.post(`/terapis/${r.id}/kehadiran`, { jenis }, { preserveScroll: true, onFinish: () => setProses(null) });
    };

    return (
        <KartuLayout title="Terapis & CS" sub="Catat jam masuk dan pulang staf setiap hari. Telat dihitung dari jadwal kerja hari itu.">
            <Head title="Kehadiran staf" />
            <div className="mb-4 inline-flex rounded-full bg-[#F4F4F4] p-1">
                <Link href={`/terapis?cabang=${cabang}`} className="rounded-full px-5 py-1.5 text-[13px] text-[#5F5F5F]">Terapis ({jumlah.terapis ?? 0})</Link>
                <Link href={`/terapis?cabang=${cabang}&kategori=cs`} className="rounded-full px-5 py-1.5 text-[13px] text-[#5F5F5F]">CS ({jumlah.cs ?? 0})</Link>
                <span className="rounded-full bg-white px-5 py-1.5 text-[13px] font-semibold text-pri shadow-sm">Kehadiran</span>
            </div>
            <div className="mb-4 flex flex-wrap items-center gap-3">
                <select value={cabang} onChange={(e) => visit({ cabang: e.target.value })} className="h-10 rounded-full bg-[#F4F4F4] px-5 text-[13px] font-medium outline-none">
                    {branches.map((b) => <option key={b.id} value={b.id}>{shortName(b.name)}</option>)}
                </select>
                <div className="flex items-center rounded-full bg-[#F4F4F4] px-1.5">
                    <button aria-label="Hari sebelumnya" className={nav} onClick={() => visit({ tgl: prev })}>&lsaquo;</button>
                    <input type="date" max={today} value={tgl} onChange={(e) => e.target.value && visit({ tgl: e.target.value })} className="h-8 bg-transparent px-2 text-center text-[13px] font-semibold outline-none" />
                    <button aria-label="Hari berikutnya" className={nav} disabled={!next} onClick={() => next && visit({ tgl: next })}>&rsaquo;</button>
                </div>
                {!hariIni && <button onClick={() => visit({ tgl: null })} className="text-[13px] font-semibold text-pri">Hari ini</button>}
                <div className="ml-auto text-[13px] text-[#5F5F5F]">{tglHari(tgl)} &middot; <b className="text-[#2B2B2B]">{hadir}</b> hadir dari {terjadwal} terjadwal</div>
            </div>
            {errors.jenis && <div className="mb-3 rounded-xl bg-[#FDE8E6] px-4 py-2 text-[13px] text-[#E5483B]">{errors.jenis}</div>}

            <div className="overflow-x-auto">
                <table className="w-full border-separate border-spacing-0 text-[13px]">
                    <thead><tr><Th className="w-12">No</Th><Th>Staf</Th><Th>Jadwal</Th><Th>Masuk</Th><Th>Pulang</Th><Th>Durasi</Th><Th>Telat</Th>{can.stafUbah && <Th>Aksi</Th>}</tr></thead>
                    <tbody>
                        {rows.length === 0 && <tr><td colSpan={8} className="px-3 py-10 text-center text-[#8C8C8C]">Belum ada staf aktif di cabang ini.</td></tr>}
                        {rows.map((r, i) => (
                            <tr key={r.id} className={zebra(i)}>
                                <td className="px-3 py-3 text-[#8C8C8C]">{i + 1}</td>
                                <td className="px-3 py-3"><div className="flex items-center gap-2 font-semibold">{r.name}<Badge tone={r.category === 'cs' ? 'purple' : 'blue'}>{r.category === 'cs' ? 'CS' : 'Terapis'}</Badge></div>{r.note && <div className="text-[11px] text-[#8C8C8C]">{r.note}</div>}</td>
                                <td className="px-3 py-3">{r.jadwal ? jam(r.jadwal.slice(0, 5)) + ' - ' + jam(r.jadwal.slice(6)) : <span className="text-[#8C8C8C]">{r.status === 'cuti' ? 'Cuti' : 'Libur'}</span>}</td>
                                <td className="px-3 py-3 font-semibold">{jam(r.masuk)}</td>
                                <td className="px-3 py-3 font-semibold">{jam(r.pulang)}</td>
                                <td className="px-3 py-3">{r.durasi !== null ? lama(r.durasi) : '-'}</td>
                                <td className={`px-3 py-3 ${r.telat ? 'font-semibold text-[#E5483B]' : 'text-[#8C8C8C]'}`}>{r.telat ? lama(r.telat) : '-'}</td>
                                {can.stafUbah && (
                                    <td className="whitespace-nowrap px-3 py-2">
                                        <div className="flex items-center gap-2">
                                            {hariIni && !r.masuk && <button disabled={proses === r.id} onClick={() => catat(r, 'masuk')} className="rounded-full bg-pri px-4 py-1.5 text-[12px] font-semibold text-white disabled:opacity-50">Masuk</button>}
                                            {hariIni && r.masuk && !r.pulang && <button disabled={proses === r.id} onClick={() => catat(r, 'pulang')} className="rounded-full bg-[#2EAE74] px-4 py-1.5 text-[12px] font-semibold text-white disabled:opacity-50">Pulang</button>}
                                            <button onClick={() => setUbah(r)} className="rounded-full border border-[#DADADA] px-3 py-1 text-[12px] font-semibold">Ubah</button>
                                        </div>
                                    </td>
                                )}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            <p className="mt-4 rounded-xl bg-pri-tint px-4 py-3 text-[13px] text-pri">Tombol Masuk dan Pulang mencatat jam sekarang. Pakai Ubah untuk mengoreksi jam atau mengisi hari yang terlewat.</p>

            {ubah && <UbahJam key={ubah.id} baris={ubah} tgl={tgl} onClose={() => setUbah(null)} />}
        </KartuLayout>
    );
}

function UbahJam({ baris, tgl, onClose }: { baris: Baris; tgl: string; onClose: () => void }) {
    const { data, setData, put, processing, errors } = useForm({ tgl, masuk: baris.masuk ?? '', pulang: baris.pulang ?? '', note: baris.note ?? '' });
    const simpan = (e: React.FormEvent) => {
        e.preventDefault();
        put(`/terapis/${baris.id}/kehadiran`, { preserveScroll: true, onSuccess: onClose });
    };
    const kotak = `${inputCls} !w-[76px] px-2`;

    return (
        <Modal title={`Ubah kehadiran ${baris.name}`} sub={`${tglHari(tgl)}${baris.jadwal ? ` · jadwal ${baris.jadwal.replace(/:/g, '.')}` : ''}`} onClose={onClose}>
            <form onSubmit={simpan} className="space-y-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <Field label="Jam masuk" error={errors.masuk}><JamInput kosong="--" value={data.masuk} onChange={(v) => setData('masuk', v)} className={kotak} /></Field>
                    <Field label="Jam pulang" error={errors.pulang}><JamInput kosong="--" value={data.pulang} onChange={(v) => setData('pulang', v)} className={kotak} /></Field>
                </div>
                <Field label="Catatan (opsional)" error={errors.note}><input className={inputCls} value={data.note} onChange={(e) => setData('note', e.target.value)} placeholder="Mis. izin pulang awal, lupa absen" /></Field>
                {errors.tgl && <p className="text-[12px] text-[#E5483B]">{errors.tgl}</p>}
                <div className="grid grid-cols-2 gap-3">
                    <Btn type="button" tone="line" onClick={onClose}>Batal</Btn>
                    <Btn disabled={processing}>Simpan</Btn>
                </div>
            </form>
        </Modal>
    );
}
