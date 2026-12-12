import { Head, Link, router, usePage } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import { Btn, Field, InputRp, inputCls, Modal, Pager, Th, zebra } from '@/Components/ui';
import AppLayout from '@/Layouts/AppLayout';
import { hpTampil, rp } from '@/lib/format';
import type { Paged, SharedProps } from '@/types';
import { CustomerForm } from '../Customer/Modals';
import { HasilCompliment, StateBadge, tipeBadge, type HasilBaru, type State, type Tipe } from './shared';

type Template = { id: number; name: string; type: Tipe; min_amount: number | null; max_amount: number | null; masa: string; is_active: number };
type Row = { id: number; code: string; balance: number | null; state: State; customer_id: number | null; who: string | null; phone: string | null; reason: string | null; issuer: string; terbit: string; berlaku: string; wa: string | null };
type Cust = { id: number; name: string; phone: string | null; member_id: string | null };

// Halaman Penerima template E-Gift Compliment: siapa saja yang sudah diberi, dan tambah penerima baru
export default function Penerima({ template: t, codes, complimentBaru }: { template: Template; codes: Paged<Row>; complimentBaru: HasilBaru | null }) {
    const [tambah, setTambah] = useState(false);
    const nilai = t.type === 'gift' ? (t.min_amount === t.max_amount ? `Saldo ${rp(Number(t.min_amount))}` : `Saldo ${rp(Number(t.min_amount))} - ${rp(Number(t.max_amount))}`) : '1x treatment';

    return (
        <AppLayout title={t.name} subtitle={`${nilai} · berlaku ${t.masa}`} back={{ href: '/voucher/template?tipe=compliment', label: 'Template voucher' }}
            action={t.is_active ? <Btn onClick={() => setTambah(true)}>+ Tambah penerima</Btn> : undefined}>
            <Head title={`Penerima ${t.name}`} />
            <section className="rounded-3xl bg-white p-6">
                <div className="mb-4 flex items-center gap-3"><span className="text-[16px] font-semibold">Penerima</span>{tipeBadge(t.type, true)}{!t.is_active && <span className="text-[12px] text-[#8C8C8C]">Template nonaktif, tidak bisa menambah penerima.</span>}</div>
                <div className="overflow-x-auto">
                    <table className="w-full border-separate border-spacing-0 text-[13px]">
                        <thead><tr><Th className="!px-3">No</Th><Th className="!px-3">Customer</Th><Th className="!px-3">Kode</Th><Th className="!px-3">Nilai</Th><Th className="!px-3">Alasan</Th><Th className="!px-3">Diberikan</Th><Th className="!px-3">Berlaku s/d</Th><Th className="!px-3">Status</Th><Th className="!px-3">Aksi</Th></tr></thead>
                        <tbody>
                            {codes.rows.length === 0 && <tr><td colSpan={9} className="px-3 py-10 text-center text-[#8C8C8C]">Belum ada penerima. Klik "+ Tambah penerima".</td></tr>}
                            {codes.rows.map((c, i) => (
                                <tr key={c.id} className={zebra(i)}>
                                    <td className="px-3 py-3 text-[#8C8C8C]">{(codes.page - 1) * codes.per + i + 1}</td>
                                    <td className="px-3 py-3">{c.customer_id ? <Link href={`/customer/${c.customer_id}`} className="font-semibold text-pri">{c.who}</Link> : <span className="font-semibold">{c.who ?? '-'}</span>}<div className="text-[11px] text-[#8C8C8C]">{hpTampil(c.phone)}</div></td>
                                    <td className="whitespace-nowrap px-3 py-3 font-mono font-semibold">{c.code}</td>
                                    <td className="whitespace-nowrap px-3 py-3">{c.balance !== null ? `Saldo ${rp(c.balance)}` : '1x treatment'}</td>
                                    <td className="px-3 py-3 text-[#5F5F5F]">{c.reason ?? '-'}<div className="text-[11px] text-[#8C8C8C]">oleh {c.issuer}</div></td>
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
                <Pager total={codes.total} page={codes.page} per={codes.per} noun="penerima" />
            </section>

            {tambah && <TambahPenerima t={t} onClose={() => setTambah(false)} />}
            <HasilCompliment hasil={complimentBaru} />
        </AppLayout>
    );
}

// Cari customer (nama / no HP) atau buat baru, isi nominal (saldo berentang) + alasan, lalu beri 1 kode
function TambahPenerima({ t, onClose }: { t: Template; onClose: () => void }) {
    const { errors } = usePage<SharedProps>().props;
    const [q, setQ] = useState('');
    const [hasil, setHasil] = useState<Cust[]>([]);
    const [cust, setCust] = useState<Cust | null>(null);
    const [baru, setBaru] = useState(false);
    const [amount, setAmount] = useState('');
    const [reason, setReason] = useState('');
    const [proses, setProses] = useState(false);
    const rentang = t.type === 'gift' && t.min_amount !== t.max_amount;

    useEffect(() => {
        if (cust || q.trim().length < 2) { setHasil([]); return; }
        const h = setTimeout(() => fetch(`/customer/cari?q=${encodeURIComponent(q)}`, { headers: { Accept: 'application/json' } }).then((r) => r.json()).then(setHasil).catch(() => setHasil([])), 300);
        return () => clearTimeout(h);
    }, [q, cust]);

    const kirim = () => {
        setProses(true);
        router.post(`/customer/${cust!.id}/compliment`, { template_id: t.id, amount: rentang ? amount : null, reason }, { preserveScroll: true, onSuccess: onClose, onFinish: () => setProses(false) });
    };

    if (baru) return <CustomerForm cust={null} onClose={() => setBaru(false)} onSaved={(c) => { setCust(c); setBaru(false); }} />;

    return (
        <Modal title="Tambah penerima" sub={t.name} onClose={onClose}>
            <div className="space-y-3">
                <Field label="Customer" error={errors.template_id}>
                    {cust ? (
                        <div className="flex items-center justify-between rounded-xl bg-[#F4F4F4] px-4 py-2.5">
                            <div><div className="text-[14px] font-semibold">{cust.name}</div><div className="text-[12px] text-[#8C8C8C]">{hpTampil(cust.phone)}</div></div>
                            <button type="button" onClick={() => { setCust(null); setQ(''); }} className="text-[13px] font-semibold text-pri">Ganti</button>
                        </div>
                    ) : (
                        <>
                            <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Cari nama atau no HP" className={inputCls} />
                            <div className="mt-2 space-y-1">
                                {hasil.map((c) => (
                                    <button key={c.id} type="button" onClick={() => setCust(c)} className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-left hover:bg-[#F4F4F4]">
                                        <span className="text-[14px] font-semibold">{c.name}</span><span className="text-[12px] text-[#8C8C8C]">{hpTampil(c.phone)}</span>
                                    </button>
                                ))}
                                {q.trim().length >= 2 && hasil.length === 0 && <p className="px-3 text-[13px] text-[#8C8C8C]">Customer tidak ditemukan.</p>}
                                <button type="button" onClick={() => setBaru(true)} className="px-3 py-1 text-[13px] font-semibold text-pri">+ Customer baru</button>
                            </div>
                        </>
                    )}
                </Field>
                {rentang && <Field label="Nominal" error={errors.amount} hint={`${rp(Number(t.min_amount))} - ${rp(Number(t.max_amount))}`}><InputRp value={amount} onChange={setAmount} /></Field>}
                <Field label="Alasan (wajib)" error={errors.reason}><input value={reason} onChange={(e) => setReason(e.target.value)} placeholder="mis. Kompensasi keterlambatan" className={inputCls} /></Field>
            </div>
            <div className="mt-5 grid grid-cols-2 gap-3">
                <Btn tone="line" onClick={onClose}>Batal</Btn>
                <Btn disabled={!cust || (rentang && !amount) || reason.trim().length < 3 || proses} onClick={kirim}>Beri compliment</Btn>
            </div>
        </Modal>
    );
}
