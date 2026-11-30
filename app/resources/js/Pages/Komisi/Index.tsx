import { Head, Link } from '@inertiajs/react';
import { shortName, type CabangOpt } from '@/Components/CabangScope';
import { visit } from '@/Components/Filter';
import { Badge, Pager, Th, zebra } from '@/Components/ui';
import AppLayout from '@/Layouts/AppLayout';
import { num, rp, rpRingkas, tglPendek } from '@/lib/format';
import type { Paged } from '@/types';
import { Kpi } from '../Voucher/shared';

type Terapis = { id: number; name: string; is_active: number; branch: string; treatment: number; omzet: number; komisi: number };
type Baris = { id: number; item_name: string; item_type: 'service' | 'product' | 'membership'; qty: number; net_amount: number; commission_amount: number; commission_label: string | null; commission_corrected: number; sale_id: number; invoice_no: string; sold_at: string; customer: string | null };
type Props = {
    branches: CabangOpt[]; cabang: number; dari: string; sampai: string;
    kpi: { komisi: number; omzet: number; treatment: number; aktif: number };
    terapis: Paged<Terapis>; maks: number; terpilih: Terapis | null; rincian: Paged<Baris>;
};

const sel = 'h-12 rounded-full bg-white px-5 text-[14px] font-medium outline-none';

