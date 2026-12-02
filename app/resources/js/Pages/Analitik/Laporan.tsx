import { Head, Link } from '@inertiajs/react';
import type { ReactNode } from 'react';
import type { CabangOpt } from '@/Components/CabangScope';
import { Cari, visit } from '@/Components/Filter';
import { Badge, Pager, Th, zebra } from '@/Components/ui';
import AppLayout from '@/Layouts/AppLayout';
import { hpTampil, num, rp, rpRingkas, tgl, tglLokal, tglPendek, tglSaja } from '@/lib/format';
import { jamWib } from '@/Pages/Kasir/shared';
import type { Paged } from '@/types';
import { CabangPill, EksporBtn, HariPill, KpiCard, RentangPill, type Tone } from './shared';

// Laporan generik (desain 07c-07f). Server mengirim kolom [kunci, judul, format, kunci baris kedua], KPI, dan bagian bertipe tabel / bar / riwayat.
type Kolom = [string, string, string?, string?];
type Baris = Record<string, any>;
type Bagian = {
    judul: string; ket?: string; kolom: Kolom[]; cari?: string[]; cariPh?: string; noun?: string; tipe?: 'bar' | 'riwayat'; tetap?: boolean;
    toggle?: Record<string, string>; pilih?: string; terpilih?: number; catatan?: string; total_row?: Baris | null; data: Paged<Baris>;
};
type Props = {
    kode: string; kategori: string; judul: string; jenis: 'hari' | 'rentang' | 'tanpa'; ket: string; tata: [string, string] | null;
    branches: CabangOpt[]; cabang: number | null; dari: string; sampai: string; q: string; filter: string; filterDef: [string, Record<string, string>] | null;
    kpi: [string, number | string, string, string, string?, Tone?][]; bagian: Bagian[];
};

const TONE_URUT: Tone[] = ['pri', 'green', 'gold', 'red'];
const BADGE: Record<string, [string, 'green' | 'gold' | 'red' | 'grey' | 'blue' | 'purple']> = {
    completed: ['Selesai', 'green'], void: ['Void', 'red'], aman: ['Aman', 'green'], menipis: ['Menipis', 'gold'], habis: ['Habis', 'red'], minus: ['Minus', 'red'],
    Terjual: ['Terjual', 'blue'], Terpakai: ['Terpakai', 'purple'], Restock: ['Restock', 'green'], Void: ['Void', 'red'], Koreksi: ['Koreksi', 'gold'], Opname: ['Opname', 'grey'],
};
const POIN: Record<string, [string, 'green' | 'gold' | 'red' | 'grey' | 'blue']> = { earn: ['Didapat', 'green'], redeem: ['Ditukar', 'blue'], adjust: ['Penyesuaian', 'gold'], migration: ['Migrasi', 'grey'], void: ['Void', 'red'] };
const warna = (v: string) => (v.startsWith('-') ? 'text-[#E5483B]' : v.startsWith('+') ? 'text-[#2EAE74]' : '');

const nilaiKpi = (v: number | string, f: string) => {
    const n = Number(v);
    switch (f) {
        case 'rp': return rp(n);
        case 'rpr': return rpRingkas(n);
        case 'num': return num(n);
        case 'snum': return (n > 0 ? '+' : '') + num(n);
        case 'item': return `${n > 0 ? '+' : ''}${num(n)} item`;
        case 'kali': return `${num(n)} kali`;
        default: return String(v);
    }
};

