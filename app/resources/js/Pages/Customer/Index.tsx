import { Head, router, usePage } from '@inertiajs/react';
import { useState } from 'react';
import { Cari } from '@/Components/Filter';
import { Badge, Btn, Icon, Modal, Pager, Th, zebra } from '@/Components/ui';
import AppLayout from '@/Layouts/AppLayout';
import { hpTampil, num, rp, rpRingkas, tglLokal, tglSaja } from '@/lib/format';
import type { Paged, SharedProps } from '@/types';
import { AdjustPoin, CustomerForm, Gabung, type Cust } from './Modals';
import DaftarVoucher, { type VoucherMilik } from '@/Components/VoucherMilik';

type Row = Cust & { id: number; branch: string | null; points: number; last_visit: string | null; total_sales: number };
type Profil = Cust & {
    id: number; branch: string | null; points: number; points_rp: number; created_at: string; member_since: string | null; zenwel_visits: number; zenwel_total_sales: number; total_sales: number;
    birthday: { start: string; until: string; treatment: string | null; claimed: boolean } | null;
    vouchers: VoucherMilik[];
};
type Props = { customers: Paged<Row>; selected: Profil | null; total: number; filter: { q: string; tab: string | null } };

const TABS = [[null, 'Semua'], ['member', 'Member'], ['ulangtahun', 'Ulang tahun']] as const;
const inisial = (n: string) => (n.match(/\p{L}+/gu) ?? []).map((w) => w[0]).slice(0, 2).join('').toUpperCase();

// pilih baris: ganti ?id= tanpa membuang halaman, tab, dan pencarian
const pilih = (id: number) => router.get(window.location.pathname, { ...Object.fromEntries(new URLSearchParams(window.location.search)), id }, { preserveState: true, preserveScroll: true, replace: true });
const tab = (key: string | null) => {
    const q = Object.fromEntries(new URLSearchParams(window.location.search)) as Record<string, string>;
    delete q.page; delete q.id;
    key ? (q.tab = key) : delete q.tab;
    router.get(window.location.pathname, q, { preserveState: true, replace: true });
};

