import { router } from '@inertiajs/react';
import { useState } from 'react';
import { Btn, Modal } from '@/Components/ui';
import { num, rp } from '@/lib/format';
import type { Layanan, Line, Varian } from './shared';

// Pilih durasi (02a) lalu bahan (02b) bila durasi itu punya pilihan bahan di resep. Bahan boleh dikosongkan untuk booking berjadwal
// (dipilih di Agenda saat tamu datang); untuk layanan sekarang server tetap mewajibkannya. Durasi tanpa pilihan langsung masuk keranjang.
export function PilihLayanan({ layanan, onClose, onTambah }: { layanan: Layanan; onClose: () => void; onTambah: (v: Varian, options: Line['options']) => void }) {
    const [v, setV] = useState<Varian | null>(layanan.variants.length === 1 ? layanan.variants[0] : null);
    const [pil, setPil] = useState<number | null>(null);

    if (!v) {
        return (
            <Modal title={layanan.name} sub="Pilih durasi" onClose={onClose}>
                <div className="space-y-2">
                    {layanan.variants.map((x) => (
                        <button key={x.id} onClick={() => (x.pilihan.length ? setV(x) : onTambah(x, []))} className="flex h-14 w-full items-center justify-between rounded-2xl border border-[#E4E4E4] px-5 text-[15px] hover:border-pri hover:bg-pri-tint">
                            <b>{x.durasi} menit</b><b>{rp(x.price)}</b>
                        </button>
                    ))}
                </div>
            </Modal>
        );
    }

    const tambah = () => onTambah(v, v.pilihan.filter((p) => p.id === pil).map((p) => ({ product_id: p.id, label: p.name })));

    return (
        <Modal title={layanan.name} sub={`${v.durasi} menit · ${rp(v.price)}`} onClose={onClose}>
            <div className="mt-2">
                <div className="mb-2 text-[13px] font-semibold">Pilih bahan</div>
                <div className="space-y-2">
                    {v.pilihan.map((p) => (
                        <button key={p.id} onClick={() => setPil(p.id)} className={`flex h-12 w-full items-center justify-between rounded-2xl border px-5 text-[14px] ${pil === p.id ? 'border-pri bg-pri-tint font-semibold text-pri' : 'border-[#E4E4E4]'}`}>
                            {p.name}
                            <span className={`text-[12px] font-normal ${p.stok <= 0 ? 'text-[#E5483B]' : 'text-[#8C8C8C]'}`}>stok {num(p.stok)} {p.unit}</span>
                        </button>
                    ))}
                </div>
                <p className="mt-2 text-[12px] text-[#8C8C8C]">Boleh dikosongkan bila jadwal layanan diisi. Bahan dipilih di Agenda saat tamu datang.</p>
            </div>
            <div className="mt-5 grid grid-cols-2 gap-3">
                <Btn tone="line" onClick={() => (layanan.variants.length === 1 ? onClose() : setV(null))}>Kembali</Btn>
                <Btn onClick={tambah}>Tambah ke keranjang</Btn>
            </div>
        </Modal>
    );
}

// Admin memilih cabang kerja Kasir (CS selalu di cabangnya, tidak melihat ini).
export function PilihCabang({ branches }: { branches: { id: number; name: string }[] }) {
    return (
        <Modal title="Pilih cabang" sub="Transaksi akan tercatat di cabang yang dipilih. Bisa diganti kapan saja." onClose={() => router.get('/')}>
            <div className="space-y-2">
                {branches.map((b) => (
                    <button key={b.id} onClick={() => router.post('/kasir/cabang', { branch_id: b.id })} className="flex h-12 w-full items-center rounded-2xl border border-[#E4E4E4] px-5 text-[15px] font-semibold hover:border-pri hover:bg-pri-tint">{b.name}</button>
                ))}
            </div>
        </Modal>
    );
}
