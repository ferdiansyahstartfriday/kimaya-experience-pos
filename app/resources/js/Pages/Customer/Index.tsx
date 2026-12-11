import { Head, Link, router, usePage } from '@inertiajs/react';
import { useState } from 'react';
import { Cari } from '@/Components/Filter';
import { Badge, Btn, Icon, Modal, Pager, Th, zebra } from '@/Components/ui';
import AppLayout from '@/Layouts/AppLayout';
import { hpTampil, num, rp, tglSaja } from '@/lib/format';
import type { Paged, SharedProps } from '@/types';
import { CustomerForm, type Cust } from './Modals';

type Row = Cust & { id: number; branch: string | null; points: number; last_visit: string | null; total_sales: number };
type Props = { customers: Paged<Row>; total: number; filter: { q: string; tab: string | null } };

const TABS = [[null, 'Semua'], ['member', 'Member'], ['ulangtahun', 'Ulang tahun']] as const;

const tab = (key: string | null) => {
    const q = Object.fromEntries(new URLSearchParams(window.location.search)) as Record<string, string>;
    delete q.page;
    key ? (q.tab = key) : delete q.tab;
    router.get(window.location.pathname, q, { preserveState: true, replace: true });
};

export default function CustomerIndex({ customers, total, filter }: Props) {
    const { can, errors } = usePage<SharedProps>().props;
    const [form, setForm] = useState<Cust | 'baru' | null>(null);
    const [hapus, setHapus] = useState<Row | null>(null);

    return (
        <AppLayout title="Customer" subtitle={`Satu database untuk semua cabang · ${num(total)} customer`} action={can.customerUbah && <Btn onClick={() => setForm('baru')} className="flex items-center gap-2"><Icon name="plus" className="size-4" /> Customer baru</Btn>}>
            <Head title="Customer" />
            <section className="min-w-0 rounded-3xl bg-white p-6">
                <div className="mb-4 flex flex-wrap items-center gap-3">
                    <Cari initial={filter.q} placeholder="Cari nama atau nomor HP" className="flex-1" />
                    <div className="flex rounded-full bg-[#F4F4F4] p-1 max-w-full overflow-x-auto *:shrink-0 *:whitespace-nowrap">
                        {TABS.map(([k, label]) => <button key={label} onClick={() => tab(k)} className={`rounded-full px-5 py-2 text-[13px] ${filter.tab === k ? 'bg-white font-semibold text-pri shadow-sm' : 'text-[#5F5F5F]'}`}>{label}</button>)}
                    </div>
                </div>
                <div className="overflow-x-auto"><table className="w-full border-separate border-spacing-0 text-[13px]">
                    <thead><tr><Th className="!px-3">No</Th><Th className="!px-3">Customer</Th><Th className="!px-3">Cabang daftar</Th><Th className="!px-3">Member</Th><Th className="!px-3">Poin</Th><Th className="!px-3">Kunjungan terakhir</Th><Th className="!px-3">Total belanja</Th><Th className="!px-3">Aksi</Th></tr></thead>
                    <tbody>
                        {customers.rows.length === 0 && <tr><td colSpan={8} className="px-4 py-10 text-center text-[#8C8C8C]">Tidak ada customer yang cocok.</td></tr>}
                        {customers.rows.map((c, i) => {
                            return (
                                <tr key={c.id} onClick={() => router.visit(`/customer/${c.id}`)} className={`cursor-pointer ${zebra(i)}`}>
                                    <td className="px-3 py-3 text-[#8C8C8C]">{(customers.page - 1) * customers.per + i + 1}</td>
                                    <td className="whitespace-nowrap px-3 py-3"><div className="text-[14px] font-semibold">{c.name}</div><div className="text-[12px] text-[#8C8C8C]">{hpTampil(c.phone)}</div></td>
                                    <td className="min-w-[110px] px-3 py-3 text-[#5F5F5F]">{c.branch ?? '-'}</td>
                                    <td className="px-3 py-3">{c.member_id ? <Badge tone="gold">Member</Badge> : <span className="text-[#8C8C8C]">-</span>}</td>
                                    <td className="px-3 py-3">{c.member_id ? num(c.points) : <span className="text-[#8C8C8C]">-</span>}</td>
                                    <td className="whitespace-nowrap px-3 py-3 text-[#5F5F5F]">{c.last_visit ? tglSaja(c.last_visit) : '-'}</td>
                                    <td className="whitespace-nowrap px-3 py-3 text-right text-[14px] font-semibold">{rp(Number(c.total_sales))}</td>
                                    <td className="px-3 py-3" onClick={(e) => e.stopPropagation()}>
                                        <div className="flex gap-1.5">
                                            <Link href={`/customer/${c.id}`} className="rounded-full border border-pri px-3 py-1 text-[12px] font-semibold text-pri">Detail</Link>
                                            {can.customerUbah && <button onClick={() => setForm(c)} className="rounded-full border border-[#DADADA] px-3 py-1 text-[12px] font-semibold">Edit</button>}
                                            {can.customerHapus && <button onClick={() => setHapus(c)} className="rounded-full bg-[#FDE8E6] px-3 py-1 text-[12px] font-semibold text-[#E5483B]">Hapus</button>}
                                        </div>
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table></div>
                <Pager total={customers.total} page={customers.page} per={customers.per} noun="customer" />
            </section>


            {form && <CustomerForm key={form === 'baru' ? 'baru' : form.id} cust={form === 'baru' ? null : form} onClose={() => setForm(null)} />}
            {hapus && (
                <Modal title="Hapus customer?" sub={`${hapus.name} · ${hpTampil(hapus.phone)}`} onClose={() => setHapus(null)}>
                    {errors.hapus && <p className="mb-3 rounded-xl bg-[#FDE8E6] px-4 py-3 text-[13px] text-[#E5483B]">{errors.hapus}</p>}
                    <div className="grid grid-cols-2 gap-3"><Btn tone="line" onClick={() => setHapus(null)}>Batal</Btn><Btn tone="danger" onClick={() => router.delete(`/customer/${hapus.id}`, { onSuccess: () => setHapus(null) })}>Hapus</Btn></div>
                </Modal>
            )}
        </AppLayout>
    );
}