export default function CustomerIndex({ customers, selected, total, filter }: Props) {
    const { can, errors } = usePage<SharedProps>().props;
    const [form, setForm] = useState<Cust | 'baru' | null>(null);
    const [hapus, setHapus] = useState<Row | null>(null);
    const [modal, setModal] = useState<'poin' | 'gabung' | null>(null);

    return (
        <AppLayout title="Customer" subtitle={`Satu database untuk semua cabang · ${num(total)} customer`} action={can.customerUbah && <Btn onClick={() => setForm('baru')} className="flex items-center gap-2"><Icon name="plus" className="size-4" /> Customer baru</Btn>}>
            <Head title="Customer" />
            <div className="grid grid-cols-1 lg:grid-cols-[1fr_440px] items-start gap-5">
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
                                const on = selected?.id === c.id;
                                return (
                                    <tr key={c.id} onClick={() => pilih(c.id)} className={`cursor-pointer ${on ? 'bg-pri-tint' : zebra(i)}`}>
                                        <td className={`px-3 py-3 text-[#8C8C8C] ${on ? 'border-l-4 border-pri' : ''}`}>{(customers.page - 1) * customers.per + i + 1}</td>
                                        <td className="whitespace-nowrap px-3 py-3"><div className="text-[14px] font-semibold">{c.name}</div><div className="text-[12px] text-[#8C8C8C]">{hpTampil(c.phone)}</div></td>
                                        <td className="min-w-[110px] px-3 py-3 text-[#5F5F5F]">{c.branch ?? '-'}</td>
                                        <td className="px-3 py-3">{c.member_id ? <Badge tone="gold">Member</Badge> : <span className="text-[#8C8C8C]">-</span>}</td>
                                        <td className="px-3 py-3">{c.member_id ? num(c.points) : <span className="text-[#8C8C8C]">-</span>}</td>
                                        <td className="whitespace-nowrap px-3 py-3 text-[#5F5F5F]">{c.last_visit ? tglSaja(c.last_visit) : '-'}</td>
                                        <td className="whitespace-nowrap px-3 py-3 text-right text-[14px] font-semibold">{rp(Number(c.total_sales))}</td>
                                        <td className="px-3 py-3" onClick={(e) => e.stopPropagation()}>
                                            <div className="flex gap-1.5">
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

                <aside className="rounded-3xl bg-white p-6">
                    {selected ? <Detail c={selected} onEdit={() => setForm(selected)} onModal={setModal} /> : <p className="py-16 text-center text-[#8C8C8C]">Pilih customer di daftar.</p>}
                </aside>
            </div>

            {form && <CustomerForm key={form === 'baru' ? 'baru' : form.id} cust={form === 'baru' ? null : form} onClose={() => setForm(null)} />}
            {selected && modal === 'poin' && <AdjustPoin id={selected.id} name={selected.name} saldo={selected.points} onClose={() => setModal(null)} />}
            {selected && modal === 'gabung' && <Gabung id={selected.id} name={selected.name} onClose={() => setModal(null)} />}
            {hapus && (
                <Modal title="Hapus customer?" sub={`${hapus.name} · ${hpTampil(hapus.phone)}`} onClose={() => setHapus(null)}>
                    {errors.hapus && <p className="mb-3 rounded-xl bg-[#FDE8E6] px-4 py-3 text-[13px] text-[#E5483B]">{errors.hapus}</p>}
                    <div className="grid grid-cols-2 gap-3"><Btn tone="line" onClick={() => setHapus(null)}>Batal</Btn><Btn tone="danger" onClick={() => router.delete(`/customer/${hapus.id}`, { onSuccess: () => setHapus(null) })}>Hapus</Btn></div>
                </Modal>
            )}
        </AppLayout>
    );
}

function Detail({ c, onEdit, onModal }: { c: Profil; onEdit: () => void; onModal: (m: 'poin' | 'gabung') => void }) {
    const { can } = usePage<SharedProps>().props;
    const info = [hpTampil(c.phone), c.gender === 'F' ? 'Perempuan' : c.gender === 'M' ? 'Laki-laki' : null, c.birth_date ? `lahir ${tglLokal(c.birth_date, true)}` : null].filter(Boolean).join(' · ');
    const stat = (label: string, value: string, sub: string) => (
        <div className="rounded-2xl bg-[#F8F8F8] px-3 py-3"><div className="text-[12px] text-[#8C8C8C]">{label}</div><div className="whitespace-nowrap text-[18px] font-semibold">{value}</div><div className="text-[11px] text-[#8C8C8C]">{sub}</div></div>
    );

    return (
        <>
            <div className="flex items-center gap-4">
                <div className="grid size-14 shrink-0 place-items-center rounded-full bg-pri text-[18px] font-semibold text-white">{inisial(c.name)}</div>
                <div>
                    <div className="text-[20px] font-semibold">{c.name}</div>
                    {c.member_id && <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFF4D6] px-3 py-1 text-[12px] font-semibold text-[#B7791F]"><Icon name="star" className="size-3.5" /> Magic Card Member</span>}
                </div>
            </div>
            <div className="mt-3 text-[13px] text-[#5F5F5F]">{info}</div>
            <div className="text-[12px] text-[#8C8C8C]">Cabang daftar: {c.branch ?? '-'}</div>
            {c.member_id && <div className="text-[12px] text-[#8C8C8C]">Member sejak {c.member_since ? tglSaja(c.member_since) : '-'} · {c.member_id}</div>}

            <div className="mt-4 grid grid-cols-3 gap-3">
                {stat('Poin', num(c.points), `= ${rp(c.points_rp)}`)}
                {stat('Kunjungan', num(c.zenwel_visits), `sejak ${new Date(c.created_at.replace(' ', 'T') + 'Z').getFullYear()}`)}
                {stat('Total belanja', rpRingkas(Number(c.total_sales)), 'semua cabang')}
            </div>
            {can.customerHapus && (
                <div className="mt-2 flex gap-4 text-[12px] font-semibold text-pri">
                    <button onClick={() => onModal('poin')}>Sesuaikan poin</button>
                    <button onClick={() => onModal('gabung')}>Gabung duplikat</button>
                </div>
            )}

            {c.birthday && (
                <div className="mt-4 flex items-center gap-3 rounded-2xl bg-[#FFF4DB] px-4 py-3">
                    <span className="grid size-10 shrink-0 place-items-center rounded-full bg-[#F5B731] text-white"><Icon name="star" className="size-5" /></span>
                    <div className="min-w-0 flex-1">
                        <div className="text-[14px] font-semibold">Free {c.birthday.treatment ?? 'treatment ulang tahun'}</div>
                        <div className="text-[12px] text-[#8C8C8C]">Ulang tahun {tglLokal(c.birthday.start)} · s/d {tglLokal(c.birthday.until, true)}</div>
                    </div>
                    <span className={`shrink-0 text-[12px] font-semibold ${c.birthday.claimed ? 'text-[#2EAE74]' : 'text-[#B7791F]'}`}>{c.birthday.claimed ? 'Sudah diklaim' : 'Belum diklaim'}</span>
                </div>
            )}

            <div className="mt-4 text-[13px] font-semibold text-[#5F5F5F]">Voucher{c.vouchers.length > 0 && ` (${c.vouchers.filter((v) => v.status === 'active').length} aktif)`}</div>
            <div className="mt-1">{c.vouchers.length ? <DaftarVoucher items={c.vouchers} /> : <p className="text-[13px] text-[#8C8C8C]">Belum punya voucher.</p>}</div>

            <div className="mt-4 text-[13px] font-semibold text-[#5F5F5F]">Catatan</div>
            <div className="mt-1 whitespace-pre-wrap rounded-2xl bg-[#F8F8F8] px-4 py-3 text-[13px]">{c.notes || <span className="text-[#8C8C8C]">Belum ada catatan.</span>}</div>

            <div className="mt-4 text-[13px] font-semibold text-[#5F5F5F]">Riwayat kunjungan</div>
            <p className="mt-1 text-[13px] text-[#8C8C8C]">
                Belum ada transaksi di sistem baru.{c.zenwel_visits > 0 && ` Riwayat Zenwel: ${num(c.zenwel_visits)} kunjungan, tidak dimigrasi.`}
            </p>

            <div className={`mt-5 grid gap-3 ${can.agendaUbah ? 'grid-cols-[1fr_1.6fr]' : ''}`}>
                {can.customerUbah ? <Btn tone="line" onClick={onEdit}>Edit</Btn> : <span />}
                {can.agendaUbah && <a href={`/agenda?customer=${c.id}`} className="grid h-11 place-items-center rounded-full bg-pri text-[14px] font-semibold text-white">Buat agenda</a>}
            </div>
        </>
    );
}
