import { Head, Link, router, usePage } from '@inertiajs/react';
import { useState } from 'react';
import { Badge, Btn, inputCls, Pager, Th, zebra } from '@/Components/ui';
import KartuLayout from '@/Layouts/KartuLayout';
import { hpTampil, rp, tglPendek } from '@/lib/format';
import type { Paged, SharedProps } from '@/types';

type Req = {
    id: number; sale_id: number; type: 'void' | 'refund'; reason: string; status: 'pending' | 'approved' | 'rejected'; requested_at: string; decided_at: string | null;
    invoice_no: string; sold_at: string; grand_total: number; refund_status: 'none' | 'pending' | 'refunded'; branch: string; customer: string | null; phone: string | null; requester: string; requester_role: string;
};
type Detail = {
    id: number; invoice_no: string; sale_id: number; type: 'void' | 'refund'; status: Req['status']; reason: string; customer: string | null; phone: string | null; items: string[];
    payments: { name: string; amount: number }[]; decision_note: string | null; refund_status: Req['refund_status']; refunded_at: string | null; refund_method: string | null; dampak: string[];
};
type Props = { requests: Paged<Req>; tab: 'menunggu' | 'disetujui' | 'ditolak'; selected: Detail | null; jumlah: Record<string, number>; metode: { id: number; name: string }[] };

const TIPE = { void: <Badge tone="red">Void</Badge>, refund: <Badge tone="gold">Refund</Badge> };
const STATUS = { pending: <Badge tone="gold">Menunggu</Badge>, approved: <Badge tone="green">Disetujui</Badge>, rejected: <Badge tone="grey">Ditolak</Badge> };
const ROLE = { cs: 'CS', admin: 'Admin', owner: 'Owner' } as Record<string, string>;

