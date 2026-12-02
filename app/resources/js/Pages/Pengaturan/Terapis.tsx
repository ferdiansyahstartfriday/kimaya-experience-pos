import { Head, useForm, usePage } from '@inertiajs/react';
import { useState } from 'react';
import { shortName, type CabangOpt } from '@/Components/CabangScope';
import { visit } from '@/Components/Filter';
import { JamInput, Badge, Btn, Field, Icon, inputCls, Modal, Pager, Th, Toggle, zebra } from '@/Components/ui';
import KartuLayout from '@/Layouts/KartuLayout';
import type { Paged, SharedProps } from '@/types';

type Sel = { tipe: 'kerja' | 'libur' | 'cuti'; jam: string | null };
type Jadwal = { weekday: number; start: string; end: string };
type Libur = { date: string; kind: 'libur' | 'cuti'; reason: string | null };
type Kategori = 'terapis' | 'cs';
type Terapis = { id: number; name: string; phone: string | null; is_active: number; branch_id: number; category: Kategori; cells: Sel[]; jadwal: Jadwal[]; libur: Libur[] };
type Props = { therapists: Paged<Terapis>; branches: CabangOpt[]; cabang: number; kategori: Kategori; jumlah: Partial<Record<Kategori, number>>; days: string[]; today: string; prev: string; next: string };

const HARI = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'];
const SINGKAT = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];
const BULAN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
// 'YYYY-MM-DD' dibaca sebagai UTC supaya tidak bergeser oleh zona waktu browser
const tgl = (s: string) => new Date(s + 'T00:00:00Z');
const hariTgl = (s: string) => `${SINGKAT[(tgl(s).getUTCDay() + 6) % 7]}, ${String(tgl(s).getUTCDate()).padStart(2, '0')} ${BULAN[tgl(s).getUTCMonth()]} ${tgl(s).getUTCFullYear()}`;
const rentang = (days: string[]) => {
    const a = tgl(days[0]), b = tgl(days[6]);
    return `${a.getUTCDate()}${a.getUTCMonth() !== b.getUTCMonth() ? ' ' + BULAN[a.getUTCMonth()] : ''} - ${b.getUTCDate()} ${BULAN[b.getUTCMonth()]} ${b.getUTCFullYear()}`;
};
const LABEL: Record<Kategori, string> = { terapis: 'Terapis', cs: 'CS' };
const CHIP = { kerja: 'bg-pri-tint text-pri', libur: 'bg-[#EFEFEF] text-[#8C8C8C]', cuti: 'bg-[#FDE8E6] text-[#E5483B]' };

