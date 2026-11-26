import { Head, Link } from '@inertiajs/react';
import { shortName, type CabangOpt } from '@/Components/CabangScope';
import { Cari, visit } from '@/Components/Filter';
import { Badge, Pager, Th, zebra } from '@/Components/ui';
import AppLayout from '@/Layouts/AppLayout';
import { hpTampil, num, rp, rpRingkas, tgl, tglLokal } from '@/lib/format';
import { jamWib } from '@/Pages/Kasir/shared';
import type { Paged } from '@/types';

type Kolom = [string, string, string?, string?];   // kunci, judul, format, kunci baris kedua
type Baris = Record<string, any>;
type Bagian = { judul: string; ket?: string; kolom: Kolom[]; cari?: string[]; data: Paged<Baris> };
type Props = {
    kode: string; kategori: string; judul: string; jenis: 'hari' | 'rentang' | 'tanpa';
    branches: CabangOpt[]; cabang: number | null; dari: string; sampai: string; q: string; filter: string; filterDef: [string, Record<string, string>] | null;
    kpi: [string, number | string, string, string][]; bagian: Bagian[];
};

const STATUS: Record<string, [string, 'green' | 'gold' | 'red' | 'grey']> = { completed: ['Selesai', 'green'], void: ['Void', 'red'], aman: ['Aman', 'green'], menipis: ['Menipis', 'gold'], habis: ['Habis', 'red'], minus: ['Minus', 'red'] };

// Nilai KPI menurut format
const nilaiKpi = (v: number | string, f: string) => (f === 'rp' ? rp(Number(v)) : f === 'rpr' ? rpRingkas(Number(v)) : f === 'num' ? num(Number(v)) : String(v));

function Sel({ k, f, row, maks, sub }: { k: string; f: string; row: Baris; maks: number; sub?: string }) {
    const v = row[k];
    if (v === null || v === undefined || v === '') return <span className="text-[#8C8C8C]">-</span>;
    const bar = (isi: string) => (
        <div className="min-w-[150px]"><div className="text-[13px] font-semibold">{isi}</div><div className="mt-1 h-1.5 rounded-full bg-[#E4E4E4]"><div className="h-full rounded-full bg-pri" style={{ width: `${maks ? Math.max(2, Math.round((Number(v) / maks) * 100)) : 0}%` }} /></div></div>
    );
    switch (f) {
        case 'num': return <>{num(Number(v))}</>;
        case 'rp': return <span className="whitespace-nowrap font-medium">{rp(Number(v))}</span>;
        case 'rpbar': return bar(rp(Number(v)));
        case 'numbar': return bar(num(Number(v)));
        case 'tgl': return <span className="whitespace-nowrap text-[#5F5F5F]">{tgl(v)}</span>;
        case 'jam': return <>{jamWib(v)}</>;
        case 'tgld': return <span className="whitespace-nowrap">{tglLokal(v, true)}</span>;
        case 'hp': return <span className="whitespace-nowrap">{hpTampil(v)}</span>;
        case 'faktur': return row.sale_id ? <Link href={`/customer/faktur/${row.sale_id}`} className="whitespace-nowrap font-semibold text-pri">{v}</Link> : <span className="text-[#5F5F5F]">{v}</span>;
        case 'status': return STATUS[v] ? <Badge tone={STATUS[v][1]}>{STATUS[v][0]}</Badge> : <>{v}</>;
        default: return <><div className={sub ? 'font-semibold' : ''}>{v}</div>{sub && row[sub] && <div className="text-[11px] text-[#8C8C8C]">{row[sub]}</div>}</>;
    }
}