export default function PersetujuanPage({ requests, tab, selected, jumlah, metode }: Props) {
    const { can } = usePage<SharedProps>().props;
    const [catatan, setCatatan] = useState('');
    const [metodeRefund, setMetodeRefund] = useState('');
    const [err, setErr] = useState<Record<string, string>>({});
    const pilih = (id: number) => router.get('/void', { tab, id }, { preserveState: true, preserveScroll: true });
    const tabBtn = (k: string, label: string, n?: number) => (
        <button key={k} onClick={() => router.get('/void', { tab: k })} className={`whitespace-nowrap rounded-xl px-5 py-2 text-[13px] ${tab === k ? 'bg-white font-semibold text-pri shadow-sm' : 'text-[#5F5F5F]'}`}>{label}{n ? ` ${n}` : ''}</button>
    );
    const putuskan = (keputusan: 'setuju' | 'tolak') => selected && router.post(`/void/${selected.id}/putuskan`, { keputusan, catatan }, { preserveScroll: true, onError: setErr, onSuccess: () => { setCatatan(''); setErr({}); } });
    const tandaiRefund = () => selected && router.post(`/void/${selected.id}/refund`, { method_id: Number(metodeRefund) }, { preserveScroll: true, onError: setErr });

    return (
        <KartuLayout
            title="Persetujuan void & refund"
            sub="Diajukan CS dari detail faktur. Admin atau Owner yang memutuskan, semua tercatat di audit log."
            action={<div className="flex rounded-2xl bg-[#F4F4F4] p-1 max-w-full overflow-x-auto *:shrink-0 *:whitespace-nowrap">{tabBtn('menunggu', 'Menunggu', jumlah.menunggu)}{tabBtn('disetujui', 'Disetujui')}{tabBtn('ditolak', 'Ditolak')}</div>}
        >
            <Head title="Persetujuan void" />
            <table className="w-full border-separate border-spacing-0 text-[14px]">
                <thead><tr><Th className="w-14">No</Th><Th>Faktur</Th><Th>Cabang</Th><Th>Customer</Th><Th>Total</Th><Th>Tipe</Th><Th>Diajukan</Th><Th>Status</Th></tr></thead>
                <tbody>
                    {requests.rows.length === 0 && <tr><td colSpan={8} className="px-4 py-10 text-center text-[#8C8C8C]">{tab === 'menunggu' ? 'Tidak ada pengajuan yang menunggu keputusan.' : 'Belum ada data.'}</td></tr>}
                    {requests.rows.map((r, i) => (
                        <tr key={r.id} onClick={() => pilih(r.id)} className={`cursor-pointer ${selected?.id === r.id ? 'bg-pri-tint' : zebra(i)}`}>
                            <td className="px-4 py-3.5 text-[#8C8C8C]">{(requests.page - 1) * requests.per + i + 1}</td>
                            <td className="px-4 py-3.5"><Link href={`/customer/faktur/${r.sale_id}`} onClick={(e) => e.stopPropagation()} className="font-semibold text-pri">{r.invoice_no}</Link><div className="text-[11px] text-[#8C8C8C]">{tglPendek(r.sold_at)}</div></td>
                            <td className="px-4 py-3.5">{r.branch.replace(/^Kimaya Experience /, '')}</td>
                            <td className="px-4 py-3.5">{r.customer ?? 'Umum'}{r.phone && <div className="whitespace-nowrap text-[11px] text-[#8C8C8C]">{hpTampil(r.phone)}</div>}</td>
                            <td className="px-4 py-3.5 font-semibold">{rp(r.grand_total)}</td>
                            <td className="px-4 py-3.5">{TIPE[r.type]}</td>
                            <td className="px-4 py-3.5">{r.requester} ({ROLE[r.requester_role]})<div className="text-[11px] text-[#8C8C8C]">{tglPendek(r.requested_at)}</div></td>
                            <td className="px-4 py-3.5">{r.type === 'refund' && r.status === 'approved' && r.refund_status === 'pending' ? <Badge tone="gold">Refund menunggu</Badge> : r.type === 'refund' && r.refund_status === 'refunded' ? <Badge tone="green">Refund selesai</Badge> : STATUS[r.status]}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
            <Pager total={requests.total} page={requests.page} per={requests.per} noun="pengajuan" />

            {selected && (
                <div className="mt-5 rounded-2xl bg-[#F7F7F7] p-5">
                    <div className="flex items-center gap-3"><h3 className="text-[18px] font-semibold">{selected.invoice_no}</h3>{TIPE[selected.type]}</div>
                    <div className="mt-1 text-[13px] text-[#8C8C8C]">{selected.customer ?? 'Umum'}{selected.phone && ` · ${hpTampil(selected.phone)}`} &middot; {selected.items.join(', ')} &middot; dibayar {selected.payments.map((p) => `${p.name} ${rp(p.amount)}`).join(' + ')}</div>

                    <div className="mt-4 grid grid-cols-1 lg:grid-cols-2 gap-6">
                        <div>
                            <div className="text-[13px] font-semibold">Alasan dari CS</div>
                            <div className="mt-2 rounded-xl bg-white px-4 py-3 text-[14px]">{selected.reason}</div>
                            {selected.status === 'pending' && <div className="mt-3 rounded-xl bg-[#FFF4D6] px-4 py-3 text-[13px] text-[#B7791F]">{selected.type === 'void' ? 'Void' : 'Refund'} tidak bisa dibatalkan. Bila perlu, CS input ulang transaksinya.</div>}
                            {selected.decision_note && <><div className="mt-3 text-[13px] font-semibold">Catatan keputusan</div><div className="mt-2 rounded-xl bg-white px-4 py-3 text-[14px]">{selected.decision_note}</div></>}
                        </div>
                        {selected.status === 'pending' && (
                            <div>
                                <div className="text-[13px] font-semibold">Bila disetujui, sistem otomatis:</div>
                                <ul className="mt-2 space-y-1.5 text-[13px]">{selected.dampak.map((d) => <li key={d} className="flex gap-2"><span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-pri" />{d}</li>)}{selected.type === 'refund' && <li className="flex gap-2"><span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-pri" />Status refund menunggu pengembalian uang</li>}</ul>
                            </div>
                        )}
                    </div>

                    {can.salePutuskan && selected.status === 'pending' && (
                        <div className="mt-5 flex items-end gap-4 border-t border-[#E4E4E4] pt-4">
                            <label className="flex-1 text-[13px]">Catatan keputusan (wajib bila menolak)
                                <input value={catatan} onChange={(e) => setCatatan(e.target.value)} placeholder="Tulis catatan..." className={`${inputCls} mt-1`} />
                                {err.catatan && <span className="text-[12px] text-[#E5483B]">{err.catatan}</span>}
                            </label>
                            <Btn tone="danger" className="!bg-[#FDE8E6] !text-[#E5483B] w-40" onClick={() => putuskan('tolak')}>Tolak</Btn>
                            <Btn className="w-48" onClick={() => putuskan('setuju')}>Setujui {selected.type}</Btn>
                        </div>
                    )}
                    {err.keputusan && <div className="mt-2 text-[12px] text-[#E5483B]">{err.keputusan}</div>}

                    {can.salePutuskan && selected.type === 'refund' && selected.status === 'approved' && (
                        <div className="mt-5 border-t border-[#E4E4E4] pt-4">
                            {selected.refund_status === 'refunded'
                                ? <div className="text-[14px] font-semibold text-[#2EAE74]">Uang sudah dikembalikan via {selected.refund_method}.</div>
                                : (
                                    <div className="flex items-end gap-4">
                                        <label className="w-64 text-[13px]">Metode pengembalian uang
                                            <select value={metodeRefund} onChange={(e) => setMetodeRefund(e.target.value)} className={`${inputCls} mt-1`}><option value="">Pilih metode</option>{metode.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}</select>
                                            {err.method_id && <span className="text-[12px] text-[#E5483B]">{err.method_id}</span>}
                                        </label>
                                        <Btn disabled={!metodeRefund} onClick={tandaiRefund}>Tandai refund selesai</Btn>
                                    </div>
                                )}
                        </div>
                    )}
                </div>
            )}
        </KartuLayout>
    );
}
