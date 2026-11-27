import { useState } from 'react';
import { Btn, Icon, Modal } from '@/Components/ui';
import { rp } from '@/lib/format';
import type { Varian } from './shared';

// Pemilih layanan di form Agenda baru: satu baris per nama treatment + pencarian; klik nama membuka pilihan durasi (seperti Kasir).
// Layanan yang hanya punya satu varian langsung terpilih.
export default function PilihLayanan({ variants, onPilih, onClose }: { variants: Varian[]; onPilih: (variantId: number) => void; onClose: () => void }) {
    const [q, setQ] = useState('');
    const [nama, setNama] = useState<string | null>(null);

    const grup = new Map<string, Varian[]>();
    variants.forEach((v) => grup.set(v.service, [...(grup.get(v.service) ?? []), v]));
    const daftar = [...grup].filter(([n]) => n.toLowerCase().includes(q.trim().toLowerCase()));

    if (nama) {
        return (
            <Modal title={nama} sub="Pilih durasi" onClose={onClose}>
                <div className="space-y-2">
                    {grup.get(nama)!.map((x) => (
                        <button key={x.id} type="button" onClick={() => onPilih(x.id)} className="flex h-14 w-full items-center justify-between rounded-2xl border border-[#E4E4E4] px-5 text-[15px] hover:border-pri hover:bg-pri-tint">
                            <b>{x.durasi} menit</b><b>{rp(x.harga)}</b>
                        </button>
                    ))}
                </div>
                <div className="mt-5"><Btn type="button" tone="line" className="w-full" onClick={() => setNama(null)}>Kembali</Btn></div>
            </Modal>
        );
    }

    return (
        <Modal title="Pilih layanan" sub={`${grup.size} treatment`} onClose={onClose}>
            <label className="flex h-12 items-center gap-2 rounded-2xl bg-[#F7F7F7] px-4">
                <Icon name="search" className="size-5 shrink-0 text-[#8C8C8C]" />
                <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Cari layanan" className="w-full min-w-0 bg-transparent text-[14px] outline-none" />
            </label>
            <div className="mt-3 max-h-[50vh] space-y-2 overflow-y-auto">
                {daftar.map(([n, vs]) => (
                    <button key={n} type="button" onClick={() => (vs.length === 1 ? onPilih(vs[0].id) : setNama(n))} className="flex w-full items-center justify-between rounded-2xl border border-[#E4E4E4] px-5 py-3 text-left hover:border-pri hover:bg-pri-tint">
                        <b className="text-[15px]">{n}</b>
                        <span className="text-[12px] text-[#8C8C8C]">{vs.length === 1 ? `${vs[0].durasi} menit · ${rp(vs[0].harga)}` : `${vs.length} varian · mulai ${rp(Math.min(...vs.map((x) => x.harga)))}`}</span>
                    </button>
                ))}
                {!daftar.length && <p className="py-6 text-center text-[13px] text-[#8C8C8C]">Tidak ada layanan yang cocok.</p>}
            </div>
        </Modal>
    );
}