export default function Laporan({ kategori, judul, jenis, branches, cabang, dari, sampai, q, filter, filterDef, kpi, bagian }: Props) {
    const ekspor = `/analitik/${location.pathname.split('/')[2]}/ekspor${location.search}`;
    const sel = 'h-12 rounded-full bg-white px-5 text-[14px] font-medium outline-none';
    const dua = bagian.length === 2 && bagian[0].kolom.length <= 3;   // dua tabel berdampingan hanya kalau yang pertama ringkas, kalau tidak ditumpuk
    const bagianCari = bagian.reduce((a, b, i) => (b.cari ? i : a), -1);

    return (
        <AppLayout
            title={judul}
            subtitle={`${kategori} · ${cabang ? shortName(branches.find((b) => b.id === cabang)?.name ?? '') : 'Semua cabang'}`}
            back={{ href: '/analitik', label: 'Analitik' }}
            action={
                <>
                    <select value={cabang ?? ''} disabled={branches.length < 2} onChange={(e) => visit({ cabang: e.target.value || null })} className={sel}>{branches.length > 1 && <option value="">Semua cabang</option>}{branches.map((b) => <option key={b.id} value={b.id}>{shortName(b.name)}</option>)}</select>
                    {jenis === 'hari' && <div className="flex h-12 items-center rounded-full bg-white px-5 text-[14px] font-medium"><input type="date" value={dari} onChange={(e) => e.target.value && visit({ tgl: e.target.value })} className="bg-transparent outline-none" /></div>}
                    {jenis === 'rentang' && (
                        <div className="flex h-12 items-center gap-2 rounded-full bg-white px-5 text-[14px] font-medium">
                            <input type="date" value={dari} max={sampai} onChange={(e) => e.target.value && visit({ dari: e.target.value })} className="bg-transparent outline-none" />
                            <span className="text-[#8C8C8C]">s.d.</span>
                            <input type="date" value={sampai} min={dari} onChange={(e) => e.target.value && visit({ sampai: e.target.value })} className="bg-transparent outline-none" />
                        </div>
                    )}
                    <a href={ekspor} className="grid h-12 place-items-center rounded-full border-[1.5px] border-pri bg-white px-7 text-[14px] font-semibold text-pri">Ekspor CSV</a>
                </>
            }
        >
            <Head title={judul} />
            <div className={`grid gap-5 ${kpi.length >= 4 ? 'grid-cols-4' : kpi.length === 3 ? 'grid-cols-3' : 'grid-cols-2'}`}>
                {kpi.map(([label, v, f, sub]) => (
                    <div key={label} className="rounded-3xl bg-white p-5">
                        <div className="text-[13px] text-[#5F5F5F]">{label}</div>
                        <div className="text-[22px] font-semibold leading-tight">{nilaiKpi(v, f)}</div>
                        <div className="text-[11px] text-[#8C8C8C]">{sub}</div>
                    </div>
                ))}
            </div>

            <div className={`mt-5 grid items-start gap-5 ${dua ? 'grid-cols-[minmax(0,2fr)_minmax(0,3fr)]' : 'grid-cols-1'}`}>
                {bagian.map((b, i) => {
                    const maks = Math.max(1, ...b.kolom.filter((k) => k[2]?.endsWith('bar')).flatMap((k) => b.data.rows.map((r) => Number(r[k[0]]) || 0)));
                    return (
                        <section key={b.judul} className="rounded-3xl bg-white p-6">
                            <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
                                <div><h2 className="text-[17px] font-semibold">{b.judul}</h2>{b.ket && <p className="text-[12px] text-[#8C8C8C]">{b.ket}</p>}</div>
                                <div className="flex items-center gap-3">
                                    {i === 0 && filterDef && <select value={filter} onChange={(e) => visit({ filter: e.target.value || null })} className="h-10 rounded-full bg-[#F4F4F4] px-4 text-[13px] font-medium outline-none"><option value="">{filterDef[0]}</option>{Object.entries(filterDef[1]).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select>}
                                    {i === bagianCari && <Cari initial={q} placeholder="Cari" className="w-[220px]" />}
                                </div>
                            </div>
                            <div className="overflow-x-auto">
                                <table className="w-full border-separate border-spacing-0 text-[13px]">
                                    <thead><tr><Th className="w-12">No</Th>{b.kolom.map((k) => <Th key={k[0]}>{k[1]}</Th>)}</tr></thead>
                                    <tbody>
                                        {b.data.rows.length === 0 && <tr><td colSpan={b.kolom.length + 1} className="px-4 py-10 text-center text-[#8C8C8C]">Tidak ada data di periode ini.</td></tr>}
                                        {b.data.rows.map((r, n) => (
                                            <tr key={n} className={zebra(n)}>
                                                <td className="px-4 py-3 text-[#8C8C8C]">{(b.data.page - 1) * b.data.per + n + 1}</td>
                                                {b.kolom.map((k) => <td key={k[0]} className="px-4 py-3"><Sel k={k[0]} f={k[2] ?? 'txt'} row={r} maks={maks} sub={k[3]} /></td>)}
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                            <Pager total={b.data.total} page={b.data.page} per={b.data.per} noun="baris" param={`p${i}`} />
                        </section>
                    );
                })}
            </div>
        </AppLayout>
    );
}
