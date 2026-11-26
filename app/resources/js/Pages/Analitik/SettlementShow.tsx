import { Head } from '@inertiajs/react';
import { Btn, Th, zebra } from '@/Components/ui';
import AppLayout from '@/Layouts/AppLayout';
import { num, rp, tgl, tglHari } from '@/lib/format';

type Props = {
    s: { id: number; branch: string; business_date: string; settled_at: string; by_name: string };
    lines: { id: number; name: string; type: string; tx_count: number; system_total: number; actual_total: number | null; note: string | null }[];
    ringkasan: { faktur: number; subtotal: number; diskon: number; pajak_sc: number; total: number };
    susulan: { n: number; total: number };
};

// Detail settlement yang sudah disimpan. Hanya #cetak yang ikut tercetak.
export default function SettlementShow({ s, lines, ringkasan: r, susulan }: Props) {
    const beda = lines.filter((l) => l.actual_total !== null);
    const totalSelisih = beda.reduce((t, l) => t + (l.actual_total! - l.system_total), 0);

    return (
        <AppLayout title="Settlement" subtitle={`${s.branch} · ${tglHari(s.business_date)}`} back={{ href: '/analitik/settlement', label: 'Settlement' }}
            action={<><a href={`/analitik/settlement/${s.id}/ekspor`} className="grid h-12 place-items-center rounded-full border-[1.5px] border-pri bg-white px-7 text-[14px] font-semibold text-pri">Ekspor CSV</a><Btn onClick={() => window.print()}>Cetak</Btn></>}>
            <Head title="Settlement" />
            <style>{`@media print { body * { visibility: hidden; } #cetak, #cetak * { visibility: visible; } #cetak { position: absolute; left: 0; top: 0; width: 100%; box-shadow: none; } @page { size: A4; margin: 12mm; } }`}</style>
            <section id="cetak" className="rounded-3xl bg-white p-6">
                <h2 className="text-[20px] font-semibold">Settlement {s.branch}</h2>
                <p className="text-[12px] text-[#8C8C8C]">Tanggal transaksi {tglHari(s.business_date)} &middot; disimpan {tgl(s.settled_at)} oleh {s.by_name}</p>
                <table className="mt-4 w-full border-separate border-spacing-0 text-[13px]">
                    <thead><tr><Th className="w-12">No</Th><Th>Metode</Th><Th>Transaksi</Th><Th>Total sistem</Th><Th>Total aktual</Th><Th>Selisih</Th><Th>Catatan</Th></tr></thead>
                    <tbody>
                        {lines.map((l, i) => {
                            const sel = l.actual_total === null ? null : l.actual_total - l.system_total;
                            return (
                                <tr key={l.id} className={zebra(i)}>
                                    <td className="px-4 py-3 text-[#8C8C8C]">{i + 1}</td>
                                    <td className={`px-4 py-3 ${l.actual_total === null ? 'text-[#5F5F5F]' : 'text-[14px] font-semibold'}`}>{l.name}{l.actual_total === null && <span className="ml-2 text-[11px] text-[#8C8C8C]">info</span>}</td>
                                    <td className="px-4 py-3">{num(l.tx_count)}</td>
                                    <td className="whitespace-nowrap px-4 py-3">{rp(l.system_total)}</td>
                                    <td className="whitespace-nowrap px-4 py-3">{l.actual_total === null ? '-' : rp(l.actual_total)}</td>
                                    <td className={`whitespace-nowrap px-4 py-3 font-semibold ${sel === null ? '' : sel === 0 ? 'text-[#2EAE74]' : 'text-[#E5483B]'}`}>{sel === null ? '-' : `${sel < 0 ? '-' : sel > 0 ? '+' : ''}${rp(Math.abs(sel))}`}</td>
                                    <td className="px-4 py-3 text-[#5F5F5F]">{l.note ?? '-'}</td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
                <div className="mt-4 grid grid-cols-2 gap-x-10 gap-y-1 rounded-2xl bg-[#F7F7F7] p-4 text-[13px]">
                    <span className="flex justify-between"><span className="text-[#5F5F5F]">Jumlah faktur</span><b>{num(r.faktur)}</b></span><span className="flex justify-between"><b>Total penjualan</b><b>{rp(r.total)}</b></span>
                    <span className="flex justify-between"><span className="text-[#5F5F5F]">Subtotal</span><b>{rp(r.subtotal)}</b></span><span className="flex justify-between"><span className="text-[#5F5F5F]">Diskon</span><b>-{rp(r.diskon)}</b></span>
                    <span className="flex justify-between"><span className="text-[#5F5F5F]">Total selisih</span><b className={totalSelisih ? 'text-[#E5483B]' : 'text-[#2EAE74]'}>{totalSelisih < 0 ? '-' : ''}{rp(Math.abs(totalSelisih))}</b></span><span className="flex justify-between"><span className="text-[#5F5F5F]">Pajak &amp; SC</span><b>{rp(r.pajak_sc)}</b></span>
                </div>
                {susulan.n > 0 && <div className="mt-3 rounded-xl bg-[#FFF4D6] px-4 py-2 text-[12px] text-[#B7791F]">Ada {num(susulan.n)} pembayaran senilai {rp(susulan.total)} yang masuk setelah settlement ini disimpan, jadi tidak ikut terkunci.</div>}
            </section>
        </AppLayout>
    );
}