function Sel({ k, f, row, maks, sub }: { k: string; f: string; row: Baris; maks: number; sub?: string }) {
    const v = row[k];
    if (f === 'struk') return row.sale_id ? <Link href={`/customer/faktur/${row.sale_id}`} className="inline-block rounded-full border border-[#DADADA] bg-white px-4 py-1 text-[12px] font-semibold">Struk</Link> : null;
    if (v === null || v === undefined || v === '') return <span className="text-[#8C8C8C]">-</span>;
    const bar = (isi: string) => (
        <div className="min-w-[150px]"><div className="text-[13px] font-semibold">{isi}</div><div className="mt-1 h-1.5 rounded-full bg-[#E4E4E4]"><div className="h-full rounded-full bg-pri" style={{ width: `${maks ? Math.max(2, Math.round((Number(v) / maks) * 100)) : 0}%` }} /></div></div>
    );
    switch (f) {
        case 'num': return <>{num(Number(v))}</>;
        case 'bnum': return <b>{num(Number(v))}</b>;
        case 'plus': return <span className={Number(v) > 0 ? 'text-[#2EAE74]' : ''}>{Number(v) > 0 ? '+' : ''}{num(Number(v))}</span>;
        case 'minus': return <span className={Number(v) > 0 ? 'text-[#E5483B]' : ''}>{Number(v) > 0 ? '-' : ''}{num(Number(v))}</span>;
        case 'rp': return <span className="whitespace-nowrap">{rp(Number(v))}</span>;
        case 'rpr': return <span className="block whitespace-nowrap text-right font-semibold">{rp(Number(v))}</span>;
        case 'rpb': return <span className="whitespace-nowrap font-semibold">{rp(Number(v))}</span>;
        case 'rpbar': return bar(rp(Number(v)));
        case 'numbar': return bar(num(Number(v)));
        case 'tgl': return <span className="whitespace-nowrap text-[#5F5F5F]">{tgl(v)}</span>;
        case 'tglp': return <span className="whitespace-nowrap">{tglPendek(v)}</span>;
        case 'jam': return <>{jamWib(v)}</>;
        case 'tgld': return <span className="whitespace-nowrap">{tglLokal(v, true)}</span>;
        case 'hp': return <span className="whitespace-nowrap">{hpTampil(v)}</span>;
        case 'faktur': return row.sale_id ? <Link href={`/customer/faktur/${row.sale_id}`} className="whitespace-nowrap font-semibold text-pri">{v}</Link> : <span className="text-[#5F5F5F]">{v}</span>;
        case 'ref': return row.sale_id ? <Link href={`/customer/faktur/${row.sale_id}`} className="whitespace-nowrap text-[12px] text-pri">{v}</Link> : <span className="text-[12px]">{v}</span>;
        case 'status': case 'jenis': return BADGE[v] ? <Badge tone={BADGE[v][1]}>{BADGE[v][0]}</Badge> : <>{v}</>;
        case 'tanda': return <b className={`whitespace-nowrap ${warna(String(v))}`}>{v}</b>;
        case 'sisa': return <span className={`whitespace-nowrap ${String(v).startsWith('-') ? 'font-semibold text-[#E5483B]' : ''}`}>{v}</span>;
        case 'b': return <><div className="font-semibold">{v}</div>{sub && row[sub] && <div className="text-[11px] font-normal text-[#8C8C8C]">{row[sub]}</div>}</>;
        default: return <><div>{v}</div>{sub && row[sub] && <div className="text-[11px] text-[#8C8C8C]">{row[sub]}</div>}</>;
    }
}

// Kartu putih tiap bagian; tinggi sama dengan kartu di sebelahnya
const Kartu = ({ children }: { children: ReactNode }) => <section className="flex flex-col rounded-3xl bg-white p-6">{children}</section>;