export default function TerapisPage({ therapists, branches, cabang, kategori, jumlah, days, today, prev, next }: Props) {
    const { can } = usePage<SharedProps>().props;
    const [form, setForm] = useState<Terapis | 'baru' | null>(null);
    const namaCabang = shortName(branches.find((b) => b.id === cabang)?.name ?? '');
    const nav = 'grid size-8 place-items-center rounded-full text-[16px] hover:bg-white';

    return (
        <KartuLayout
            title="Terapis & CS"
            sub="Jam kerja mingguan dan libur per tanggal. CS dipilih sebagai CS bertugas di kasir dan mendapat komisi penjualan voucher dan Magic Card."
            action={can.pengaturanUbah && <Btn onClick={() => setForm('baru')} className="flex items-center gap-2"><Icon name="plus" className="size-4" /> {LABEL[kategori]} baru</Btn>}
        >
            <Head title="Terapis & CS" />
            <div className="mb-4 inline-flex rounded-full bg-[#F4F4F4] p-1">
                {(['terapis', 'cs'] as const).map((k) => <button key={k} onClick={() => visit({ kategori: k === 'terapis' ? null : k })} className={`rounded-full px-5 py-1.5 text-[13px] ${kategori === k ? 'bg-white font-semibold text-pri shadow-sm' : 'text-[#5F5F5F]'}`}>{LABEL[k]} ({jumlah[k] ?? 0})</button>)}
            </div>
            <div className="mb-4 flex items-center gap-3">
                <select value={cabang} onChange={(e) => visit({ cabang: e.target.value })} className="h-10 rounded-full bg-[#F4F4F4] px-5 text-[13px] font-medium outline-none">
                    {branches.map((b) => <option key={b.id} value={b.id}>{shortName(b.name)}</option>)}
                </select>
                <div className="flex items-center rounded-full bg-[#F4F4F4] px-1.5">
                    <button className={nav} onClick={() => visit({ minggu: prev })}>&lsaquo;</button>
                    <span className="w-44 text-center text-[13px] font-semibold">{rentang(days)}</span>
                    <button className={nav} onClick={() => visit({ minggu: next })}>&rsaquo;</button>
                </div>
                <div className="ml-auto flex gap-4 text-[12px] font-medium text-[#5F5F5F]">
                    {([['kerja', 'Kerja'], ['libur', 'Libur'], ['cuti', 'Cuti']] as const).map(([k, l]) => <span key={k} className="flex items-center gap-1.5"><i className={`size-3 rounded-[3px] border ${k === 'kerja' ? 'border-pri bg-pri-tint' : k === 'libur' ? 'border-[#8C8C8C] bg-[#EFEFEF]' : 'border-[#E5483B] bg-[#FDE8E6]'}`} />{l}</span>)}
                </div>
            </div>

            <table className="w-full border-separate border-spacing-0 text-[13px]">
                <thead>
                    <tr>
                        <Th className="!px-3">No</Th><Th className="!px-3">{LABEL[kategori]}</Th>
                        {days.map((d, i) => <Th key={d} className={`!px-1 text-center ${d === today ? '!bg-[#1D4ED8]' : ''}`}>{SINGKAT[i]} {tgl(d).getUTCDate()}</Th>)}
                        {can.pengaturanUbah && <Th className="!px-3">Aksi</Th>}
                    </tr>
                </thead>
                <tbody>
                    {therapists.rows.length === 0 && <tr><td colSpan={10} className="px-3 py-10 text-center text-[#8C8C8C]">Belum ada {kategori === 'cs' ? 'CS' : 'terapis'} di cabang ini.</td></tr>}
                    {therapists.rows.map((t, i) => (
                        <tr key={t.id} className={zebra(i)}>
                            <td className="px-3 py-3 text-[#8C8C8C]">{(therapists.page - 1) * therapists.per + i + 1}</td>
                            <td className="whitespace-nowrap px-3 py-3">
                                <div className={`font-semibold ${t.is_active ? '' : 'text-[#8C8C8C]'}`}>{t.name}{!t.is_active && <span className="ml-2 align-middle"><Badge tone="grey">Nonaktif</Badge></span>}</div>
                                <div className="text-[11px] text-[#8C8C8C]">{t.phone ?? '-'}</div>
                            </td>
                            {t.is_active ? t.cells.map((c, d) => (
                                <td key={d} className="px-[3px] py-2"><span className={`block rounded-[10px] py-2 text-center text-[11px] font-semibold ${CHIP[c.tipe]}`}>{c.jam?.replace(/:/g, '.') ??(c.tipe === 'cuti' ? 'Cuti' : 'Libur')}</span></td>
                            )) : <td colSpan={7} className="px-3 py-3 text-[12px] text-[#8C8C8C]">Tidak dijadwalkan, nonaktif</td>}
                            {can.pengaturanUbah && <td className="px-3 py-3"><button onClick={() => setForm(t)} className="rounded-full border border-[#DADADA] px-3 py-1 text-[12px] font-semibold">Edit</button></td>}
                        </tr>
                    ))}
                </tbody>
            </table>
            <Pager total={therapists.total} page={therapists.page} per={therapists.per} noun={`${kategori === 'cs' ? 'CS' : 'terapis'} ${namaCabang}`} />
            <p className="mt-4 rounded-xl bg-pri-tint px-4 py-3 text-[13px] text-pri">Agenda dan kasir memberi peringatan bila terapis dipilih di luar jam kerja, saat libur, atau sedang cuti. Terapis dan CS tidak punya akun login; komisi tetap tercatat atas namanya. CS tidak muncul di pilihan terapis.</p>

            {form && <TerapisForm key={form === 'baru' ? 'baru' : form.id} terapis={form === 'baru' ? null : form} branches={branches} cabang={cabang} kategori={kategori} today={today} onClose={() => setForm(null)} />}
        </KartuLayout>
    );
}

