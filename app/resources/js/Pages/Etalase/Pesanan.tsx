import { Head, router } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import { num, rp, tglLokal } from '@/lib/format';
import EtalaseLayout, { useBase } from './Layout';

type Props = {
    o: { order_no: string; buyer_name: string; status: string; subtotal: number; discount_total: number; unique_code: number; payable_total: number; expires_at: string };
    items: { item_name: string; qty: number; price: number; discount: number }[];
    kode: { code: string; name: string; expires_on: string }[];
    memberId: string | null;
    toko: { bank: string; account_no: string; account_name: string; wa_cs: string };
    sekarang: string; token: string;
};

const wa = (hp: string, teks: string) => `https://wa.me/${hp.replace(/\D/g, '').replace(/^0/, '62')}?text=${encodeURIComponent(teks)}`;
const utc = (s: string) => new Date(s.replace(' ', 'T') + 'Z').getTime();

// Halaman bayar sekaligus halaman status. Diperbarui sendiri tiap 10 detik selama pesanan belum selesai.
export default function Pesanan({ o, items, kode, memberId, toko, sekarang, token }: Props) {
    const base = useBase();
    const selisihJam = utc(sekarang) - Date.now();   // jam server vs jam HP pembeli
    const [sisa, setSisa] = useState(() => utc(o.expires_at) - (Date.now() + selisihJam));
    const [salin, setSalin] = useState('');
    const [tanya, setTanya] = useState(false);
    // 3 digit terakhir total diberi highlight, seperti contoh: Rp7.496.[999]
    const teksTotal = num(o.payable_total);
    const titik = teksTotal.lastIndexOf('.');
    const angkaAwal = titik < 0 ? '' : teksTotal.slice(0, titik + 1);
    const angkaAkhir = titik < 0 ? teksTotal : teksTotal.slice(titik + 1);
    const menunggu = ['unpaid', 'paid', 'review'].includes(o.status);

    useEffect(() => {
        const t = setInterval(() => setSisa(utc(o.expires_at) - (Date.now() + selisihJam)), 1000);
        return () => clearInterval(t);
    }, [o.expires_at, selisihJam]);
    useEffect(() => {
        if (!menunggu) return;
        const t = setInterval(() => router.reload({ only: ['o', 'kode', 'memberId'] }), 10000);
        return () => clearInterval(t);
    }, [menunggu]);

    const jam = Math.max(0, Math.floor(sisa / 3600000));
    const menit = Math.max(0, Math.floor((sisa % 3600000) / 60000));
    const detik = Math.max(0, Math.floor((sisa % 60000) / 1000));
    const salinTeks = (k: string, v: string) => { navigator.clipboard?.writeText(v); setSalin(k); setTimeout(() => setSalin(''), 1500); };
    const bantuan = toko.wa_cs ? wa(toko.wa_cs, `Halo Kimaya, saya ${o.buyer_name}. Pesanan ${o.order_no}.`) : null;

    return (
        <EtalaseLayout>
            <Head title={`Pesanan ${o.order_no}`} />
            <div className="mx-auto max-w-[560px] space-y-4">
                <div className="text-center"><div className="text-[12px] text-[#8C8C8C]">Pesanan {o.order_no}</div><h1 className="font-display text-[28px] font-medium">Halo {o.buyer_name}</h1></div>

                {o.status === 'unpaid' && (
                    <>
                        <section className="rounded-3xl border border-[#E9E9E9] bg-white p-5">
                            <h2 className="text-[16px] font-semibold">Detail Pembayaran</h2>
                            <div className="mt-3 divide-y divide-[#EEE] text-[14px]">
                                <div className="flex items-start justify-between gap-3 py-3">
                                    <span>Status</span>
                                    <div className="text-right">
                                        <span className="inline-block rounded-md bg-[#FFF4D6] px-2.5 py-1 text-[12px] font-semibold text-[#B7791F]">Menunggu Pembayaran</span>
                                        <div className="mt-1 text-[14px] font-bold text-[#E5483B]">{sisa > 0 ? `${jam}:${String(menit).padStart(2, '0')}:${String(detik).padStart(2, '0')}` : 'Batas bayar terlewat'}</div>
                                    </div>
                                </div>
                                <div className="flex justify-between py-3"><span>No. Pesanan</span><span className="text-[#8C8C8C]">{o.order_no}</span></div>
                                <div className="flex justify-between py-3"><span>Total Pembayaran</span><span className="text-[#8C8C8C]">{rp(o.payable_total)}</span></div>
                            </div>
                        </section>

                        <section className="rounded-3xl border border-[#E9E9E9] bg-white p-5">
                            <h2 className="text-[16px] font-semibold">Rekening Bank Transfer</h2>
                            <div className="mt-3 flex items-center gap-3">
                                <div className="grid h-10 w-20 shrink-0 place-items-center rounded-lg border border-[#E4E4E4] px-2 text-[13px] font-bold">
                                    {/* logo bank bila ada di public/images/bank/<nama>.svg (baru BCA); selain itu tampil teks nama bank */}
                                    {/^bca$/i.test(toko.bank.trim()) ? <img src="/images/bank/bca.svg" alt="BCA" className="max-h-6 w-full object-contain" /> : toko.bank || '-'}
                                </div>
                                <div className="min-w-0 flex-1">
                                    <div className="text-[17px] font-semibold tracking-wide">{toko.account_no || '-'}</div>
                                    <div className="truncate text-[12px] text-[#8C8C8C]">a/n {toko.account_name || '-'}</div>
                                </div>
                                <button onClick={() => salinTeks('rek', toko.account_no)} className="text-[14px] font-semibold text-pri">{salin === 'rek' ? 'Tersalin' : 'Salin'}</button>
                            </div>
                        </section>

                        <section className="rounded-3xl border border-[#E9E9E9] bg-white p-5">
                            <h2 className="text-[16px] font-semibold">Jumlah Pembayaran</h2>
                            <div className="mt-2 flex items-end justify-between gap-3">
                                <div>
                                    <div className="text-[13px] text-[#8C8C8C]">Total yang perlu dibayarkan</div>
                                    <div className="mt-1 text-[20px] font-bold">Rp{angkaAwal}<mark className="rounded bg-[#F5C84C] px-0.5 text-inherit">{angkaAkhir}</mark></div>
                                </div>
                                <button onClick={() => salinTeks('total', String(o.payable_total))} className="text-[14px] font-semibold text-pri">{salin === 'total' ? 'Tersalin' : 'Salin'}</button>
                            </div>
                            <div className="mt-4 rounded-xl border-l-4 border-[#E0A526] bg-[#FDF6E7] px-4 py-3">
                                <div className="text-[14px] font-semibold">Transfer tepat hingga 3 digit terakhir</div>
                                <div className="text-[13px] text-[#5F5F5F]">Perbedaan nominal menghambat proses verifikasi. Pembayaran dikenali otomatis dalam beberapa menit.</div>
                            </div>
                            <p className="mt-3 text-center text-[12px] text-[#8C8C8C]">Halaman ini berubah sendiri begitu pembayaran masuk. Simpan alamat halaman ini untuk melihat kode voucher.</p>
                            {bantuan && <a href={wa(toko.wa_cs, `Halo Kimaya, saya ${o.buyer_name}. Saya sudah transfer ${rp(o.payable_total)} untuk pesanan ${o.order_no}.`)} target="_blank" rel="noreferrer" className="mt-3 grid h-12 place-items-center rounded-full bg-pri text-[15px] font-semibold text-white">Sudah transfer? Hubungi CS</a>}
                            {!tanya
                                ? <button onClick={() => setTanya(true)} className="mt-3 w-full text-center text-[14px] font-semibold text-[#B3261E]">Batalkan Pesanan</button>
                                : (
                                    <div className="mt-3 rounded-xl bg-[#FDE8E6] p-3 text-center text-[13px]">
                                        <div>Batalkan pesanan ini? Jangan transfer setelah dibatalkan.</div>
                                        <div className="mt-2 flex justify-center gap-3">
                                            <button onClick={() => setTanya(false)} className="rounded-full border border-[#DADADA] bg-white px-4 py-1.5 font-semibold">Tidak</button>
                                            <button onClick={() => router.post(`${base}/pesanan/${token}/batal`)} className="rounded-full bg-[#B3261E] px-4 py-1.5 font-semibold text-white">Ya, batalkan</button>
                                        </div>
                                    </div>
                                )}
                        </section>
                    </>
                )}

                {o.status === 'paid' && <Info judul="Pembayaran diterima" teks="Magic Card Anda sedang diaktifkan oleh staf kami. Member ID akan dikirim lewat WhatsApp dan tampil di halaman ini." />}
                {o.status === 'review' && <Info nada="gold" judul="Pembayaran sedang kami cek" teks="Uang Anda sudah masuk, tapi ada kendala memproses pesanan (mis. stok habis). CS akan menghubungi Anda, atau uang dikembalikan penuh." />}
                {o.status === 'expired' && <Info nada="grey" judul="Pesanan kedaluwarsa" teks="Batas bayar terlewat. Bila Anda sudah transfer, hubungi CS dengan bukti transfer. Bila belum, silakan buat pesanan baru." />}
                {(o.status === 'cancelled' || o.status === 'refunded') && <Info nada="grey" judul={o.status === 'refunded' ? 'Pesanan di-refund' : 'Pesanan dibatalkan'} teks="Hubungi CS bila ada pertanyaan." />}

                {o.status === 'completed' && (
                    <section className="rounded-3xl border border-[#E9E9E9] bg-white p-5">
                        <div className="text-center"><div className="text-[18px] font-semibold text-[#2EAE74]">Pembayaran berhasil</div></div>
                        {memberId && <div className="mt-3 rounded-2xl bg-pri-tint p-4 text-center"><div className="text-[12px] text-[#5F5F5F]">Member ID Magic Card Anda</div><div className="text-[22px] font-bold text-pri">{memberId}</div></div>}
                        {kode.length > 0 && <div className="mt-3 text-[13px] text-[#5F5F5F]">Tunjukkan kode ini ke kasir di cabang Kimaya. Satu kode untuk satu kali pakai.</div>}
                        <div className="mt-2 space-y-2">
                            {kode.map((c) => (
                                <div key={c.code} className="rounded-2xl border border-[#E4E4E4] p-4">
                                    <div className="text-[13px] font-semibold">{c.name}</div>
                                    <button onClick={() => salinTeks(c.code, c.code)} className="mt-1 font-mono text-[22px] font-bold tracking-wider">{c.code}</button>
                                    <div className="text-[12px] text-[#8C8C8C]">Berlaku sampai {tglLokal(c.expires_on, true)} &middot; {salin === c.code ? 'Tersalin' : 'ketuk untuk menyalin'}</div>
                                </div>
                            ))}
                        </div>
                        <a href={`${base}/pesanan/${token}/faktur`} className="mt-4 grid h-12 place-items-center rounded-full bg-pri text-[15px] font-semibold text-white">Unduh faktur dan data voucher (PDF)</a>
                        {bantuan && <a href={bantuan} target="_blank" rel="noreferrer" className="mt-3 block text-center text-[12px] text-[#8C8C8C]">Kode hilang atau ada kendala? Hubungi CS lewat WhatsApp</a>}
                    </section>
                )}

                <section className="rounded-3xl border border-[#E9E9E9] bg-white p-5 text-[13px]">
                    <b className="text-[14px]">Rincian pesanan</b>
                    <div className="mt-2 space-y-1">
                        {items.map((i, k) => <div key={k} className="flex justify-between gap-3"><span>{i.qty}x {i.item_name}</span><span className="whitespace-nowrap">{rp(i.price * i.qty)}</span></div>)}
                        {o.discount_total > 0 && <div className="flex justify-between"><span>Diskon kupon</span><span>-{rp(o.discount_total)}</span></div>}
                        <div className="flex justify-between"><span>Kode unik</span><span>{rp(o.unique_code)}</span></div>
                        <div className="flex justify-between border-t border-[#EEE] pt-2 text-[14px]"><b>Total</b><b>{rp(o.payable_total)}</b></div>
                    </div>
                </section>
            </div>
        </EtalaseLayout>
    );
}

function Info({ judul, teks, nada = 'blue' }: { judul: string; teks: string; nada?: 'blue' | 'gold' | 'grey' }) {
    const warna = { blue: 'bg-pri-tint', gold: 'bg-[#FFF4D6]', grey: 'bg-[#ECECEC]' }[nada];

    return <section className={`rounded-3xl p-5 text-center ${warna}`}><div className="text-[17px] font-semibold">{judul}</div><p className="mt-1 text-[13px] text-[#5F5F5F]">{teks}</p></section>;
}
