import { Head, Link, router, usePage } from '@inertiajs/react';
import { useState } from 'react';
import type { CabangOpt } from '@/Components/CabangScope';
import { visit } from '@/Components/Filter';
import { Badge, Btn, Th, zebra } from '@/Components/ui';
import { num, rp, tglHari, tglLokal } from '@/lib/format';
import type { SharedProps } from '@/types';
import { AnalitikLayout, CabangPill } from './shared';

type Metode = { id: number; name: string; type: string; n: number; total: number };
type Rekap = { uang: Metode[]; info: Metode[]; ringkasan: { faktur: number; subtotal: number; diskon: number; pajak_sc: number; total: number } };
type Props = {
    branches: CabangOpt[]; cabang: number; tgl: string | null; rekap: Rekap | null;
    belum: { tgl: string; faktur: number; total: number }[]; sudah: { id: number; business_date: string }[];
};

export default function Settlement({ branches, cabang, tgl, rekap, belum, sudah }: Props) {
    const { can, errors } = usePage<SharedProps>().props;

    return (
        <AnalitikLayout
            sub={`${branches.find((b) => b.id === cabang)?.name ?? ''} · settlement per tanggal transaksi`}
            action={<CabangPill branches={branches} cabang={cabang} semua={false} onChange={(v) => visit({ cabang: v, tgl: null })} />}
        >
            <Head title="Settlement" />
            <div className="grid grid-cols-[290px_1fr] items-start gap-5">
                <aside className="rounded-3xl bg-white p-5">
                    <div className="flex items-center justify-between"><h2 className="text-[16px] font-semibold">Belum di-settle</h2><span className="rounded-full bg-[#FDE8E6] px-3 py-0.5 text-[12px] font-semibold text-[#E5483B]">{belum.length}</span></div>
                    <div className="mt-3 space-y-2">
                        {belum.length === 0 && <div className="py-6 text-center text-[13px] text-[#8C8C8C]">Semua tanggal sudah di-settle.</div>}
                        {belum.map((b) => (
                            <button key={b.tgl} onClick={() => visit({ tgl: b.tgl })} className={`block w-full rounded-2xl border px-4 py-3 text-left ${b.tgl === tgl ? 'border-pri bg-pri-tint' : 'border-transparent hover:bg-[#F7F7F7]'}`}>
                                <div className="text-[14px] font-semibold">{tglHari(b.tgl)}</div>
                                <div className="flex justify-between text-[12px] text-[#8C8C8C]"><span>{num(b.faktur)} faktur</span><b className={b.tgl === tgl ? 'text-pri' : 'text-[#2B2B2B]'}>{rp(b.total)}</b></div>
                            </button>
                        ))}
                    </div>
                    <h3 className="mb-2 mt-6 text-[13px] font-semibold text-[#8C8C8C]">Sudah di-settle</h3>
                    <div className="space-y-1">
                        {sudah.length === 0 && <div className="text-[12px] text-[#8C8C8C]">Belum ada.</div>}
                        {sudah.map((s) => (
                            <div key={s.id} className="flex items-center justify-between px-1 py-2 text-[13px]">
                                <span><span className="mr-2 text-[#2EAE74]">&#10003;</span>{tglLokal(s.business_date, true)}</span>
                                <Link href={`/analitik/settlement/${s.id}`} className="font-semibold text-pri">Cetak</Link>
                            </div>
                        ))}
                    </div>
                </aside>

                <section className="rounded-3xl bg-white p-6">
                    {!tgl || !rekap ? <div className="grid h-64 place-items-center text-[14px] text-[#8C8C8C]">Tidak ada tanggal yang perlu di-settle.</div> : <Form key={`${cabang}-${tgl}`} tgl={tgl} rekap={rekap} simpan={can.settlementSimpan} errors={errors} />}
                </section>
            </div>
        </AnalitikLayout>
    );
}

