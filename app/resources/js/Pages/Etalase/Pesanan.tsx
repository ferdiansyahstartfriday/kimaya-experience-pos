import { Head, router } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import { num, rp, tglLokal } from '@/lib/format';
import EtalaseLayout from './Layout';

type Props = {
    o: { order_no: string; buyer_name: string; status: string; subtotal: number; discount_total: number; unique_code: number; payable_total: number; expires_at: string };
    items: { item_name: string; qty: number; price: number; discount: number }[];
    kode: { code: string; name: string; expires_on: string }[];
    memberId: string | null;
    toko: { bank: string; account_no: string; account_name: string; wa_cs: string };
    sekarang: string;
};

const wa = (hp: string, teks: string) => `https://wa.me/${hp.replace(/\D/g, '').replace(/^0/, '62')}?text=${encodeURIComponent(teks)}`;
const utc = (s: string) => new Date(s.replace(' ', 'T') + 'Z').getTime();

// Halaman bayar sekaligus halaman status. Diperbarui sendiri tiap 10 detik selama pesanan belum selesai.
export default function Pesanan({ o, items, kode, memberId, toko, sekarang }: Props) {
    const selisihJam = utc(sekarang) - Date.now();   // jam server vs jam HP pembeli
    const [sisa, setSisa] = useState(() => utc(o.expires_at) - (Date.now() + selisihJam));
    const [salin, setSalin] = useState('');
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
                <div className="text-center"><div className="text-[12px] text-[#8C8C8C]">Pesanan {o.order_no}</div><h1 className="text-[22px] font-semibold">Halo {o.buyer_name}</h1></div>

                {o.status === 'unpaid' && (
                    <section className="rounded-3xl bg-white p-5">
                        <div className="text-center">
                            <div className="text-[13px] text-[#5F5F5F]">Transfer tepat sejumlah</div>
                            <button onClick={() => salinTeks('total', String(o.payable_total))} className="mt-1 text-[32px] font-bold text-pri">{rp(o.payable_total)}</button>
                            <div className="text-[12px] text-[#8C8C8C]">{salin === 'total' ? 'Tersalin' : 'Ketuk angka untuk menyalin'}</div>
                            <div className="mx-auto mt-2 max-w-[340px] rounded-xl bg-[#FFF4D6] px-3 py-2 text-[12px] text-[#B7791F]">Nominal harus <b>persis sama</b>, termasuk kode unik {num(o.unique_code)}. Pembayaran dikenali otomatis.</div>
                        </div>
                        <div className="mt-4 space-y-1 rounded-2xl bg-[#F7F7F7] p-4 text-[14px]">
                            <div className="flex justify-between"><span className="text-[#5F5F5F]">Bank</span><b>{toko.bank || '-'}</b></div>
                            <div className="flex justify-between"><span className="text-[#5F5F5F]">No. rekening</span><button onClick={() => salinTeks('rek', toko.account_no)} className="font-bold">{toko.account_no || '-'} <span className="text-[11px] font-normal text-pri">{salin === 'rek' ? 'Tersalin' : 'Salin'}</span></button></div>
                            <div className="flex justify-between"><span className="text-[#5F5F5F]">Atas nama</span><b>{toko.account_name || '-'}</b></div>
                        </div>
                        <div className="mt-4 text-center text-[13px]">{sisa > 0 ? <>Bayar dalam <b className="text-[#E5483B]">{jam}:{String(menit).padStart(2, '0')}:{String(detik).padStart(2, '0')}</b></> : <b className="text-[#E5483B]">Batas bayar terlewat. Bila sudah transfer, hubungi CS.</b>}</div>
                        <p className="mt-1 text-center text-[12px] text-[#8C8C8C]">Halaman ini berubah sendiri begitu pembayaran masuk. Simpan alamat halaman ini untuk melihat kode voucher.</p>
                        {bantuan && <a href={wa(toko.wa_cs, `Halo Kimaya, saya ${o.buyer_name}. Saya sudah transfer ${rp(o.payable_total)} untuk pesanan ${o.order_no}.`)} target="_blank" rel="noreferrer" className="mt-3 block rounded-full border border-pri py-3 text-center text-[14px] font-semibold text-pri">Saya sudah transfer, kabari CS</a>}
                    </section>
                )}

                {o.status === 'paid' && <Info judul="Pembayaran diterima" teks="Magic Card Anda sedang diaktifkan oleh staf kami. Member ID akan dikirim lewat WhatsApp dan tampil di halaman ini." />}
                {o.status === 'review' && <Info nada="gold" judul="Pembayaran sedang kami cek" teks="Uang Anda sudah masuk, tapi ada kendala memproses pesanan (mis. stok habis). CS akan menghubungi Anda, atau uang dikembalikan penuh." />}
                {o.status === 'expired' && <Info nada="grey" judul="Pesanan kedaluwarsa" teks="Batas bayar terlewat. Bila Anda sudah transfer, hubungi CS dengan bukti transfer. Bila belum, silakan buat pesanan baru." />}
                {(o.status === 'cancelled' || o.status === 'refunded') && <Info nada="grey" judul={o.status === 'refunded' ? 'Pesanan di-refund' : 'Pesanan dibatalkan'} teks="Hubungi CS bila ada pertanyaan." />}

                {o.status === 'completed' && (
                    <section className="rounded-3xl bg-white p-5">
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
                        {bantuan && <a href={bantuan} target="_blank" rel="noreferrer" className="mt-3 block text-center text-[12px] text-[#8C8C8C]">Kode hilang atau ada kendala? Hubungi CS lewat WhatsApp</a>}
                    </section>
                )}

                <section className="rounded-3xl bg-white p-5 text-[13px]">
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
