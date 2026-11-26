import { router } from '@inertiajs/react';
import { useState } from 'react';
import { Btn, Field, inputCls, Modal } from '@/Components/ui';
import { num, rp } from '@/lib/format';
import { digit, jamWib, uang, type Layanan, type Line, type Shift, type Varian } from './shared';

// Pilih durasi (02a) lalu pilihan produk wajib seperti aroma (02b). Layanan tanpa pilihan ganda tidak lewat sini.
export function PilihLayanan({ layanan, onClose, onTambah }: { layanan: Layanan; onClose: () => void; onTambah: (v: Varian, options: Line['options']) => void }) {
    const [v, setV] = useState<Varian | null>(layanan.variants.length === 1 ? layanan.variants[0] : null);
    const [pil, setPil] = useState<Record<number, number>>({});

    if (!v) {
        return (
            <Modal title={layanan.name} sub="Pilih durasi" onClose={onClose}>
                <div className="space-y-2">
                    {layanan.variants.map((x) => (
                        <button key={x.id} onClick={() => (layanan.grup.length ? setV(x) : onTambah(x, []))} className="flex h-14 w-full items-center justify-between rounded-2xl border border-[#E4E4E4] px-5 text-[15px] hover:border-pri hover:bg-pri-tint">
                            <b>{x.durasi} menit</b><b>{rp(x.price)}</b>
                        </button>
                    ))}
                </div>
            </Modal>
        );
    }

    const lengkap = layanan.grup.every((g) => pil[g.id]);
    const tambah = () => onTambah(v, layanan.grup.map((g) => ({ group_id: g.id, product_id: pil[g.id], label: g.produk.find((p) => p.id === pil[g.id])!.name })));

    return (
        <Modal title={layanan.name} sub={`${v.durasi} menit · ${rp(v.price)}`} onClose={onClose}>
            {layanan.grup.map((g) => (
                <div key={g.id} className="mt-2">
                    <div className="mb-2 text-[13px] font-semibold">Pilih {g.name}</div>
                    <div className="space-y-2">
                        {g.produk.map((p) => (
                            <button key={p.id} onClick={() => setPil({ ...pil, [g.id]: p.id })} className={`flex h-12 w-full items-center justify-between rounded-2xl border px-5 text-[14px] ${pil[g.id] === p.id ? 'border-pri bg-pri-tint font-semibold text-pri' : 'border-[#E4E4E4]'}`}>
                                {p.name}
                                <span className={`text-[12px] font-normal ${p.stok <= 0 ? 'text-[#E5483B]' : 'text-[#8C8C8C]'}`}>stok {num(p.stok)} {p.unit}</span>
                            </button>
                        ))}
                    </div>
                </div>
            ))}
            <div className="mt-5 grid grid-cols-2 gap-3">
                <Btn tone="line" onClick={() => (layanan.variants.length === 1 ? onClose() : setV(null))}>Kembali</Btn>
                <Btn disabled={!lengkap} onClick={tambah}>Tambah ke keranjang</Btn>
            </div>
        </Modal>
    );
}

// CS: cabang tetap. Admin: memilih cabang kerja untuk shift ini.
export function BukaShift({ cabang, branches }: { cabang: string; branches: { id: number; name: string }[] }) {
    const [modal, setModal] = useState('');
    const [cab, setCab] = useState('');
    const [err, setErr] = useState('');

    return (
        <Modal title="Buka shift" sub={`${branches.length ? 'Pilih cabang kerja' : cabang} · hitung uang tunai di laci sebelum mulai`} onClose={() => router.get('/')}>
            {branches.length > 0 && (
                <Field label="Cabang" className="mb-3">
                    <select value={cab} onChange={(e) => setCab(e.target.value)} className={inputCls}><option value="">Pilih cabang</option>{branches.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}</select>
                </Field>
            )}
            <Field label="Modal awal (uang tunai di laci)" error={err}>
                <input autoFocus inputMode="numeric" value={uang(modal)} onChange={(e) => setModal(digit(e.target.value))} placeholder="Rp 0" className={inputCls} />
            </Field>
            <Btn className="mt-4 w-full" disabled={modal === '' || (branches.length > 0 && !cab)} onClick={() => router.post('/kasir/shift', { opening_cash: Number(modal), branch_id: cab ? Number(cab) : undefined }, { onError: (e) => setErr(Object.values(e)[0]) })}>Buka shift</Btn>
        </Modal>
    );
}