function Form({ tgl, rekap, simpan, errors }: { tgl: string; rekap: Rekap; simpan: boolean; errors: Record<string, string> }) {
    const [aktual, setAktual] = useState<Record<number, string>>(Object.fromEntries(rekap.uang.map((m) => [m.id, String(m.total)])));
    const [catatan, setCatatan] = useState<Record<number, string>>({});
    const [proses, setProses] = useState(false);
    const selisih = (m: Metode) => Number(aktual[m.id] || 0) - m.total;
    const beda = rekap.uang.filter((m) => selisih(m) !== 0);
    const totalSelisih = beda.reduce((s, m) => s + selisih(m), 0);
    const lengkap = beda.every((m) => (catatan[m.id] ?? '').trim().length >= 3);
    const warna = (n: number) => (n === 0 ? 'text-[#2EAE74]' : 'text-[#E5483B]');
    const r = rekap.ringkasan;
    const kirim = () => {
        setProses(true);
        router.post('/analitik/settlement', { tgl, lines: Object.fromEntries(rekap.uang.map((m) => [m.id, { actual: Number(aktual[m.id] || 0), note: catatan[m.id] ?? '' }])) }, { preserveScroll: true, onFinish: () => setProses(false) });
    };

    return (
        <>
            <div className="flex items-start justify-between">
                <div>
                    <h2 className="text-[20px] font-semibold">{tglHari(tgl)}</h2>
                    <p className="text-[12px] text-[#8C8C8C]">{simpan ? 'Isi total aktual dari laporan mesin EDC, dashboard QRIS, mutasi rekening, dan uang di laci.' : 'Hanya CS cabang yang menyimpan settlement. Anda memantau.'}</p>
                </div>
                <Badge tone="gold">Belum settle</Badge>
            </div>
            {errors.tgl && <div className="mt-3 rounded-xl bg-[#FDE8E6] px-4 py-2 text-[13px] text-[#E5483B]">{errors.tgl}</div>}
            {errors.lines && <div className="mt-3 rounded-xl bg-[#FDE8E6] px-4 py-2 text-[13px] text-[#E5483B]">{errors.lines}</div>}

            <div className="-mx-6 mt-4 overflow-x-auto">
            <table className="w-full border-separate border-spacing-0 text-[13px] [&_td:first-child]:pl-6 [&_td:last-child]:pr-6 [&_th]:!rounded-none [&_th:first-child]:pl-6 [&_th:last-child]:pr-6">
                <thead><tr><Th className="w-12">No</Th><Th>Metode</Th><Th>Transaksi</Th><Th>Total sistem</Th>{simpan && <><Th>Total aktual</Th><Th>Selisih</Th><Th>Catatan</Th></>}</tr></thead>
                <tbody>
                    {rekap.uang.map((m, i) => {
                        const s = selisih(m);
                        return (
                            <tr key={m.id} className={zebra(i)}>
                                <td className="px-4 py-3 text-[#8C8C8C]">{i + 1}</td>
                                <td className="px-4 py-3 text-[14px] font-semibold">{m.name}</td>
                                <td className="px-4 py-3">{num(m.n)}</td>
                                <td className="whitespace-nowrap px-4 py-3">{rp(m.total)}</td>
                                {simpan && (
                                    <>
                                        <td className="px-4 py-2"><input inputMode="numeric" value={'Rp ' + num(Number(aktual[m.id] || 0))} onChange={(e) => setAktual({ ...aktual, [m.id]: e.target.value.replace(/\D/g, '') })} className={`h-11 w-40 rounded-xl border bg-white px-4 text-[14px] font-semibold outline-none ${s ? 'border-[#E5483B]' : 'border-[#E4E4E4]'}`} /></td>
                                        <td className={`whitespace-nowrap px-4 py-3 font-semibold ${warna(s)}`}>{s < 0 ? '-' : s > 0 ? '+' : ''}{rp(Math.abs(s))}</td>
                                        <td className="px-4 py-2">{s !== 0 ? <><input value={catatan[m.id] ?? ''} onChange={(e) => setCatatan({ ...catatan, [m.id]: e.target.value })} placeholder="Penyebab selisih" className="h-10 w-52 rounded-xl bg-[#FDE8E6] px-3 text-[12px] text-[#E5483B] outline-none placeholder:text-[#E5483B]/60" />{errors[`lines.${m.id}.note`] && <div className="text-[11px] text-[#E5483B]">{errors[`lines.${m.id}.note`]}</div>}</> : <span className="text-[#8C8C8C]">-</span>}</td>
                                    </>
                                )}
                            </tr>
                        );
                    })}
                    <tr><td colSpan={simpan ? 7 : 4} className="bg-pri-tint px-4 py-1.5 text-[12px] font-semibold text-[#3B5BA9]">Info saja, tidak dicocokkan</td></tr>
                    {rekap.info.map((m, i) => (
                        <tr key={m.id} className={zebra(i)}>
                            <td className="px-4 py-3 text-[#8C8C8C]">{rekap.uang.length + i + 1}</td>
                            <td className="px-4 py-3 text-[#5F5F5F]">{m.name}</td>
                            <td className="px-4 py-3 text-[#5F5F5F]">{num(m.n)}</td>
                            <td className="whitespace-nowrap px-4 py-3 text-[#5F5F5F]">{rp(m.total)}</td>
                            {simpan && <td colSpan={3} />}
                        </tr>
                    ))}
                </tbody>
            </table>
            </div>

            <div className="mt-4 grid grid-cols-[1fr_340px] gap-4">
                <div className="grid grid-cols-2 gap-x-8 gap-y-1 rounded-2xl bg-[#F7F7F7] p-4 text-[13px]">
                    <b className="col-span-2 mb-1 text-[14px]">Ringkasan penjualan</b>
                    <span className="flex justify-between"><span className="text-[#5F5F5F]">Jumlah faktur</span><b>{num(r.faktur)}</b></span><span className="flex justify-between"><b>Total</b><b>{rp(r.total)}</b></span>
                    <span className="flex justify-between"><span className="text-[#5F5F5F]">Subtotal</span><b>{rp(r.subtotal)}</b></span><span className="flex justify-between"><span className="text-[#5F5F5F]">Diskon</span><b>-{rp(r.diskon)}</b></span>
                    <span /><span className="flex justify-between"><span className="text-[#5F5F5F]">Pajak &amp; SC</span><b>{rp(r.pajak_sc)}</b></span>
                </div>
                {simpan && (
                    <div>
                        <div className={`flex items-center justify-between rounded-2xl px-4 py-3 ${totalSelisih ? 'bg-[#FDE8E6] text-[#E5483B]' : 'bg-[#E3F6EC] text-[#2EAE74]'}`}>
                            <span className="text-[12px]">Total selisih &middot; {beda.length} metode</span><b className="text-[18px]">{totalSelisih < 0 ? '-' : totalSelisih > 0 ? '+' : ''}{rp(Math.abs(totalSelisih))}</b>
                        </div>
                        <Btn className="mt-2 w-full" disabled={proses || !lengkap} onClick={kirim}>Simpan settlement</Btn>
                    </div>
                )}
            </div>
        </>
    );
}
