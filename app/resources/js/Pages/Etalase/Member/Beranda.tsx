import { Head, Link, router } from '@inertiajs/react';
import { useState } from 'react';
import Qr from '@/Components/Qr';
import { num, rp, tglLokal, tglSaja } from '@/lib/format';
import EtalaseLayout, { useBase } from '../Layout';

type Props = {
    c: { name: string; phone: string | null; memberId: string | null; since: string | null };
    poin: { aktif: boolean; saldo: number; step: number; nilai: number; bisaDitukar: number; kurang: number; perAmount: number; minTransaksi: number };
    riwayatPoin: { type: string; points: number; note: string | null; created_at: string }[];
    voucher: { code: string; name: string; expires_on: string; state: 'aktif' | 'dipakai' | 'kedaluwarsa' }[];
    ultah: { berlaku: boolean; sampai: string | null; treatment: { cabang: string; nama: string }[]; diklaim: boolean; adaTanggalLahir: boolean } | null;
    pesanan: { order_no: string; status: string; payable_total: number; token: string; created_at: string }[];
    waCs: string | null;
};

const TIPE: Record<string, string> = { earn: 'Poin dari transaksi', redeem: 'Penukaran poin', void: 'Pembatalan transaksi', adjust: 'Penyesuaian oleh CS', migration: 'Poin awal' };
const STATUS: Record<string, string> = { unpaid: 'Menunggu pembayaran', paid: 'Dibayar, diproses', completed: 'Selesai', expired: 'Kedaluwarsa', review: 'Sedang dicek CS', cancelled: 'Dibatalkan', refunded: 'Di-refund' };
const TABS = [['ringkasan', 'Ringkasan'], ['poin', 'Riwayat poin'], ['voucher', 'Voucher'], ['pesanan', 'Pesanan']] as const;

