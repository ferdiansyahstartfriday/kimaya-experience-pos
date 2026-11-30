import { Head, router, useForm } from '@inertiajs/react';
import { useState } from 'react';
import { Btn, Field, inputCls, Modal, Th, zebra } from '@/Components/ui';
import { hpTampil, num, rp, tgl, tglLokal } from '@/lib/format';
import { StatusBadge, TokoLayout } from './shared';

type Mutasi = { id: number; amount: number; mutated_at: string; description: string | null };
type Props = {
    o: { id: number; order_no: string; buyer_name: string; buyer_phone: string; buyer_birth_date: string | null; status: string; subtotal: number; discount_total: number; unique_code: number; payable_total: number; coupon_code: string | null; created_at: string; expires_at: string; paid_at: string | null; paid_via: string | null; paid_note: string | null; token: string };
    items: { item_name: string; qty: number; price: number; discount: number; kind: string }[];
    kode: { code: string; expires_on: string; status: string; name: string; wa: string | null }[];
    mutasi: (Mutasi & { bank_id: string; moota_id: string }) | null;
    menungguAktivasi: boolean; customerCocok: { id: number; name: string; member_id: string | null } | null;
    mutasiBebas: Mutasi[]; waMember: string | null; waPembeli: string | null;
};

export default function PesananShow(p: Props) {
    const { o } = p;
    const [modal, setModal] = useState<'lunas' | 'aktif' | null>(null);
    const bisaLunas = ['unpaid', 'expired', 'review'].includes(o.status);
    const batal = () => confirm(`Batalkan pesanan ${o.order_no}? Stok dikembalikan.`) && router.post(`/toko/pesanan/${o.id}/batal`, {}, { preserveScroll: true });

    return (
        <TokoLayout sub={<span className="flex items-center gap-2"><StatusBadge status={o.status} />{o.order_no} &middot; dibuat {tgl(o.created_at)}</span>}
            action={<>{bisaLunas && <Btn tone="line" onClick={batal}>Batalkan pesanan</Btn>}{bisaLunas && <Btn onClick={() => setModal('lunas')}>Lunas manual</Btn>}{p.menungguAktivasi && <Btn onClick={() => setModal('aktif')}>Aktifkan member</Btn>}</>}>
            <Head title={o.order_no} />
            <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_380px] items-start gap-5">
                <section className="rounded-3xl bg-white p-6">
                    <h2 className="text-[16px] font-semibold">Item pesanan</h2>
                    <div className="overflow-x-auto"><table className="mt-3 w-full border-separate border-spacing-0 text-[13px]">
                        <thead><tr><Th className="w-12">No</Th><Th>Item</Th><Th>Jumlah</Th><Th>Harga</Th><Th>Diskon</Th><Th>Subtotal</Th></tr></thead>
                        <tbody>
                            {p.items.map((i, k) => (
                                <tr key={k} className={zebra(k)}>
                                    <td className="px-4 py-3 text-[#8C8C8C]">{k + 1}</td><td className="px-4 py-3 font-semibold">{i.item_name}</td><td className="px-4 py-3">{num(i.qty)}</td>
                                    <td className="whitespace-nowrap px-4 py-3">{rp(i.price)}</td><td className="whitespace-nowrap px-4 py-3">{i.discount ? `-${rp(i.discount)}` : '-'}</td>
                                    <td className="whitespace-nowrap px-4 py-3 font-semibold">{rp(i.price * i.qty - i.discount)}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table></div>
                    <div className="mt-4 ml-auto max-w-[320px] space-y-1 text-[13px]">
                        <div className="flex justify-between"><span className="text-[#5F5F5F]">Sub total</span><b>{rp(o.subtotal)}</b></div>
                        {o.discount_total > 0 && <div className="flex justify-between"><span className="text-[#5F5F5F]">Diskon{o.coupon_code ? ` (${o.coupon_code})` : ''}</span><b>-{rp(o.discount_total)}</b></div>}
                        <div className="flex justify-between"><span className="text-[#5F5F5F]">Kode unik</span><b>{rp(o.unique_code)}</b></div>
                        <div className="flex justify-between border-t border-[#E4E4E4] pt-1 text-[15px]"><b>Total bayar</b><b>{rp(o.payable_total)}</b></div>
                    </div>

                    {p.kode.length > 0 && (
                        <>
                            <h2 className="mt-6 text-[16px] font-semibold">Kode voucher</h2>
                            <div className="overflow-x-auto"><table className="mt-3 w-full border-separate border-spacing-0 text-[13px]">
                                <thead><tr><Th>Kode</Th><Th>Voucher</Th><Th>Berlaku sampai</Th><Th>Status</Th><Th>Aksi</Th></tr></thead>
                                <tbody>
                                    {p.kode.map((c, k) => (
                                        <tr key={c.code} className={zebra(k)}>
                                            <td className="px-4 py-3 font-mono font-semibold">{c.code}</td><td className="px-4 py-3">{c.name}</td><td className="px-4 py-3">{tglLokal(c.expires_on, true)}</td><td className="px-4 py-3">{c.status}</td>
                                            <td className="px-4 py-3">{c.wa && <a href={c.wa} target="_blank" rel="noreferrer" className="rounded-full border border-[#DADADA] px-3 py-1 text-[12px] font-semibold">Kirim WA</a>}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table></div>
                        </>
                    )}
                </section>

                <aside className="space-y-5">
                    <section className="rounded-3xl bg-white p-6 text-[13px]">
                        <h2 className="text-[16px] font-semibold">Pembeli</h2>
                        <div className="mt-2 space-y-1">
                            <div className="flex justify-between"><span className="text-[#5F5F5F]">Nama</span><b>{o.buyer_name}</b></div>
                            <div className="flex justify-between"><span className="text-[#5F5F5F]">HP</span><b>{hpTampil(o.buyer_phone)}</b></div>
                            {o.buyer_birth_date && <div className="flex justify-between"><span className="text-[#5F5F5F]">Tanggal lahir</span><b>{tglLokal(o.buyer_birth_date, true)}</b></div>}
                        </div>
                        {p.waPembeli && <a href={p.waPembeli} target="_blank" rel="noreferrer" className="mt-3 block rounded-full border border-[#DADADA] py-2 text-center font-semibold">Follow up WhatsApp</a>}
                        <p className="mt-1 text-center text-[11px] text-[#8C8C8C]">Pesan sudah berisi rincian item, harga, total, dan langkah sesuai status.</p>
                    </section>
                    <section className="rounded-3xl bg-white p-6 text-[13px]">
                        <h2 className="text-[16px] font-semibold">Pembayaran</h2>
                        <div className="mt-2 space-y-1">
                            <div className="flex justify-between"><span className="text-[#5F5F5F]">Batas bayar</span><b>{tgl(o.expires_at)}</b></div>
                            <div className="flex justify-between"><span className="text-[#5F5F5F]">Dibayar</span><b>{o.paid_at ? tgl(o.paid_at) : '-'}</b></div>
                            {o.paid_via && <div className="flex justify-between"><span className="text-[#5F5F5F]">Cara</span><b>{o.paid_via === 'moota' ? 'Otomatis (Moota)' : 'Lunas manual'}</b></div>}
                            {o.paid_note && <div className="text-[#5F5F5F]">Catatan: {o.paid_note}</div>}
                            {p.mutasi && <div className="mt-2 rounded-xl bg-[#F7F7F7] p-3">Mutasi bank {rp(p.mutasi.amount)}<div className="text-[#8C8C8C]">{tgl(p.mutasi.mutated_at)} &middot; ref {p.mutasi.moota_id}</div></div>}
                        </div>
                    </section>
                    {p.waMember && <a href={p.waMember} target="_blank" rel="noreferrer" className="block rounded-full bg-pri py-3 text-center text-[14px] font-semibold text-white">Kirim Member ID lewat WA</a>}
                </aside>
            </div>

            {modal === 'lunas' && <Lunas p={p} onClose={() => setModal(null)} />}
            {modal === 'aktif' && <Aktif p={p} onClose={() => setModal(null)} />}
        </TokoLayout>
    );
}

// Hanya untuk uang yang sudah terbukti masuk rekening; wajib catatan, tercatat di audit.
function Lunas({ p, onClose }: { p: Props; onClose: () => void }) {
    const f = useForm<{ note: string; mutation_id: string }>({ note: '', mutation_id: '' });
    const m = p.mutasiBebas.find((x) => String(x.id) === f.data.mutation_id);
    const selisih = m ? m.amount - p.o.payable_total : 0;
    const minCatatan = selisih ? 10 : 3;

    return (
        <Modal title="Lunas manual" sub="Pastikan uangnya benar-benar sudah masuk rekening. Tindakan ini tercatat di audit." onClose={onClose}>
            <form onSubmit={(e) => { e.preventDefault(); f.post(`/toko/pesanan/${p.o.id}/lunas`, { preserveScroll: true, onSuccess: onClose }); }} className="space-y-3">
                <div className="rounded-xl bg-[#F7F7F7] px-4 py-3 text-[13px]">Total yang harus masuk: <b>{rp(p.o.payable_total)}</b></div>
                <Field label="Mutasi dari Moota (opsional)" error={f.errors.mutation_id} hint="Pilih bila uangnya sudah muncul di daftar uang masuk.">
                    <select className={inputCls} value={f.data.mutation_id} onChange={(e) => f.setData('mutation_id', e.target.value)}>
                        <option value="">Tidak ada, saya cek manual di rekening</option>
                        {p.mutasiBebas.map((x) => <option key={x.id} value={x.id}>{x.amount === p.o.payable_total ? 'COCOK - ' : ''}{tgl(x.mutated_at)} - {rp(x.amount)} - {x.description ?? ''}</option>)}
                    </select>
                </Field>
                {selisih !== 0 && (
                    <div className="rounded-xl bg-[#FFF4D6] px-4 py-3 text-[13px] text-[#B7791F]">
                        Nominal mutasi {selisih < 0 ? 'kurang' : 'lebih'} <b>{rp(Math.abs(selisih))}</b> dari total bayar. Pastikan uang ini memang dari pembeli pesanan ini, lalu tulis alasannya (mis. konfirmasi pembeli lewat WA). Selisih tercatat di audit.
                    </div>
                )}
                <Field label="Referensi mutasi bank" error={f.errors.note} hint="Contoh: BCA 27 Nov 10.05, Rp 200.123 dari Budi.">
                    <input className={inputCls} value={f.data.note} onChange={(e) => f.setData('note', e.target.value)} />
                </Field>
                <div className="grid grid-cols-2 gap-3 pt-2"><Btn type="button" tone="line" onClick={onClose}>Batal</Btn><Btn disabled={f.processing || f.data.note.trim().length < minCatatan}>Tandai lunas</Btn></div>
            </form>
        </Modal>
    );
}

// Magic Card online diaktifkan staf setelah uang masuk. Customer lama dipakai bila nomor HP-nya sudah ada; kalau tidak, dibuat customer baru.
function Aktif({ p, onClose }: { p: Props; onClose: () => void }) {
    const c = p.customerCocok;
    const sudah = !!c?.member_id;
    const f = useForm<{ customer_id: number | null; new_phone: string }>({ customer_id: c && !sudah ? c.id : null, new_phone: c ? '' : p.o.buyer_phone });

    return (
        <Modal title="Aktifkan Magic Card" sub={`Pembeli: ${p.o.buyer_name}, ${hpTampil(p.o.buyer_phone)}`} onClose={onClose}>
            <form onSubmit={(e) => { e.preventDefault(); f.post(`/toko/pesanan/${p.o.id}/aktifkan`, { preserveScroll: true, onSuccess: onClose }); }} className="space-y-3">
                {c && !sudah && <div className="rounded-xl bg-[#E3F6EC] px-4 py-3 text-[13px]">Nomor HP ini sudah terdaftar sebagai customer <b>{c.name}</b>. Magic Card akan dipasang ke customer tersebut.</div>}
                {sudah && <div className="rounded-xl bg-[#FDE8E6] px-4 py-3 text-[13px] text-[#E5483B]">Nomor HP ini sudah milik <b>{c!.name}</b> yang sudah menjadi member ({c!.member_id}). Satu customer hanya boleh punya satu Magic Card. Buat customer baru dengan nomor HP lain di bawah, atau refund pesanan ini.</div>}
                {(!c || sudah) && (
                    <Field label={sudah ? 'Customer baru dengan nomor HP lain' : 'Nomor HP customer baru'} error={f.errors.new_phone} hint="Customer baru dibuat dengan data pembeli. Nomor HP harus belum dipakai customer lain.">
                        <input className={inputCls} value={f.data.new_phone} onChange={(e) => f.setData('new_phone', e.target.value)} />
                    </Field>
                )}
                {f.errors.customer_id && <div className="text-[12px] text-[#E5483B]">{f.errors.customer_id}</div>}
                {(f.errors as Record<string, string>).order && <div className="text-[12px] text-[#E5483B]">{(f.errors as Record<string, string>).order}</div>}
                <div className="grid grid-cols-2 gap-3 pt-2"><Btn type="button" tone="line" onClick={onClose}>Batal</Btn><Btn disabled={f.processing}>Aktifkan</Btn></div>
            </form>
        </Modal>
    );
}
