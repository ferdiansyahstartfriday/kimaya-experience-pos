import { Head, Link } from '@inertiajs/react';
import { useState } from 'react';
import type { CabangOpt } from '@/Components/CabangScope';
import { CariLokal, cocok, Icon } from '@/Components/ui';
import { num, rp, rpRingkas } from '@/lib/format';
import { AnalitikLayout, CabangPill, RentangPill } from './shared';

type Props = {
    branches: CabangOpt[]; cabang: number | null; dari: string; sampai: string;
    kpi: Record<'bersih' | 'faktur' | 'rata' | 'agenda' | 'member', { nilai: number; pct: number | null }>;
    katalog: Record<string, { key: string; judul: string; href: string }[]>;
};

const KATEGORI: Record<string, [string, string]> = {
    Keuangan: ['cash', 'bg-pri'], Penjualan: ['kasir', 'bg-[#2EAE74]'], Inventori: ['produk', 'bg-[#F5B731]'], Voucher: ['voucher', 'bg-[#E5483B]'],
    Agenda: ['agenda', 'bg-[#7C5CDB]'], Pelanggan: ['user', 'bg-pri'], 'Point Loyalitas': ['star', 'bg-[#F5B731]'], Staf: ['komisi', 'bg-[#2EAE74]'],
};

export default function AnalitikIndex({ branches, cabang, dari, sampai, kpi, katalog }: Props) {
    const kartu: [string, string, keyof Props['kpi']][] = [['Penjualan bersih', rpRingkas(kpi.bersih.nilai), 'bersih'], ['Jumlah faktur', num(kpi.faktur.nilai), 'faktur'], ['Rata-rata per faktur', rp(kpi.rata.nilai), 'rata'], ['Agenda selesai', num(kpi.agenda.nilai), 'agenda'], ['Member baru', num(kpi.member.nilai), 'member']];
    // laporan dibuka dengan cabang dan periode yang sedang dipilih
    const qs = `?${new URLSearchParams({ ...(cabang ? { cabang: String(cabang) } : {}), dari, sampai })}`;

    // Katalog: semua kategori tertutup di awal; mengetik di kolom cari menyaring laporan dan membuka kategori yang punya hasil
    const [q, setQ] = useState('');
    const [buka, setBuka] = useState<Set<string>>(new Set());
    const mencari = q.trim() !== '';
    const tampil = Object.entries(katalog)
        .map(([kat, laporan]) => [kat, cocok(kat, q) ? laporan : laporan.filter((l) => cocok(l.judul, q))] as const)   // judul kategori cocok = semua laporannya ikut
        .filter(([, laporan]) => laporan.length > 0);
    const toggle = (kat: string) => setBuka((s) => { const n = new Set(s); n.has(kat) ? n.delete(kat) : n.add(kat); return n; });

    return (
        <AnalitikLayout
            sub="Laporan dan settlement harian · persentase dibanding periode sebelumnya yang sama panjang"
            action={
                <>
                    <CabangPill branches={branches} cabang={cabang} />
                    <RentangPill dari={dari} sampai={sampai} />
                </>
            }
        >
            <Head title="Analitik" />
            <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-4">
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
            <div className="rounded-3xl bg-white p-4 sm:p-5">
                <CariLokal value={q} onChange={setQ} placeholder="Cari laporan atau kategori" />
                <div className="mt-3 max-h-[60vh] overflow-y-auto pr-1">
                    {tampil.length === 0 && <div className="py-10 text-center text-[13px] text-[#8C8C8C]">Tidak ada laporan yang cocok dengan "{q.trim()}".</div>}
                    <div className="grid grid-cols-2 items-start gap-3 sm:gap-4 lg:grid-cols-4">
                        {tampil.map(([kat, laporan]) => {
                            const terbuka = mencari || buka.has(kat);
                            return (
                                <section key={kat} className="rounded-3xl bg-[#F8F8F8] p-4">
                                    <button type="button" onClick={() => toggle(kat)} aria-expanded={terbuka} className="flex w-full items-center gap-3 text-left">
                                        <span className={`grid size-10 shrink-0 place-items-center rounded-full text-white ${KATEGORI[kat]?.[1] ?? 'bg-pri'}`}><Icon name={KATEGORI[kat]?.[0] ?? 'analitik'} className="size-5" /></span>
                                        <span className="min-w-0 flex-1"><span className="block text-[16px] font-semibold leading-tight">{kat}</span><span className="block text-[11px] text-[#8C8C8C]">{laporan.length} laporan</span></span>
                                        <span className={`text-[#5F5F5F] transition-transform ${terbuka ? 'rotate-180' : ''}`}><Icon name="caret" className="size-5" /></span>
                                    </button>
                                    {terbuka && (
                                        <div className="mt-3">
                                            {laporan.map((l) => (
                                                <Link key={l.key} href={l.href.startsWith('/analitik') ? l.href + qs : l.href} className="flex items-center justify-between border-b border-[#E4E4E4] py-2 text-[13px] last:border-0 hover:text-pri">{l.judul}<span className="text-[#5F5F5F]"><Icon name="arrow" /></span></Link>
                                            ))}
                                        </div>
                                    )}
                                </section>
                            );
                        })}
                    </div>
                </div>
            </div>
        </AnalitikLayout>
    );
}