function TerapisForm({ terapis, branches, cabang, kategori, today, onClose }: { terapis: Terapis | null; branches: CabangOpt[]; cabang: number; kategori: Kategori; today: string; onClose: () => void }) {
    const { data, setData, post, put, processing, errors } = useForm({
        name: terapis?.name ?? '', phone: terapis?.phone ?? '', branch_id: String(terapis?.branch_id ?? cabang), category: terapis?.category ?? kategori, is_active: terapis ? !!terapis.is_active : true,
        // 7 baris Senin..Minggu; terapis baru: Senin-Sabtu 10.00-18.00, Minggu libur
        jadwal: HARI.map((_, i) => {
            const j = terapis?.jadwal.find((x) => x.weekday === i + 1);
            return { weekday: i + 1, aktif: terapis ? !!j : i < 6, start: j?.start ?? '10:00', end: j?.end ?? '18:00' };
        }),
        libur: (terapis?.libur ?? []).map((l) => ({ date: l.date, kind: l.kind, reason: l.reason ?? '' })),
    });
    const [baru, setBaru] = useState<{ date: string; kind: 'libur' | 'cuti'; reason: string } | null>(null);

    const hari = (i: number, patch: Partial<(typeof data.jadwal)[number]>) => setData('jadwal', data.jadwal.map((h, j) => (j === i ? { ...h, ...patch } : h)));
    const salin = () => setData('jadwal', data.jadwal.map((h) => (h.aktif ? { ...h, start: data.jadwal[0].start, end: data.jadwal[0].end } : h)));
    const tambahLibur = () => {
        if (!baru?.date || data.libur.some((l) => l.date === baru.date)) return;
        setData('libur', [...data.libur, baru].sort((a, b) => a.date.localeCompare(b.date)));
        setBaru(null);
    };
    const simpan = (e: React.FormEvent) => {
        e.preventDefault();
        const opt = { preserveScroll: true, onSuccess: onClose };
        terapis ? put(`/terapis/${terapis.id}`, opt) : post('/terapis', opt);
    };
    const jam = 'h-9 w-28 rounded-lg border border-[#E4E4E4] px-2 text-center text-[13px] outline-none focus:border-pri disabled:bg-[#F7F7F7]';
    const err = (k: string) => errors[k as keyof typeof errors];

    return (
        <Modal title={terapis ? `Edit ${LABEL[terapis.category]}` : `${LABEL[kategori]} baru`} sub={terapis ? `${terapis.name} · ${branches.find((b) => b.id === terapis.branch_id)?.name ?? ''}` : 'Jam kerja dan libur bisa diubah kapan saja'} onClose={onClose}>
            <form onSubmit={simpan} className="space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Field label="Nama" error={errors.name}><input className={inputCls} value={data.name} onChange={(e) => setData('name', e.target.value)} /></Field>
                    <Field label="No HP" error={errors.phone}><input className={inputCls} value={data.phone} onChange={(e) => setData('phone', e.target.value)} /></Field>
                    <Field label="Cabang" error={errors.branch_id}>
                        <select className={inputCls} value={data.branch_id} onChange={(e) => setData('branch_id', e.target.value)}>{branches.map((b) => <option key={b.id} value={b.id}>{shortName(b.name)}</option>)}</select>
                    </Field>
                    <Field label="Kategori" error={errors.category}>
                        <div className="flex rounded-xl bg-[#F4F4F4] p-1">
                            {(['terapis', 'cs'] as const).map((k) => <button type="button" key={k} onClick={() => setData('category', k)} className={`flex-1 rounded-lg py-2 text-[13px] ${data.category === k ? 'bg-white font-semibold text-pri shadow-sm' : 'text-[#5F5F5F]'}`}>{LABEL[k]}</button>)}
                        </div>
                    </Field>
                    <div>
                        <span className="text-[13px] font-medium">Status</span>
                        <div className="mt-3.5 flex items-center gap-3"><Toggle on={data.is_active} onChange={(v) => setData('is_active', v)} /><span className="text-[13px]">{data.is_active ? 'Aktif, bisa dipilih di kasir' : 'Nonaktif, tidak bisa dipilih'}</span></div>
                    </div>
                </div>

                <div className="border-t border-[#EEE] pt-3">
                    <div className="mb-2 flex items-center justify-between"><span className="text-[15px] font-semibold">Jam kerja mingguan</span><button type="button" onClick={salin} className="text-[12px] font-semibold text-pri">Salin Senin ke semua</button></div>
                    <div className="space-y-2">
                        {data.jadwal.map((h, i) => (
                            <div key={h.weekday}>
                                <div className="grid grid-cols-[44px_72px_1fr] items-center">
                                    <Toggle on={h.aktif} onChange={(v) => hari(i, { aktif: v })} />
                                    <span className={`text-[13px] font-medium ${h.aktif ? '' : 'text-[#8C8C8C]'}`}>{HARI[i]}</span>
                                    {h.aktif ? (
                                        <div className="flex items-center gap-2">
                                            <JamInput className={`${jam} !w-[70px] !text-left`} value={h.start} onChange={(v) => hari(i, { start: v })} />
                                            <span className="text-[#8C8C8C]">-</span>
                                            <JamInput className={`${jam} !w-[70px] !text-left`} value={h.end} onChange={(v) => hari(i, { end: v })} />
                                        </div>
                                    ) : <span className="text-[13px] text-[#8C8C8C]">Libur rutin</span>}
                                </div>
                                {err(`jadwal.${i}.end`) && <span className="ml-[116px] text-[12px] text-[#E5483B]">{err(`jadwal.${i}.end`)}</span>}
                            </div>
                        ))}
                    </div>
                </div>

                <div className="border-t border-[#EEE] pt-3">
                    <div className="mb-2 flex items-center justify-between">
                        <span className="text-[15px] font-semibold">Libur & cuti</span>
                        <button type="button" onClick={() => setBaru(baru ? null : { date: '', kind: 'cuti', reason: '' })} className="rounded-full bg-pri-tint px-4 py-1.5 text-[12px] font-semibold text-pri">+ Tambah</button>
                    </div>
                    {baru && (
                        <div className="mb-2 grid grid-cols-2 sm:grid-cols-[150px_100px_1fr_auto] gap-2">
                            <input type="date" min={today} className="h-9 rounded-lg border border-[#E4E4E4] px-2 text-[13px]" value={baru.date} onChange={(e) => setBaru({ ...baru, date: e.target.value })} />
                            <select className="h-9 rounded-lg border border-[#E4E4E4] px-2 text-[13px]" value={baru.kind} onChange={(e) => setBaru({ ...baru, kind: e.target.value as 'libur' | 'cuti' })}><option value="cuti">Cuti</option><option value="libur">Libur</option></select>
                            <input placeholder="Alasan (opsional)" className="h-9 rounded-lg border border-[#E4E4E4] px-3 text-[13px]" value={baru.reason} onChange={(e) => setBaru({ ...baru, reason: e.target.value })} />
                            <button type="button" onClick={tambahLibur} disabled={!baru.date} className="rounded-lg bg-pri px-4 text-[12px] font-semibold text-white disabled:opacity-50">Tambah</button>
                        </div>
                    )}
                    <div className="max-h-36 space-y-2 overflow-y-auto">
                        {data.libur.length === 0 && <p className="text-[13px] text-[#8C8C8C]">Tidak ada libur atau cuti mendatang.</p>}
                        {data.libur.map((l, i) => (
                            <div key={l.date} className="flex items-center gap-3 rounded-[10px] bg-[#F7F7F7] px-3 py-2 text-[13px]">
                                <span className="w-36 font-semibold">{hariTgl(l.date)}</span>
                                <Badge tone={l.kind === 'cuti' ? 'red' : 'grey'}>{l.kind === 'cuti' ? 'Cuti' : 'Libur'}</Badge>
                                <span className="flex-1 truncate text-[#5F5F5F]">{l.reason}</span>
                                <button type="button" aria-label="Hapus" onClick={() => setData('libur', data.libur.filter((_, j) => j !== i))} className="text-[#8C8C8C]"><Icon name="close" className="size-4" /></button>
                            </div>
                        ))}
                    </div>
                    {Object.keys(errors).some((k) => k.startsWith('libur')) && <span className="text-[12px] text-[#E5483B]">Tanggal libur harus hari ini atau setelahnya dan tidak boleh ganda.</span>}
                </div>

                <div className="grid grid-cols-2 gap-3 pt-2">
                    <Btn type="button" tone="line" onClick={onClose}>Batal</Btn>
                    <Btn disabled={processing}>{terapis ? 'Simpan perubahan' : 'Simpan terapis'}</Btn>
                </div>
            </form>
        </Modal>
    );
}