function Tabel({ b, i, bagianCari, q, filter, filterDef }: { b: Bagian; i: number; bagianCari: number; q: string; filter: string; filterDef: Props['filterDef'] }) {
    const maks = Math.max(1, ...b.kolom.filter((k) => k[2]?.endsWith('bar')).flatMap((k) => b.data.rows.map((r) => Number(r[k[0]]) || 0)));
    const chips = i === 0 && filterDef;
    const cari = i === bagianCari ? <Cari initial={q} placeholder={b.cariPh ?? 'Cari'} className="w-full sm:w-[260px]" /> : null;

    return (
        <Kartu>
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                {chips ? (
                    <div className="flex flex-wrap gap-2">
                        {[['', filterDef[0]] as [string, string], ...Object.entries(filterDef[1])].map(([k, l]) => (
                            <button key={k} onClick={() => visit({ filter: k || null })} className={`rounded-full px-5 py-2 text-[13px] ${filter === k ? 'bg-pri font-semibold text-white' : 'bg-[#F4F4F4] text-[#5F5F5F]'}`}>{l}</button>
                        ))}
                    </div>
                ) : (
                    <div><h2 className="text-[18px] font-semibold">{b.judul}</h2>{b.ket && <p className="text-[12px] text-[#8C8C8C]">{b.ket}</p>}</div>
                )}
                {cari}
            </div>
            <div className="-mx-6 overflow-x-auto">
                <table className="w-full border-separate border-spacing-0 text-[13px] [&_td:first-child]:pl-6 [&_td:last-child]:pr-6 [&_th]:!rounded-none [&_th:first-child]:pl-6 [&_th:last-child]:pr-6">
                    <thead><tr><Th className="w-12">No</Th>{b.kolom.map((k) => <Th key={k[0]} className={k[2] === 'rpr' ? '!text-right' : ''}>{k[1]}</Th>)}</tr></thead>
                    <tbody>
                        {b.data.rows.length === 0 && <tr><td colSpan={b.kolom.length + 1} className="px-4 py-10 text-center text-[#8C8C8C]">Tidak ada data di periode ini.</td></tr>}
                        {b.data.rows.map((r, n) => {
                            const dipilih = b.pilih && Number(r.id) === b.terpilih;
                            return (
                                <tr key={n} onClick={b.pilih ? () => visit({ [b.pilih!]: String(r.id) }) : undefined} className={`${dipilih ? 'bg-pri-tint shadow-[inset_4px_0_0_#2563EB]' : zebra(n)} ${b.pilih ? 'cursor-pointer' : ''} ${r.redup ? 'text-[#8C8C8C]' : ''}`}>
                                    <td className="px-4 py-3.5 text-[#8C8C8C]">{(b.data.page - 1) * b.data.per + n + 1}</td>
                                    {b.kolom.map((k) => <td key={k[0]} className="px-4 py-3.5"><Sel k={k[0]} f={k[2] ?? 'txt'} row={r} maks={maks} sub={k[3]} /></td>)}
                                </tr>
                            );
                        })}
                        {b.total_row && (
                            <tr className="bg-pri-tint font-semibold">
                                <td className="px-4 py-4" /><td className="px-4 py-4">Total</td>
                                {b.kolom.slice(1).map((k) => <td key={k[0]} className="px-4 py-4">{b.total_row![k[0]] != null && <Sel k={k[0]} f={k[2] ?? 'txt'} row={b.total_row!} maks={1} />}</td>)}
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
            <div className="mt-auto"><Pager total={b.data.total} page={b.data.page} per={b.data.per} noun={b.noun ?? 'baris'} param={`p${i}`} tetap={b.tetap} /></div>
        </Kartu>
    );
}

// Batang horizontal per item dengan pilihan urutan Omzet / Jumlah (desain 07d)
function Batang({ b, filter }: { b: Bagian; filter: string }) {
    const mode = filter === 'jumlah' ? 'jumlah' : 'omzet';
    const nilai = (r: Baris) => Number(mode === 'omzet' ? r.omzet : r.n);
    const maks = Math.max(1, ...b.data.rows.map(nilai));
    return (
        <Kartu>
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-[18px] font-semibold">{b.judul}</h2>
                <div className="flex rounded-full bg-[#F4F4F4] p-1">
                    {Object.entries(b.toggle ?? {}).map(([k, l]) => <button key={k} onClick={() => visit({ filter: k === 'omzet' ? null : k })} className={`rounded-full px-5 py-1.5 text-[13px] ${mode === k ? 'bg-white font-semibold text-pri shadow-sm' : 'text-[#5F5F5F]'}`}>{l}</button>)}
                </div>
            </div>
            <div className="space-y-3.5">
                {b.data.rows.length === 0 && <div className="py-10 text-center text-[13px] text-[#8C8C8C]">Tidak ada data di periode ini.</div>}
                {b.data.rows.map((r, n) => (
                    <div key={r.nama} className="grid grid-cols-[minmax(0,110px)_1fr_80px] sm:grid-cols-[minmax(0,180px)_1fr_100px] items-center gap-4">
                        <div className="min-w-0"><div className="truncate text-[14px]">{r.nama}</div><div className="text-[11px] text-[#8C8C8C]">{num(r.n)} treatment</div></div>
                        <div className="h-5 rounded-full bg-[#EEF0F6]"><div className={`h-full rounded-full ${n === 0 ? 'bg-pri' : 'bg-[#8FB0F5]'}`} style={{ width: `${Math.max(3, Math.round((nilai(r) / maks) * 100))}%` }} /></div>
                        <div className="text-right text-[14px] font-semibold">{mode === 'omzet' ? rpRingkas(r.omzet) : num(r.n)}</div>
                    </div>
                ))}
            </div>
            <p className="mt-auto pt-5 text-[12px] text-[#8C8C8C]">Menampilkan {b.data.rows.length} teratas dari {num(b.data.total)} {b.noun} · lengkapnya ada di Ekspor CSV</p>
        </Kartu>
    );
}

// Riwayat mutasi poin satu member (desain 07f)
function Riwayat({ b }: { b: Bagian }) {
    return (
        <Kartu>
            <h2 className="text-[18px] font-semibold">{b.judul}</h2>
            <p className="mb-3 text-[12px] text-[#8C8C8C]">{b.ket}</p>
            <div className="max-h-[420px] space-y-2 overflow-y-auto">
                {b.data.rows.length === 0 && <div className="py-10 text-center text-[13px] text-[#8C8C8C]">Belum ada mutasi poin.</div>}
                {b.data.rows.map((r, n) => {
                    const [label, tone] = POIN[r.type] ?? [r.type, 'grey' as const];
                    return (
                        <div key={n} className="rounded-2xl bg-[#F6F6F6] px-4 py-2.5">
                            <div className="flex items-center justify-between">
                                <span className="flex items-center gap-3 text-[13px]">{tglSaja(r.created_at)}<Badge tone={tone}>{label}</Badge></span>
                                <b className={`text-[15px] ${r.points > 0 ? 'text-[#2EAE74]' : 'text-[#E5483B]'}`}>{r.points > 0 ? '+' : ''}{num(r.points)}</b>
                            </div>
                            <div className="mt-0.5 flex items-center justify-between text-[12px] text-[#8C8C8C]">
                                {r.sale_id ? <Link href={`/customer/faktur/${r.sale_id}`} className="text-pri">{r.invoice_no}</Link> : <span>{r.note ?? '-'}</span>}
                                <span>saldo {num(r.saldo)}</span>
                            </div>
                        </div>
                    );
                })}
            </div>
            <p className="mt-auto pt-4 text-[11px] leading-snug text-[#8C8C8C]">{b.catatan}</p>
        </Kartu>
    );
}

export default function Laporan({ kode, kategori, judul, jenis, ket, tata, branches, cabang, dari, sampai, q, filter, filterDef, kpi, bagian }: Props) {
    const nama = branches.length < 2 ? branches[0]?.name : null;   // CS: nama cabangnya tampil di keterangan karena tidak ada pilihan cabang
    const bagianCari = bagian.reduce((a, b, i) => (b.cari ? i : a), -1);
    const kolom = tata ? tata.map((t) => `minmax(0,${t})`).join(' ') : '1fr';

    return (
        <AppLayout
            title={judul}
            subtitle={[kategori, nama, ket].filter(Boolean).join(' · ')}
            back={{ href: '/analitik', label: 'Analitik' }}
            action={
                <>
                    <CabangPill branches={branches} cabang={cabang} />
                    {jenis === 'hari' && <HariPill tgl={dari} />}
                    {jenis === 'rentang' && <RentangPill dari={dari} sampai={sampai} />}
                    <EksporBtn href={`/analitik/${kode}/ekspor${location.search}`} />
                </>
            }
        >
            <Head title={judul} />
            <div className={`grid gap-5 ${kpi.length >= 4 ? 'grid-cols-4' : kpi.length === 3 ? 'grid-cols-3' : 'grid-cols-2'}`}>
                {kpi.map(([label, v, f, sub, icon, tone], i) => <KpiCard key={label} label={label} value={nilaiKpi(v, f)} sub={sub} icon={icon ?? (f === 'rp' || f === 'rpr' ? 'cash' : 'kasir')} tone={tone ?? TONE_URUT[i % 4]} />)}
            </div>
            <div className="mt-5 grid items-stretch gap-5" style={{ gridTemplateColumns: kolom }}>
                {bagian.map((b, i) => b.tipe === 'bar' ? <Batang key={b.judul} b={b} filter={filter} /> : b.tipe === 'riwayat' ? <Riwayat key={b.judul} b={b} /> : <Tabel key={b.judul} b={b} i={i} bagianCari={bagianCari} q={q} filter={filter} filterDef={filterDef} />)}
            </div>
        </AppLayout>
    );
}
