import { Head, router } from '@inertiajs/react';
import { Badge, Btn, Pager, Th, zebra } from '@/Components/ui';
import { hpTampil, rp, tgl } from '@/lib/format';
import type { Paged } from '@/types';
import { CabangFilter, TokoLayout } from './shared';

type Cart = { id: number; branch: string; name: string; phone: string; items: string; total: number; last_active_at: string; contacted_at: string | null };

// Pembeli yang mengisi nama dan HP lalu berhenti sebelum membuat pesanan. Hilang otomatis setelah 7 hari atau saat mereka checkout.
export default function Belum({ carts, cabang, branches }: { carts: Paged<Cart>; cabang: number | null; branches: { id: number; name: string }[] }) {
    return (
        <TokoLayout sub="Pembeli yang sudah mengisi nama dan HP tapi belum membuat pesanan. Hubungi lewat WhatsApp bila perlu.">
            <Head title="Belum selesai" />
            <section className="rounded-3xl bg-white p-6">
                {branches.length > 0 && <div className="flex justify-end"><CabangFilter branches={branches} value={cabang} /></div>}
                <table className="w-full border-separate border-spacing-0 text-[13px]">
                    <thead><tr><Th className="w-12">No</Th><Th>Pembeli</Th>{branches.length > 0 && <Th>Cabang</Th>}<Th>Isi keranjang</Th><Th>Total</Th><Th>Terakhir aktif</Th><Th>Status</Th><Th>Aksi</Th></tr></thead>
                    <tbody>
                        {carts.rows.length === 0 && <tr><td colSpan={8} className="px-4 py-10 text-center text-[#8C8C8C]">Tidak ada yang tertinggal.</td></tr>}
                        {carts.rows.map((c, i) => {
                            const isi = (JSON.parse(c.items) as { name: string; qty: number }[]).map((x) => `${x.qty}x ${x.name}`).join(', ');
                            const pesan = encodeURIComponent(`Halo ${c.name}, kami dari Kimaya Experience. Ada kendala saat memesan voucher tadi? Kami siap bantu.`);
                            return (
                                <tr key={c.id} className={zebra(i)}>
                                    <td className="px-4 py-3 text-[#8C8C8C]">{(carts.page - 1) * carts.per + i + 1}</td>
                                    <td className="px-4 py-3 font-semibold">{c.name}<div className="text-[12px] font-normal text-[#8C8C8C]">{hpTampil(c.phone)}</div></td>
                                    {branches.length > 0 && <td className="px-4 py-3">{c.branch}</td>}
                                    <td className="max-w-[280px] px-4 py-3 text-[#5F5F5F]">{isi}</td>
                                    <td className="whitespace-nowrap px-4 py-3 font-semibold">{rp(c.total)}</td>
                                    <td className="whitespace-nowrap px-4 py-3">{tgl(c.last_active_at)}</td>
                                    <td className="px-4 py-3">{c.contacted_at ? <Badge tone="green">Sudah dihubungi</Badge> : <Badge tone="gold">Belum dihubungi</Badge>}</td>
                                    <td className="px-4 py-3">
                                        <div className="flex gap-2">
                                            <a href={`https://wa.me/${c.phone}?text=${pesan}`} target="_blank" rel="noreferrer" className="rounded-full border border-[#DADADA] px-3 py-1 text-[12px] font-semibold">WhatsApp</a>
                                            {!c.contacted_at && <Btn tone="line" className="!h-7 !px-3 !text-[12px]" onClick={() => router.post(`/toko/belum-selesai/${c.id}/dihubungi`, {}, { preserveScroll: true })}>Tandai dihubungi</Btn>}
                                        </div>
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
                <Pager total={carts.total} page={carts.page} per={carts.per} noun="keranjang" />
            </section>
        </TokoLayout>
    );
}