// Beranda member: semua datanya dibaca dari customer yang sama dengan POS, jadi poin dan voucher dari kasir langsung muncul di sini.
export default function Beranda({ c, poin, riwayatPoin, voucher, ultah, pesanan, waCs }: Props) {
    const base = useBase();
    const [tab, setTab] = useState<(typeof TABS)[number][0]>('ringkasan');
    const [salin, setSalin] = useState('');
    const aktif = voucher.filter((v) => v.state === 'aktif').length;
    const salinKode = (k: string) => { navigator.clipboard?.writeText(k); setSalin(k); setTimeout(() => setSalin(''), 1500); };
    const kartu = 'rounded-3xl border border-[#E9E9E9] bg-white p-5';

    return (
        <EtalaseLayout>
            <Head title="Member" />
            <div className="mx-auto max-w-[640px] space-y-4">
                <div className="flex items-end justify-between gap-3">
                    <div><div className="text-[12px] text-[#8C8C8C]">Selamat datang</div><h1 className="font-display text-[28px] font-medium">{c.name}</h1></div>
                    <button onClick={() => router.post(`${base}/member/keluar`)} className="text-[14px] font-semibold text-[#6B6B6B]">Keluar</button>
                </div>

                <nav className="flex gap-1 overflow-x-auto rounded-full bg-[#F6F6F6] p-1 text-[14px]">
                    {TABS.map(([k, label]) => (
                        <button key={k} onClick={() => setTab(k)} className={`flex-1 whitespace-nowrap rounded-full px-4 py-2 font-medium ${tab === k ? 'bg-white shadow-sm' : 'text-[#6B6B6B]'}`}>
                            {label}{k === 'voucher' && aktif > 0 ? ` (${aktif})` : ''}
                        </button>
                    ))}
                </nav>

                {tab === 'ringkasan' && (
                    <>
                        {c.memberId ? (
                            <section className="flex items-center justify-between gap-4 rounded-3xl bg-pri p-5 text-white">
                                <div className="min-w-0">
                                    <div className="text-[12px] opacity-70">Magic Card</div>
                                    <div className="mt-1 break-all text-[22px] font-bold tracking-wide">{c.memberId}</div>
                                    <div className="mt-1 truncate text-[14px] opacity-90">{c.name}</div>
                                    {c.since && <div className="text-[12px] opacity-70">Member sejak {tglSaja(c.since)}</div>}
                                    <div className="mt-3 text-[12px] opacity-70">Tunjukkan QR ini ke kasir.</div>
                                </div>
                                <div className="shrink-0 rounded-2xl bg-white p-2"><Qr value={c.memberId} size={104} /></div>
                            </section>
                        ) : (
                            <section className={`${kartu} text-center`}>
                                <div className="text-[17px] font-semibold">Anda belum menjadi member</div>
                                <p className="mt-1 text-[13px] text-[#6B6B6B]">Dengan Magic Card Anda mendapat poin di setiap treatment, diskon member, dan treatment gratis di bulan ulang tahun.</p>
                                <Link href={base || '/'} className="mt-3 inline-grid h-11 place-items-center rounded-full bg-pri px-6 text-[14px] font-semibold text-white">Lihat produk</Link>
                            </section>
                        )}

                        {c.memberId && (
                            <section className={kartu}>
                                <div className="text-[13px] text-[#8C8C8C]">Poin Anda</div>
                                <div className="text-[36px] font-bold leading-tight">{num(poin.saldo)}</div>
                                {poin.aktif ? (
                                    <>
                                        <div className="mt-2 h-2 overflow-hidden rounded-full bg-[#EEE]"><div className="h-full rounded-full bg-pri" style={{ width: `${((poin.step - poin.kurang) / poin.step) * 100}%` }} /></div>
                                        <div className="mt-2 text-[13px] text-[#5F5F5F]">
                                            {poin.bisaDitukar > 0 ? <>Bisa ditukar sekarang jadi potongan <b>{rp(poin.bisaDitukar)}</b>. </> : null}
                                            {poin.kurang} poin lagi untuk tambahan potongan {rp(poin.nilai)}.
                                        </div>
                                        <p className="mt-3 text-[12px] text-[#8C8C8C]">Dapatkan 1 poin tiap {rp(poin.perAmount)} nilai layanan (transaksi minimal {rp(poin.minTransaksi)}). {poin.step} poin = potongan {rp(poin.nilai)}, tukar langsung di kasir.</p>
                                    </>
                                ) : <p className="mt-2 text-[12px] text-[#8C8C8C]">Program poin sedang tidak aktif.</p>}
                            </section>
                        )}

                        {ultah && (
                            <section className={kartu}>
                                <div className="text-[16px] font-semibold">Benefit ulang tahun</div>
                                <div className="mt-1 text-[13px] text-[#5F5F5F]">
                                    {!ultah.adaTanggalLahir ? 'Tanggal lahir Anda belum tercatat. Hubungi CS untuk melengkapinya.'
                                        : ultah.diklaim ? 'Benefit ulang tahun tahun ini sudah Anda pakai. Sampai jumpa di ulang tahun berikutnya.'
                                            : ultah.berlaku && ultah.sampai ? <>Treatment gratis ulang tahun bisa Anda pakai sampai <b>{tglLokal(ultah.sampai, true)}</b>. Sebutkan ke kasir saat datang.</>
                                                : 'Benefit aktif di bulan ulang tahun Anda.'}
                                </div>
                                {ultah.treatment.length > 0 && (
                                    <ul className="mt-2 space-y-0.5 text-[13px] text-[#5F5F5F]">
                                        {ultah.treatment.map((t) => <li key={t.cabang}>{t.cabang}: {t.nama}</li>)}
                                    </ul>
                                )}
                            </section>
                        )}
                    </>
                )}

                {tab === 'poin' && (
                    <section className={kartu}>
                        {riwayatPoin.length === 0 ? <p className="text-center text-[14px] text-[#8C8C8C]">Belum ada riwayat poin.</p> : (
                            <>
                                <ul className="divide-y divide-[#EEE]">
                                    {riwayatPoin.map((r, i) => (
                                        <li key={i} className="flex items-center justify-between gap-3 py-3 text-[14px]">
                                            <div className="min-w-0"><div className="font-medium">{TIPE[r.type] ?? r.type}</div><div className="truncate text-[12px] text-[#8C8C8C]">{tglSaja(r.created_at)}{r.note ? ` · ${r.note}` : ''}</div></div>
                                            <b className={r.points < 0 ? 'text-[#B3261E]' : 'text-[#2EAE74]'}>{r.points > 0 ? '+' : ''}{num(r.points)}</b>
                                        </li>
                                    ))}
                                </ul>
                                {riwayatPoin.length >= 50 && <p className="mt-2 text-center text-[12px] text-[#8C8C8C]">Menampilkan 50 riwayat terbaru.</p>}
                            </>
                        )}
                    </section>
                )}

                {tab === 'voucher' && (
                    <section className="space-y-2">
                        {voucher.length === 0 && <div className={`${kartu} text-center text-[14px] text-[#8C8C8C]`}>Belum ada voucher.</div>}
                        {voucher.map((v) => (
                            <div key={v.code} className={`${kartu} ${v.state !== 'aktif' ? 'opacity-60' : ''}`}>
                                <div className="flex items-start justify-between gap-3">
                                    <div className="text-[14px] font-semibold">{v.name}</div>
                                    <span className={`shrink-0 rounded-md px-2 py-0.5 text-[11px] font-semibold ${v.state === 'aktif' ? 'bg-[#E4F6EC] text-[#1F8A57]' : 'bg-[#ECECEC] text-[#6B6B6B]'}`}>{v.state === 'aktif' ? 'Aktif' : v.state === 'dipakai' ? 'Sudah dipakai' : 'Kedaluwarsa'}</span>
                                </div>
                                <button onClick={() => salinKode(v.code)} className="mt-1 font-mono text-[20px] font-bold tracking-wider">{v.code}</button>
                                <div className="text-[12px] text-[#8C8C8C]">Berlaku sampai {tglLokal(v.expires_on, true)}{v.state === 'aktif' ? ` · ${salin === v.code ? 'Tersalin' : 'ketuk untuk menyalin'}` : ''}</div>
                            </div>
                        ))}
                        {aktif > 0 && <p className="text-center text-[12px] text-[#8C8C8C]">Tunjukkan kode ke kasir. Satu kode untuk satu kali pakai.</p>}
                    </section>
                )}

                {tab === 'pesanan' && (
                    <section className="space-y-2">
                        {pesanan.length === 0 && <div className={`${kartu} text-center text-[14px] text-[#8C8C8C]`}>Belum ada pesanan online.</div>}
                        {pesanan.map((p) => (
                            <div key={p.order_no} className={kartu}>
                                <div className="flex items-start justify-between gap-3">
                                    <div><div className="text-[14px] font-semibold">{p.order_no}</div><div className="text-[12px] text-[#8C8C8C]">{tglSaja(p.created_at)} · {STATUS[p.status] ?? p.status}</div></div>
                                    <b className="whitespace-nowrap text-[14px]">{rp(p.payable_total)}</b>
                                </div>
                                <div className="mt-2 flex gap-4 text-[13px] font-semibold">
                                    <Link href={`${base}/pesanan/${p.token}`} className="text-pri">Lihat pesanan</Link>
                                    {p.status === 'completed' && <a href={`${base}/pesanan/${p.token}/faktur`} className="text-pri">Unduh faktur</a>}
                                </div>
                            </div>
                        ))}
                        {pesanan.length >= 20 && <p className="text-center text-[12px] text-[#8C8C8C]">Menampilkan 20 pesanan terbaru.</p>}
                    </section>
                )}

                {waCs && <a href={`https://wa.me/${waCs}?text=${encodeURIComponent(`Halo Kimaya, saya ${c.name}.`)}`} target="_blank" rel="noreferrer" className="block text-center text-[12px] text-[#8C8C8C]">Ada yang tidak sesuai dengan data Anda? Hubungi CS lewat WhatsApp</a>}
            </div>
        </EtalaseLayout>
    );
}
