import { Head, Link } from '@inertiajs/react';
import { shortName, type CabangOpt } from '@/Components/CabangScope';
import { visit } from '@/Components/Filter';
import { Icon } from '@/Components/ui';
import { num, rp, rpRingkas } from '@/lib/format';
import { AnalitikLayout } from './shared';

type Props = {
    branches: CabangOpt[]; cabang: number | null; dari: string; sampai: string;
    kpi: Record<'bersih' | 'faktur' | 'rata' | 'agenda' | 'member', { nilai: number; pct: number | null }>;
    katalog: Record<string, { key: string; judul: string; href: string }[]>;
};

const KATEGORI: Record<string, [string, string]> = {
    Keuangan: ['kasir', 'bg-pri'], Penjualan: ['analitik', 'bg-[#2EAE74]'], Inventori: ['produk', 'bg-[#F5B731]'], Voucher: ['voucher', 'bg-[#E5483B]'],
    Agenda: ['agenda', 'bg-[#7C5CDB]'], Pelanggan: ['customer', 'bg-pri'], 'Member & Poin': ['star', 'bg-[#F5B731]'], Staf: ['komisi', 'bg-[#2EAE74]'],
};

export default function AnalitikIndex({ branches, cabang, dari, sampai, kpi, katalog }: Props) {
    const kartu: [string, string, keyof Props['kpi']][] = [['Penjualan bersih', rpRingkas(kpi.bersih.nilai), 'bersih'], ['Jumlah faktur', num(kpi.faktur.nilai), 'faktur'], ['Rata-rata per faktur', rp(kpi.rata.nilai), 'rata'], ['Agenda selesai', num(kpi.agenda.nilai), 'agenda'], ['Member baru', num(kpi.member.nilai), 'member']];
    // laporan dibuka dengan cabang dan periode yang sedang dipilih
    const qs = `?${new URLSearchParams({ ...(cabang ? { cabang: String(cabang) } : {}), dari, sampai })}`;
    const sel = 'h-12 rounded-full bg-white px-5 text-[14px] font-medium outline-none';

    return (
        <AnalitikLayout
            sub="Laporan dan settlement harian · persentase dibanding periode sebelumnya yang sama panjang"
            action={
                <>
                    <select value={cabang ?? ''} disabled={branches.length < 2} onChange={(e) => visit({ cabang: e.target.value || null })} className={sel}>{branches.length > 1 && <option value="">Semua cabang</option>}{branches.map((b) => <option key={b.id} value={b.id}>{shortName(b.name)}</option>)}</select>
                    <div className="flex h-12 items-center gap-2 rounded-full bg-white px-5 text-[14px] font-medium">
                        <input type="date" value={dari} max={sampai} onChange={(e) => e.target.value && visit({ dari: e.target.value })} className="bg-transparent outline-none" />
                        <span className="text-[#8C8C8C]">s.d.</span>
                        <input type="date" value={sampai} min={dari} onChange={(e) => e.target.value && visit({ sampai: e.target.value })} className="bg-transparent outline-none" />
                    </div>
                </>
            }
        >
            <Head title="Analitik" />
            <div className="grid grid-cols-5 gap-4">
                {kartu.map(([label, nilai, k]) => {
                    const p = kpi[k].pct;
                    return (
                        <div key={k} className="rounded-3xl bg-white p-5">
                            <div className="text-[13px] text-[#5F5F5F]">{label}</div>
                            <div className="mt-1 flex items-center justify-between gap-2">
                                <span className="text-[22px] font-semibold">{nilai}</span>
                                {p !== null && <span className={`rounded-full px-2.5 py-0.5 text-[12px] font-semibold ${p >= 0 ? 'bg-[#E3F6EC] text-[#2EAE74]' : 'bg-[#FDE8E6] text-[#E5483B]'}`}>{p >= 0 ? '+' : ''}{p.toLocaleString('id-ID')}%</span>}
                            </div>
                        </div>
                    );
                })}
            </div>

            <div className="mb-3 mt-6 flex items-center justify-between"><h2 className="text-[17px] font-semibold">Katalog laporan</h2><span className="text-[12px] text-[#8C8C8C]">Semua laporan bisa diekspor CSV</span></div>
            <div className="grid grid-cols-4 gap-5">
                {Object.entries(katalog).map(([kat, laporan]) => (
                    <section key={kat} className="rounded-3xl bg-white p-5">
                        <div className="flex items-center gap-3">
                            <span className={`grid size-10 place-items-center rounded-full text-white ${KATEGORI[kat]?.[1] ?? 'bg-pri'}`}><Icon name={KATEGORI[kat]?.[0] ?? 'analitik'} className="size-5" /></span>
                            <div><h3 className="text-[16px] font-semibold leading-tight">{kat}</h3><div className="text-[11px] text-[#8C8C8C]">{laporan.length} laporan</div></div>
                        </div>
                        <div className="mt-3">
                            {laporan.map((l) => (
                                <Link key={l.key} href={l.href.startsWith('/analitik') ? l.href + qs : l.href} className="flex items-center justify-between border-b border-[#EEE] py-2 text-[13px] last:border-0 hover:text-pri">{l.judul}<span className="text-[#8C8C8C]">&rarr;</span></Link>
                            ))}
                        </div>
                    </section>
                ))}
            </div>
        </AnalitikLayout>
    );
}
