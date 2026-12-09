import { useEffect, useState } from 'react';
import { Btn, Field, Icon, InputRp, Modal, inputCls, zebra } from '@/Components/ui';
import { rp, tglHari } from '@/lib/format';
import { pesanPertama, postJson } from './shared';

type Baris = { id: number; type: 'in' | 'out'; amount: number; description: string; jam: string; oleh: string | null };
type Data = { tgl: string; terkunci: boolean; masuk: number; keluar: number; rows: Baris[] };

// Kas masuk/keluar laci di luar penjualan (mis. tambah uang kembalian, beli galon). Ikut total Tunai di Settlement hari ini.
export default function Kas({ onClose }: { onClose: () => void }) {
    const [data, setData] = useState<Data | null>(null);
    const [type, setType] = useState<'in' | 'out'>('out');
    const [amount, setAmount] = useState('');
    const [ket, setKet] = useState('');
    const [galat, setGalat] = useState('');
    const [proses, setProses] = useState(false);

    const muat = () => fetch('/kasir/kas', { headers: { Accept: 'application/json' } }).then((r) => r.json()).then(setData);
    useEffect(() => { muat(); }, []);

    const kirim = async (url: string, body: unknown) => {
        setProses(true);
        setGalat('');
        const r = await postJson(url, body);
        setProses(false);
        if (!r.ok) {
            const j = await r.json();
            setGalat(pesanPertama(j.errors ?? { x: j.message }));
            return false;
        }
        await muat();
        return true;
    };
    const simpan = async (e: React.FormEvent) => {
        e.preventDefault();
        if (await kirim('/kasir/kas', { type, amount: Number(amount) || 0, description: ket })) { setAmount(''); setKet(''); }
    };

    return (
        <Modal title="Kas masuk / keluar" sub={data ? `${tglHari(data.tgl)} · ikut total Tunai di Settlement hari ini` : 'Memuat...'} onClose={onClose}>
            {data && (
                <>
                    <div className="grid grid-cols-2 gap-3">
                        <div className="rounded-2xl bg-[#E3F6EC] px-4 py-3"><div className="text-[12px] text-[#2EAE74]">Kas masuk</div><b className="text-[18px] text-[#2EAE74]">{rp(data.masuk)}</b></div>
                        <div className="rounded-2xl bg-[#FDE8E6] px-4 py-3"><div className="text-[12px] text-[#E5483B]">Kas keluar</div><b className="text-[18px] text-[#E5483B]">{rp(data.keluar)}</b></div>
                    </div>

                    {data.terkunci
                        ? <p className="mt-4 rounded-xl bg-[#F4F4F4] px-4 py-3 text-[13px] text-[#5F5F5F]">Hari ini sudah di-settle. Catatan kas terkunci.</p>
                        : (
                            <form onSubmit={simpan} className="mt-4 rounded-2xl border border-[#E4E4E4] p-4">
                                <div role="radiogroup" className="inline-flex rounded-full bg-[#F4F4F4] p-1">
                                    {([['out', 'Kas keluar'], ['in', 'Kas masuk']] as const).map(([k, l]) => (
                                        <button type="button" role="radio" aria-checked={type === k} key={k} onClick={() => setType(k)} className={`rounded-full px-5 py-1.5 text-[13px] ${type === k ? 'bg-white font-semibold text-pri shadow-sm' : 'text-[#5F5F5F]'}`}>{l}</button>
                                    ))}
                                </div>
                                <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-[180px_1fr]">
                                    <Field label="Nominal"><InputRp value={amount} onChange={setAmount} placeholder="0" /></Field>
                                    <Field label="Keterangan"><input className={inputCls} value={ket} onChange={(e) => setKet(e.target.value)} placeholder={type === 'out' ? 'Mis. beli galon, parkir' : 'Mis. tambah uang kembalian'} /></Field>
                                </div>
                                {galat && <p className="mt-2 text-[12px] text-[#E5483B]">{galat}</p>}
                                <Btn className="mt-3 w-full" disabled={proses || !Number(amount) || ket.trim().length < 3}>Simpan {type === 'out' ? 'kas keluar' : 'kas masuk'}</Btn>
                            </form>
                        )}

                    <div className="mt-4 max-h-[260px] overflow-y-auto">
                        {data.rows.length === 0 && <p className="py-6 text-center text-[13px] text-[#8C8C8C]">Belum ada catatan kas hari ini.</p>}
                        {data.rows.map((r, i) => (
                            <div key={r.id} className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] ${zebra(i)}`}>
                                <span className="w-11 shrink-0 text-[#8C8C8C]">{r.jam}</span>
                                <div className="min-w-0 flex-1"><div className="truncate font-semibold">{r.description}</div><div className="text-[11px] text-[#8C8C8C]">{r.type === 'in' ? 'Kas masuk' : 'Kas keluar'}{r.oleh ? ` · ${r.oleh}` : ''}</div></div>
                                <b className={r.type === 'in' ? 'text-[#2EAE74]' : 'text-[#E5483B]'}>{r.type === 'in' ? '+' : '-'}{rp(r.amount)}</b>
                                {!data.terkunci && <button type="button" aria-label="Hapus catatan" disabled={proses} onClick={() => kirim(`/kasir/kas/${r.id}/hapus`, {})} className="grid size-7 place-items-center rounded-full text-[#8C8C8C] hover:bg-[#EEE] hover:text-[#E5483B]"><Icon name="trash" className="size-4" /></button>}
                            </div>
                        ))}
                    </div>
                </>
            )}
        </Modal>
    );
}
