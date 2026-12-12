import { Head, Link, usePage } from '@inertiajs/react';
import { useState } from 'react';
import { Cari, Tabs, visit } from '@/Components/Filter';
import { Badge, Modal, Pager, Th, zebra } from '@/Components/ui';
import { hpTampil, rp } from '@/lib/format';
import type { Paged, SharedProps } from '@/types';
import { StateBadge, TerbitGratis, VoucherLayout, type Aktif, type State } from './shared';

type Row = { id: number; code: string; name: string; balance: number | null; uses_left: number | null; source: 'sold' | 'free'; compliment: boolean; state: State; who: string | null; phone: string | null; sale_id: number | null; invoice_no: string | null; issuer: string; terbit: string; berlaku: string; wa: string | null };
type Props = {
    codes: Paged<Row>;
    filter: { q: string; status: State | null; asal: 'sold' | 'free' | 'compliment' | null };
    counts: { semua: number; active: number; used: number; expired: number; cancelled: number };
    terbit: string[] | null;
    aktif: Aktif[];
};

export default function Kode({ codes, filter, counts, terbit, aktif }: Props) {
    const { can } = usePage<SharedProps>().props;
    const [baru, setBaru] = useState(terbit);

    return (
        <VoucherLayout sub="Semua kode yang sudah terbit, dari penjualan di kasir maupun gratis dari Admin" action={can.voucherKelola && <TerbitGratis aktif={aktif} />}>
            <Head title="Kode voucher" />
            <section className="rounded-3xl bg-white p-6">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                    <Tabs param="status" value={filter.status} items={[{ key: null, label: 'Semua', n: counts.semua }, { key: 'active', label: 'Aktif', n: counts.active }, { key: 'used', label: 'Terpakai', n: counts.used }, { key: 'expired', label: 'Kedaluwarsa', n: counts.expired }, { key: 'cancelled', label: 'Dibatalkan', n: counts.cancelled }]} />
                    <div className="flex flex-wrap items-center gap-3">
                        <Cari initial={filter.q} placeholder="Cari kode, pembeli, atau no HP" className="w-full sm:w-[280px]" />
                        <select value={filter.asal ?? ''} onChange={(e) => visit({ asal: e.target.value || null })} className="h-10 rounded-full bg-[#F4F4F4] px-4 text-[13px] font-medium outline-none"><option value="">Semua asal</option><option value="sold">Dijual</option><option value="free">Gratis</option><option value="compliment">E-Gift Compliment</option></select>
                    </div>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full border-separate border-spacing-0 text-[13px]">
                        <thead><tr><Th className="!px-3">No</Th><Th className="!px-3">Kode</Th><Th className="!px-3">Voucher</Th><Th className="!px-3">Asal</Th><Th className="!px-3">Pembeli / penerima</Th><Th className="!px-3">Terbit</Th><Th className="!px-3">Berlaku s/d</Th><Th className="!px-3">Status</Th><Th className="!px-3">Aksi</Th></tr></thead>
                        <tbody>
                            {codes.rows.length === 0 && <tr><td colSpan={9} className="px-3 py-10 text-center text-[#8C8C8C]">Tidak ada kode yang cocok.</td></tr>}
                            {codes.rows.map((c, i) => (
                                <tr key={c.id} className={zebra(i)}>
                                    <td className="px-3 py-3 text-[#8C8C8C]">{(codes.page - 1) * codes.per + i + 1}</td>
                                    <td className="whitespace-nowrap px-3 py-3 font-mono text-[13px] font-semibold">{c.code}</td>
                                    <td className="px-3 py-3 text-[#5F5F5F]">{c.name}{c.balance !== null && <div className="text-[11px] font-semibold text-pri">Saldo {rp(c.balance)}</div>}{c.uses_left !== null && <div className="text-[11px] font-semibold text-pri">Sisa {c.uses_left}x</div>}</td>
                                    <td className="px-3 py-3">
                                        <Badge tone={c.source === 'sold' ? 'blue' : c.compliment ? 'gold' : 'purple'}>{c.source === 'sold' ? 'Dijual' : c.compliment ? 'E-Gift Compliment' : 'Gratis'}</Badge>
                                        <div className="mt-0.5 text-[11px]">{c.source === 'sold' && c.sale_id ? <Link href={`/customer/faktur/${c.sale_id}`} className="text-pri">{c.invoice_no}</Link> : <span className="text-[#8C8C8C]">oleh {c.issuer}</span>}</div>
                                    </td>
                                    <td className="px-3 py-3"><div className="font-semibold">{c.who ?? '-'}</div><div className="text-[11px] text-[#8C8C8C]">{hpTampil(c.phone)}</div></td>
                                    <td className="whitespace-nowrap px-3 py-3 text-[#5F5F5F]">{c.terbit}</td>
                                    <td className={`whitespace-nowrap px-3 py-3 ${c.state === 'expired' ? 'text-[#E5483B]' : 'text-[#5F5F5F]'}`}>{c.berlaku}</td>
                                    <td className="px-3 py-3"><StateBadge state={c.state} /></td>
                                    <td className="px-3 py-3"><div className="flex gap-1.5">
                                        <Link href={`/voucher/cek?kode=${c.code}`} className="rounded-full border border-[#DADADA] px-3 py-1 text-[12px] font-semibold">Detail</Link>
                                        {c.wa && <a href={c.wa} target="_blank" rel="noreferrer" className="rounded-full bg-[#E3F6EC] px-3 py-1 text-[12px] font-semibold text-[#2EAE74]">Kirim WA</a>}
                                    </div></td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                <Pager total={codes.total} page={codes.page} per={codes.per} noun="kode" />
            </section>

            {baru && (
                <Modal title={`${baru.length} kode diterbitkan`} sub="Salin atau kirim ke penerima lewat tombol Kirim WA di daftar." onClose={() => setBaru(null)}>
                    <div className="max-h-[320px] space-y-1 overflow-y-auto rounded-2xl bg-[#F8F8F8] p-3 font-mono text-[14px] font-semibold">{baru.map((k) => <div key={k}>{k}</div>)}</div>
                </Modal>
            )}
        </VoucherLayout>
    );
}