// Tutup shift (02d): rekap kas, catat kas masuk/keluar, hitung selisih. Selisih wajib catatan (server juga memeriksa).
export function TutupShift({ shift, kasir, cabang, onClose }: { shift: Shift; kasir: string; cabang: string; onClose: () => void }) {
    const [fisik, setFisik] = useState('');
    const [catatan, setCatatan] = useState('');
    const [kas, setKas] = useState<{ type: 'in' | 'out'; amount: string; note: string } | null>(null);
    const [err, setErr] = useState<Record<string, string>>({});
    const selisih = fisik === '' ? 0 : Number(fisik) - shift.expected;
    const baris = (label: string, nilai: string, tebal = false) => <div className={`flex justify-between ${tebal ? 'text-[16px] font-semibold' : 'text-[14px]'}`}><span>{label}</span><span>{nilai}</span></div>;

    const simpanKas = () => kas && router.post('/kasir/shift/kas', { ...kas, amount: Number(kas.amount) }, { preserveScroll: true, onSuccess: () => setKas(null), onError: setErr });

    return (
        <Modal title="Tutup shift" sub={`${kasir} · dibuka ${jamWib(shift.opened_at)} · ${cabang}`} onClose={onClose}>
            {shift.unpaid.length > 0 && (
                <div className="mb-3 rounded-2xl bg-[#FFF4D6] px-4 py-3 text-[13px] text-[#B7791F]">
                    Masih ada {shift.unpaid.length} agenda belum dibayar: {shift.unpaid.map((u) => `${u.customer} ${rp(u.total)}`).join(', ')}.
                </div>
            )}
            <div className="space-y-2">
                {baris('Modal awal', rp(shift.opening))}
                {baris(`Penjualan tunai (${shift.cash_count} faktur)`, rp(shift.cash_sales))}
                {baris('Kas masuk', rp(shift.cash_in))}
                {baris('Kas keluar', `-${rp(shift.cash_out)}`)}
            </div>
            <div className="my-3 border-t border-[#EEE] pt-3">{baris('Uang seharusnya', rp(shift.expected), true)}</div>

            <div className="flex items-center justify-between text-[14px] font-semibold">
                Kas masuk &amp; keluar
                <button onClick={() => setKas(kas ? null : { type: 'out', amount: '', note: '' })} className="text-pri">+ Catat kas</button>
            </div>
            {kas && (
                <div className="mt-2 grid grid-cols-[130px_120px_1fr_auto] gap-2">
                    <select value={kas.type} onChange={(e) => setKas({ ...kas, type: e.target.value as 'in' | 'out' })} className={inputCls}><option value="out">Kas keluar</option><option value="in">Kas masuk</option></select>
                    <input inputMode="numeric" placeholder="Rp" value={uang(kas.amount)} onChange={(e) => setKas({ ...kas, amount: digit(e.target.value) })} className={inputCls} />
                    <input placeholder="Keterangan" value={kas.note} onChange={(e) => setKas({ ...kas, note: e.target.value })} className={inputCls} />
                    <Btn disabled={!kas.amount || !kas.note.trim()} onClick={simpanKas}>Simpan</Btn>
                </div>
            )}
            {(err.amount || err.note) && <div className="mt-1 text-[12px] text-[#E5483B]">{err.amount ?? err.note}</div>}
            <div className="mt-2 max-h-[140px] overflow-auto">
                {shift.movements.map((k, i) => (
                    <div key={i} className={`flex items-center gap-3 rounded-xl px-3 py-2 text-[13px] ${i % 2 ? 'bg-[#F8F8F8]' : ''}`}>
                        <span className="w-12 text-[#8C8C8C]">{jamWib(k.created_at)}</span>
                        <b className={`w-20 ${k.type === 'in' ? 'text-[#2EAE74]' : 'text-[#E5483B]'}`}>{k.type === 'in' ? 'Kas masuk' : 'Kas keluar'}</b>
                        <span className="flex-1">{k.note}</span>
                        <b className={k.type === 'in' ? 'text-[#2EAE74]' : 'text-[#E5483B]'}>{k.type === 'in' ? '+' : '-'}{rp(k.amount)}</b>
                    </div>
                ))}
                {!shift.movements.length && <div className="px-3 py-2 text-[13px] text-[#8C8C8C]">Belum ada kas masuk atau keluar.</div>}
            </div>

            <div className="mt-4 grid grid-cols-2 gap-4">
                <Field label="Uang fisik di laci" error={err.actual_cash}>
                    <input inputMode="numeric" value={uang(fisik)} onChange={(e) => setFisik(digit(e.target.value))} placeholder="Rp" className={inputCls} />
                </Field>
                <div>
                    <div className="text-[13px] font-medium">Selisih</div>
                    <div className={`mt-2 text-[22px] font-semibold ${fisik === '' || selisih === 0 ? 'text-[#2EAE74]' : 'text-[#E5483B]'}`}>{fisik === '' ? '-' : `${selisih < 0 ? '-' : selisih > 0 ? '+' : ''}${rp(Math.abs(selisih))}`}</div>
                </div>
            </div>
            <Field label="Catatan selisih (wajib bila selisih)" error={err.note && !kas ? err.note : undefined} hint="Setelah ditutup, transaksi baru butuh shift baru. Rekap shift bisa dilihat Admin dan Owner." className="mt-3">
                <input value={catatan} onChange={(e) => setCatatan(e.target.value)} className={inputCls} />
            </Field>
            <div className="mt-4 grid grid-cols-2 gap-3">
                <Btn tone="line" onClick={onClose}>Batal</Btn>
                <Btn disabled={fisik === '' || (selisih !== 0 && !catatan.trim())} onClick={() => router.post('/kasir/shift/tutup', { actual_cash: Number(fisik), note: catatan }, { onError: setErr })}>Tutup shift</Btn>
            </div>
        </Modal>
    );
}
