import { Head } from '@inertiajs/react';
import { ArrowDown, ArrowUp, Star } from '@phosphor-icons/react';
import { num, rp, tglSaja } from '@/lib/format';
import { useBase } from '../Layout';
import { TIPE } from './Beranda';
import Rangka, { type Dasar } from './Rangka';
import { IkonTile, JudulHalaman, Kartu, Kosong, Paginasi, Pil, type Halaman } from './ui';

type Props = Dasar & {
    poin: { aktif: boolean; saldo: number; step: number; nilai: number; bisaDitukar: number; kurang: number; perAmount: number; minTransaksi: number };
    filter: 'semua' | 'dapat' | 'tukar';
    riwayat: { type: string; points: number; note: string | null; created_at: string; invoice_no: string | null }[];
    halaman: Halaman;
};

const FILTER = [['semua', 'Semua'], ['dapat', 'Dapat poin'], ['tukar', 'Ditukar']] as const;

// Riwayat poin: filter dan halaman diproses server, jadi tiap pil adalah tautan.
export default function Poin(props: Props) {
    const { poin, filter, riwayat, halaman } = props;
    const base = useBase();
    const persen = poin.aktif && poin.step ? Math.round(((poin.step - poin.kurang) / poin.step) * 100) : 0;

    return (
        <Rangka aktif="poin" dasar={props}>
            <Head title="Riwayat poin" />
            <JudulHalaman judul="Riwayat poin" />

            <section className="relative overflow-hidden rounded-3xl bg-pri-dk p-6 text-white">
                <span className="absolute -right-12 -top-16 size-[200px] rounded-full bg-pri/50" />
                <span className="absolute -bottom-16 right-20 size-[140px] rounded-full bg-krem/10" />
                <div className="relative">
                    <div className="flex items-center gap-2 text-[13px] text-white/70"><Star size={18} weight="fill" className="text-krem" />Saldo poin</div>
                    <div className="mt-1 text-[40px] font-bold leading-none">{num(poin.saldo)}</div>
                    {poin.aktif && (
                        <>
                            <div className="mt-4 h-2 max-w-[480px] overflow-hidden rounded-full bg-white/15"><div className="h-full rounded-full bg-krem" style={{ width: `${persen}%` }} /></div>
                            <p className="mt-3 max-w-[520px] text-[13px] leading-relaxed text-white/80">
                                {poin.kurang} poin lagi untuk tambahan potongan {rp(poin.nilai)}. Dapatkan 1 poin tiap {rp(poin.perAmount)} nilai layanan (transaksi minimal {rp(poin.minTransaksi)}). {poin.step} poin = potongan {rp(poin.nilai)}, tukar langsung di kasir.
                            </p>
                        </>
                    )}
                </div>
            </section>

            <div className="-mx-5 mt-5 flex gap-2 overflow-x-auto px-5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden lg:mx-0 lg:px-0">
                {FILTER.map(([k, label]) => <Pil key={k} aktif={filter === k} href={k === 'semua' ? `${base}/member/poin` : `${base}/member/poin?f=${k}`}>{label}</Pil>)}
            </div>

            {riwayat.length === 0 ? <div className="mt-4"><Kosong>Belum ada riwayat poin.</Kosong></div> : (
                <Kartu className="mt-4 px-5 pt-1 lg:px-6">
                    <ul className="divide-y divide-garis">
                        {riwayat.map((r, i) => {
                            const naik = r.points > 0;
                            return (
                                <li key={i} className="flex items-center gap-3.5 py-4">
                                    <IkonTile ukuran={40} className={naik ? 'bg-ok-tint text-ok' : 'bg-bad-tint text-bad'}>{naik ? <ArrowUp size={20} /> : <ArrowDown size={20} />}</IkonTile>
                                    <div className="min-w-0 flex-1">
                                        <div className="text-[14px] font-semibold">{TIPE[r.type] ?? r.type}</div>
                                        <div className="truncate text-[12px] text-mute">{tglSaja(r.created_at)}{r.invoice_no ? ` · ${r.invoice_no}` : ''}{r.note ? ` · ${r.note}` : ''}</div>
                                    </div>
                                    <b className={`text-[15px] ${naik ? 'text-ok' : 'text-bad'}`}>{naik ? '+' : ''}{num(r.points)}</b>
                                </li>
                            );
                        })}
                    </ul>
                    <Paginasi h={halaman} satuan="riwayat" />
                </Kartu>
            )}
        </Rangka>
    );
}
