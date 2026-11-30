import { Head } from '@inertiajs/react';
import { Btn, Th, zebra } from '@/Components/ui';
import AppLayout from '@/Layouts/AppLayout';
import { num, rp, tgl, tglHari, tglLokal } from '@/lib/format';
import { namaMetode, selisihTeks } from './shared';

type Props = {
    s: { id: number; branch: string; business_date: string; settled_at: string; by_name: string };
    lines: { id: number; name: string; type: string; tx_count: number; system_total: number; actual_total: number | null; note: string | null }[];
    ringkasan: { faktur: number; subtotal: number; diskon: number; pajak_sc: number; kode_unik: number; total: number };
    susulan: { n: number; total: number };
    cetak: string; // waktu cetak WIB 'Y-m-d H:i:s'
};

// Detail settlement yang sudah disimpan. Layar: tabel rincian. Cetak: struk thermal 80mm (isi sama dengan Kimaya Reserve).
export default function SettlementShow({ s, lines, ringkasan: r, susulan, cetak }: Props) {
    const uang = lines.filter((l) => l.actual_total !== null);
    const info = lines.filter((l) => l.actual_total === null);
    const harap = uang.reduce((t, l) => t + l.system_total, 0);
    const aktual = uang.reduce((t, l) => t + l.actual_total!, 0);
    const totalSelisih = aktual - harap;
    const penyimpan = 'CS';
    const dicetak = `${tglLokal(cetak.slice(0, 10), true)}, ${cetak.slice(11, 16).replace(':', '.')}`;
    const tglTrx = tglLokal(s.business_date, true);
    const Baris = ({ l, v, tebal }: { l: string; v: string; tebal?: boolean }) => <div className={`flex justify-between ${tebal ? 'font-bold' : ''}`}><span>{l}</span><span>{v}</span></div>;
    const Garis = () => <div className="my-2 border-t border-dashed border-black" />;

    return (
        <AppLayout title="Settlement" subtitle={`${s.branch} · ${tglHari(s.business_date)}`} back={{ href: '/analitik/settlement', label: 'Settlement' }}
            action={<><a href={`/analitik/settlement/${s.id}/ekspor`} className="grid h-12 place-items-center rounded-full border-[1.5px] border-pri bg-white px-7 text-[14px] font-semibold text-pri">Ekspor CSV</a><Btn onClick={() => window.print()}>Cetak</Btn></>}>
            <Head title="Settlement" />
            <style>{`@media print { body * { visibility: hidden; } #struk, #struk * { visibility: visible; } #struk { display: block !important; position: absolute; left: 0; top: 0; width: 80mm; } @page { size: 80mm auto; margin: 4mm; } }`}</style>
            <section className="rounded-3xl bg-white p-6">
                <h2 className="text-[20px] font-semibold">Settlement {s.branch}</h2>
                <p className="text-[12px] text-[#8C8C8C]">Tanggal transaksi {tglHari(s.business_date)} &middot; disimpan {tgl(s.settled_at)} oleh {s.by_name}</p>
                <div className="overflow-x-auto"><table className="mt-4 w-full border-separate border-spacing-0 text-[13px]">
                    <thead><tr><Th className="w-12">No</Th><Th>Metode</Th><Th>Transaksi</Th><Th>Total sistem</Th><Th>Total aktual</Th><Th>Perbedaan</Th><Th>Catatan</Th></tr></thead>
                    <tbody>
                        {lines.map((l, i) => {
                            const sel = l.actual_total === null ? null : l.actual_total - l.system_total;
                            return (
                                <tr key={l.id} className={zebra(i)}>
                                    <td className="px-4 py-3 text-[#8C8C8C]">{i + 1}</td>
                                    <td className={`px-4 py-3 ${l.actual_total === null ? 'text-[#5F5F5F]' : 'text-[14px] font-semibold'}`}>{namaMetode(l)}{l.actual_total === null && <span className="ml-2 text-[11px] text-[#8C8C8C]">info</span>}</td>
                                    <td className="px-4 py-3">{num(l.tx_count)}</td>
                                    <td className="whitespace-nowrap px-4 py-3">{l.actual_total === null ? '-' : ''}{rp(l.system_total)}</td>
                                    <td className="whitespace-nowrap px-4 py-3">{l.actual_total === null ? '-' : rp(l.actual_total)}</td>
                                    <td className={`whitespace-nowrap px-4 py-3 font-semibold ${sel === null ? '' : sel === 0 ? 'text-[#2EAE74]' : 'text-[#E5483B]'}`}>{sel === null ? '-' : selisihTeks(sel, rp)}</td>
                                    <td className="px-4 py-3 text-[#5F5F5F]">{l.note ?? '-'}</td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table></div>
                <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-x-10 gap-y-1 rounded-2xl bg-[#F7F7F7] p-4 text-[13px]">
                    <span className="flex justify-between"><span className="text-[#5F5F5F]">Total penjualan ({num(r.faktur)} trx)</span><b>{rp(r.total)}</b></span><span className="flex justify-between"><span className="text-[#5F5F5F]">Sub total</span><b>{rp(r.subtotal)}</b></span>
                    <span className="flex justify-between"><span className="text-[#5F5F5F]">Total perbedaan</span><b className={totalSelisih ? 'text-[#E5483B]' : 'text-[#2EAE74]'}>{selisihTeks(totalSelisih, rp)}</b></span><span className="flex justify-between"><span className="text-[#5F5F5F]">Diskon</span><b>-{rp(r.diskon)}</b></span>
                    {r.pajak_sc > 0 && <span className="flex justify-between"><span className="text-[#5F5F5F]">Pajak &amp; SC</span><b>{rp(r.pajak_sc)}</b></span>}
                    {r.kode_unik > 0 && <span className="flex justify-between"><span className="text-[#5F5F5F]">Kode unik</span><b>{rp(r.kode_unik)}</b></span>}
                </div>
                {susulan.n > 0 && <div className="mt-3 rounded-xl bg-[#FFF4D6] px-4 py-2 text-[12px] text-[#B7791F]">Ada {num(susulan.n)} pembayaran senilai {rp(susulan.total)} yang masuk setelah settlement ini disimpan, jadi tidak ikut terkunci.</div>}
            </section>

            {/* Struk thermal 80mm: tersembunyi di layar, satu-satunya yang tampil saat dicetak. Catatan selisih tidak ikut tercetak. */}
            <div id="struk" className="hidden font-mono text-[11px] leading-snug text-black">
                <div className="text-center">
                    <img src="/images/kimaya-logo.png" alt="Kimaya Experience" className="mx-auto mb-1 h-16 w-auto" />
                    <div>{s.branch}</div><b className="text-[13px]">Settlement</b>
                    <div>Tanggal transaksi {tglTrx}</div><div>Dicetak {dicetak}</div>
                </div>
                <Garis />
                <Baris l="Sub total" v={rp(r.subtotal)} />
                <Baris l="Diskon" v={`-${rp(r.diskon)}`} />
                {r.pajak_sc > 0 && <Baris l="Pajak & SC" v={rp(r.pajak_sc)} />}
                {r.kode_unik > 0 && <Baris l="Kode unik" v={rp(r.kode_unik)} />}
                <Baris l={`Total penjualan (${num(r.faktur)} trx)`} v={rp(r.total)} tebal />
                <Garis />
                {uang.map((l) => <Baris key={l.id} l={namaMetode(l)} v={rp(l.system_total)} />)}
                {info.map((l) => <Baris key={l.id} l={namaMetode(l)} v={`-${rp(l.system_total)}`} />)}
                <Garis />
                <Baris l="Total diharapkan" v={rp(harap)} />
                <Baris l="Total aktual" v={rp(aktual)} />
                <Baris l="Total perbedaan" v={selisihTeks(totalSelisih, rp)} tebal />
                <Garis />
                <Baris l={penyimpan} v={s.by_name} />
                <Baris l="Disimpan" v={tgl(s.settled_at)} />
                <div className="mt-10 flex justify-between gap-6 text-center">
                    <div className="flex-1 border-t border-black pt-1">{penyimpan}</div>
                    <div className="flex-1 border-t border-black pt-1">Supervisor</div>
                </div>
            </div>
        </AppLayout>
    );
}