export default function Komisi({ branches, cabang, dari, sampai, kpi, terapis, maks, terpilih, rincian }: Props) {
    const ekspor = `/komisi/ekspor?cabang=${cabang}&dari=${dari}&sampai=${sampai}`;

    return (
        <AppLayout
            title="Komisi"
            subtitle="Komisi terapis dihitung otomatis saat transaksi disimpan"
            action={
                <>
                    <select value={cabang} disabled={branches.length < 2} onChange={(e) => visit({ cabang: e.target.value, terapis: null })} className={sel}>{branches.map((b) => <option key={b.id} value={b.id}>{shortName(b.name)}</option>)}</select>
                    <div className="flex h-12 items-center gap-2 rounded-full bg-white px-5 text-[14px] font-medium">
                        <input type="date" value={dari} max={sampai} onChange={(e) => e.target.value && visit({ dari: e.target.value, dpage: null })} className="bg-transparent outline-none" />
                        <span className="text-[#8C8C8C]">s.d.</span>
                        <input type="date" value={sampai} min={dari} onChange={(e) => e.target.value && visit({ sampai: e.target.value, dpage: null })} className="bg-transparent outline-none" />
                    </div>
                    <a href={ekspor} className="grid h-12 place-items-center rounded-full border-[1.5px] border-pri bg-white px-7 text-[14px] font-semibold text-pri">Ekspor CSV</a>
                </>
            }
        >
            <Head title="Komisi" />
            <div className="mb-5 inline-flex rounded-full bg-white p-1 max-w-full overflow-x-auto *:shrink-0 *:whitespace-nowrap">
                <span className="rounded-full bg-pri px-6 py-2 text-[14px] font-semibold text-white">Laporan</span>
                <Link href="/komisi/aturan" className="rounded-full px-6 py-2 text-[14px] font-medium text-[#5F5F5F]">Aturan komisi</Link>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
                <Kpi label="Total komisi" value={rp(kpi.komisi)} sub="faktur selesai, tanpa void" tint="bg-pri">%</Kpi>
                <Kpi label="Omzet berkomisi" value={rpRingkas(kpi.omzet)} sub="nilai baris setelah diskon" tint="bg-[#2EAE74]">Rp</Kpi>
                <Kpi label="Treatment dikerjakan" value={num(kpi.treatment)} sub="jumlah layanan" tint="bg-[#F5B731]">T</Kpi>
                <Kpi label="Terapis aktif" value={num(kpi.aktif)} sub="di cabang ini" tint="bg-[#E5483B]">A</Kpi>
            </div>

            <div className="mt-5 grid grid-cols-1 lg:grid-cols-[1fr_400px] items-start gap-5">
                <section className="rounded-3xl bg-white p-6">
                    <h2 className="mb-4 text-[17px] font-semibold">Komisi per terapis</h2>
                    <div className="overflow-x-auto"><table className="w-full border-separate border-spacing-0 text-[13px]">
                        <thead><tr><Th className="w-14">No</Th><Th>Terapis</Th><Th>Treatment</Th><Th>Omzet</Th><Th className="w-[220px]">Komisi</Th></tr></thead>
                        <tbody>
                            {terapis.rows.length === 0 && <tr><td colSpan={5} className="px-4 py-10 text-center text-[#8C8C8C]">Belum ada terapis di cabang ini.</td></tr>}
                            {terapis.rows.map((t, i) => (
                                <tr key={t.id} onClick={() => visit({ terapis: String(t.id), dpage: null })} className={`cursor-pointer ${terpilih?.id === t.id ? 'bg-pri-tint' : zebra(i)}`}>
                                    <td className="px-4 py-3 text-[#8C8C8C]">{(terapis.page - 1) * terapis.per + i + 1}</td>
                                    <td className="px-4 py-3"><div className="text-[14px] font-semibold">{t.name}{!t.is_active && <span className="ml-2 align-middle"><Badge tone="grey">Nonaktif</Badge></span>}</div><div className="text-[11px] text-[#8C8C8C]">Terapis &middot; {shortName(t.branch)}</div></td>
                                    <td className="px-4 py-3">{num(t.treatment)}</td>
                                    <td className="whitespace-nowrap px-4 py-3">{rp(t.omzet)}</td>
                                    <td className="px-4 py-3">
                                        <div className="text-[14px] font-bold">{rp(t.komisi)}</div>
                                        <div className="mt-1 h-1.5 rounded-full bg-[#E4E4E4]"><div className="h-full rounded-full bg-pri" style={{ width: `${Math.round((t.komisi / maks) * 100)}%` }} /></div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table></div>
                    <Pager total={terapis.total} page={terapis.page} per={terapis.per} noun="terapis" />
                </section>

                <section className="rounded-3xl bg-white p-6">
                    {!terpilih && <div className="py-10 text-center text-[13px] text-[#8C8C8C]">Pilih terapis untuk melihat rincian.</div>}
                    {terpilih && (
                        <>
                            <h2 className="text-[17px] font-semibold">Rincian: {terpilih.name}</h2>
                            <div className="text-[12px] text-[#8C8C8C]">{num(terpilih.treatment)} treatment &middot; komisi {rp(terpilih.komisi)}</div>
                            <div className="mt-3">
                                {rincian.rows.length === 0 && <div className="py-8 text-center text-[13px] text-[#8C8C8C]">Belum ada transaksi di periode ini.</div>}
                                {rincian.rows.map((r, i) => (
                                    <div key={r.id} className={`py-3 ${i ? 'border-t border-[#EEE]' : ''}`}>
                                        <div className="flex items-start justify-between gap-3">
                                            <div className="text-[14px] font-semibold">{r.item_name}{r.item_type === 'product' ? ' (produk)' : ''}</div>
                                            <b className="shrink-0 text-[14px]">{rp(r.commission_amount)}</b>
                                        </div>
                                        <div className="text-[11px] text-[#8C8C8C]"><Link href={`/customer/faktur/${r.sale_id}`} className="hover:text-pri">{r.invoice_no}</Link> &middot; {tglPendek(r.sold_at)}{r.customer ? ` · ${r.customer}` : ''}</div>
                                        <div className="mt-1 flex items-center justify-between text-[12px]">
                                            <span>Dasar {rp(r.net_amount)}{r.commission_label ? ` · ${r.commission_label}` : ''}</span>
                                            <span className="flex gap-1">
                                                {r.item_type === 'product' && <Badge tone="green">Produk</Badge>}
                                                {r.item_type === 'membership' && <Badge tone="gold">Magic Card</Badge>}
                                                {r.commission_corrected ? <Badge tone="purple">Dikoreksi</Badge> : null}
                                            </span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                            <Pager total={rincian.total} page={rincian.page} per={rincian.per} noun="baris" param="dpage" compact />
                        </>
                    )}
                </section>
            </div>
        </AppLayout>
    );
}
