import { Head, usePage } from '@inertiajs/react';
import { useState } from 'react';
import DaftarVoucher, { type VoucherMilik } from '@/Components/VoucherMilik';
import { Btn, Icon } from '@/Components/ui';
import AppLayout from '@/Layouts/AppLayout';
import { hpTampil, num, rp, rpRingkas, tglLokal, tglSaja } from '@/lib/format';
import type { SharedProps } from '@/types';
import { AdjustPoin, CustomerForm, Gabung, type Cust } from './Modals';

type Profil = Cust & {
    id: number; branch: string | null; points: number; points_rp: number; created_at: string; member_since: string | null; zenwel_visits: number; zenwel_total_sales: number; total_sales: number;
    birthday: { start: string; until: string; treatment: string | null; claimed: boolean } | null;
    vouchers: VoucherMilik[];
};

const inisial = (n: string) => (n.match(/\p{L}+/gu) ?? []).map((w) => w[0]).slice(0, 2).join('').toUpperCase();
const kartu = 'rounded-3xl bg-white p-6';
const judul = 'text-[13px] font-semibold text-[#5F5F5F]';

// Rincian satu customer: halaman sendiri supaya tabel daftar customer bisa selebar halaman.
export default function CustomerShow({ c }: { c: Profil }) {
    const { can } = usePage<SharedProps>().props;
    const [modal, setModal] = useState<'edit' | 'poin' | 'gabung' | null>(null);
    const info = [hpTampil(c.phone), c.gender === 'F' ? 'Perempuan' : c.gender === 'M' ? 'Laki-laki' : null, c.birth_date ? `lahir ${tglLokal(c.birth_date, true)}` : null].filter(Boolean).join(' · ');
    const stat = (label: string, value: string, sub: string) => (
        <div className="rounded-2xl bg-[#F8F8F8] px-3 py-3"><div className="text-[12px] text-[#8C8C8C]">{label}</div><div className="whitespace-nowrap text-[18px] font-semibold">{value}</div><div className="text-[11px] text-[#8C8C8C]">{sub}</div></div>
    );

    return (
        <AppLayout
            title={c.name}
            subtitle={hpTampil(c.phone)}
            back={{ href: '/customer', label: 'Customer' }}
            action={(can.customerUbah || can.agendaUbah) && (
                <div className="flex gap-3">
                    {can.customerUbah && <Btn tone="line" onClick={() => setModal('edit')}>Edit</Btn>}
                    {can.agendaUbah && <a href={`/agenda?customer=${c.id}`} className="grid h-11 place-items-center rounded-full bg-pri px-6 text-[14px] font-semibold text-white">Buat agenda</a>}
                </div>
            )}
        >
            <Head title={c.name} />
            <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-2">
                <section className={kartu}>
                    <div className="flex items-center gap-4">
                        <div className="grid size-14 shrink-0 place-items-center rounded-full bg-pri text-[18px] font-semibold text-white">{inisial(c.name)}</div>
                        <div>
                            <div className="text-[20px] font-semibold">{c.name}</div>
                            {c.member_id && <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFF4D6] px-3 py-1 text-[12px] font-semibold text-[#B7791F]"><Icon name="star" className="size-3.5" /> Magic Card Member</span>}
                        </div>
                    </div>
                    <div className="mt-3 text-[13px] text-[#5F5F5F]">{info}</div>
                    {c.email && <div className="text-[12px] text-[#8C8C8C]">{c.email}</div>}
                    <div className="text-[12px] text-[#8C8C8C]">Cabang daftar: {c.branch ?? '-'}</div>
                    {c.member_id && <div className="text-[12px] text-[#8C8C8C]">Member sejak {c.member_since ? tglSaja(c.member_since) : '-'} · {c.member_id}</div>}

                    <div className="mt-4 grid grid-cols-3 gap-3">
                        {stat('Poin', num(c.points), `= ${rp(c.points_rp)}`)}
                        {stat('Kunjungan', num(c.zenwel_visits), `sejak ${new Date(c.created_at.replace(' ', 'T') + 'Z').getFullYear()}`)}
                        {stat('Total belanja', rpRingkas(Number(c.total_sales)), 'semua cabang')}
                    </div>
                    {can.customerHapus && (
                        <div className="mt-2 flex gap-4 text-[12px] font-semibold text-pri">
                            <button onClick={() => setModal('poin')}>Sesuaikan poin</button>
                            <button onClick={() => setModal('gabung')}>Gabung duplikat</button>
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

                    <div className={`mt-4 ${judul}`}>Catatan</div>
                    <div className="mt-1 whitespace-pre-wrap rounded-2xl bg-[#F8F8F8] px-4 py-3 text-[13px]">{c.notes || <span className="text-[#8C8C8C]">Belum ada catatan.</span>}</div>
                </section>

                <section className={kartu}>
                    <div className={judul}>Voucher{c.vouchers.length > 0 && ` (${c.vouchers.filter((v) => v.status === 'active').length} aktif)`}</div>
                    <div className="mt-1">{c.vouchers.length ? <DaftarVoucher items={c.vouchers} /> : <p className="text-[13px] text-[#8C8C8C]">Belum punya voucher.</p>}</div>

                    <div className={`mt-5 ${judul}`}>Riwayat kunjungan</div>
                    <p className="mt-1 text-[13px] text-[#8C8C8C]">
                        Belum ada transaksi di sistem baru.{c.zenwel_visits > 0 && ` Riwayat Zenwel: ${num(c.zenwel_visits)} kunjungan, tidak dimigrasi.`}
                    </p>
                </section>
            </div>

            {modal === 'edit' && <CustomerForm cust={c} onClose={() => setModal(null)} />}
            {modal === 'poin' && <AdjustPoin id={c.id} name={c.name} saldo={c.points} onClose={() => setModal(null)} />}
            {modal === 'gabung' && <Gabung id={c.id} name={c.name} onClose={() => setModal(null)} />}
        </AppLayout>
    );
}
