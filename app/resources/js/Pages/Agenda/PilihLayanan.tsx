import { useState } from 'react';
import { Btn, Icon, Modal } from '@/Components/ui';
import { rp } from '@/lib/format';
import type { Paket, Varian } from './shared';

// Pemilih layanan di form Agenda: satu baris per nama treatment + pencarian; klik nama membuka pilihan durasi (seperti Kasir).
// Layanan yang hanya punya satu varian langsung terpilih. Bundle (bila disediakan) ada tab sendiri; klik menambah semua isinya sekaligus lewat onPilihPaket.
export default function PilihLayanan({ variants, paket = [], onPilih, onPilihPaket, onClose }: { variants: Varian[]; paket?: Paket[]; onPilih: (variantId: number) => void; onPilihPaket?: (p: Paket) => void; onClose: () => void }) {
    const [q, setQ] = useState('');
    const [nama, setNama] = useState<string | null>(null);
    const [tab, setTab] = useState<'treatment' | 'bundle'>('treatment');

    const grup = new Map<string, Varian[]>();
    variants.forEach((v) => grup.set(v.service, [...(grup.get(v.service) ?? []), v]));
    const cocok = (n: string) => n.toLowerCase().includes(q.trim().toLowerCase());
    const daftarPaket = onPilihPaket ? paket.filter((p) => cocok(p.name)) : [];
    const daftar = [...grup].filter(([n]) => cocok(n));
    const tabTreatment = !onPilihPaket || tab === 'treatment';
    const tabBundle = onPilihPaket && tab === 'bundle';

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
        <Modal title="Pilih layanan" sub={`${grup.size} treatment${onPilihPaket ? ` · ${paket.length} bundle` : ''}`} onClose={onClose}>
            <label className="flex h-12 items-center gap-2 rounded-2xl bg-[#F7F7F7] px-4">
                <Icon name="search" className="size-5 shrink-0 text-[#8C8C8C]" />
                <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Cari layanan atau bundle" className="w-full min-w-0 bg-transparent text-[14px] outline-none" />
            </label>
            {onPilihPaket && (
                <div className="mt-3 flex gap-2">
                    <button type="button" onClick={() => setTab('treatment')} className={`rounded-full px-4 py-1.5 text-[13px] font-semibold ${tab === 'treatment' ? 'bg-pri text-white' : 'bg-[#F4F4F4] text-[#5F5F5F]'}`}>Treatment</button>
                    <button type="button" onClick={() => setTab('bundle')} className={`rounded-full px-4 py-1.5 text-[13px] font-semibold ${tab === 'bundle' ? 'bg-pri text-white' : 'bg-[#F4F4F4] text-[#5F5F5F]'}`}>Bundle</button>
                </div>
            )}
            <div className="mt-3 max-h-[50vh] space-y-2 overflow-y-auto">
                {tabBundle && daftarPaket.map((p) => {
                    const isi = p.items.map((i) => variants.find((v) => v.id === i.variant_id)).filter(Boolean) as Varian[];
                    const harga = p.items.reduce((n, i) => n + i.price, 0);
                    return (
                        <button key={`p-${p.id}`} type="button" onClick={() => onPilihPaket!(p)} className="flex w-full items-center justify-between gap-2 rounded-2xl border border-[#E4E4E4] px-5 py-3 text-left hover:border-pri hover:bg-pri-tint">
                            <div className="min-w-0">
                                <b className="truncate text-[15px]">{p.name}</b>
                                <div className="truncate text-[12px] text-[#8C8C8C]">{isi.map((v) => `${v.service} ${v.durasi} menit`).join(' + ')}</div>
                            </div>
                            <b className="shrink-0 text-[14px]">{rp(harga)}</b>
                        </button>
                    );
                })}
                {tabTreatment && daftar.map(([n, vs]) => (
                    <button key={n} type="button" onClick={() => (vs.length === 1 ? onPilih(vs[0].id) : setNama(n))} className="flex w-full items-center justify-between rounded-2xl border border-[#E4E4E4] px-5 py-3 text-left hover:border-pri hover:bg-pri-tint">
                        <b className="text-[15px]">{n}</b>
                        <span className="text-[12px] text-[#8C8C8C]">{vs.length === 1 ? `${vs[0].durasi} menit · ${rp(vs[0].harga)}` : `${vs.length} varian · mulai ${rp(Math.min(...vs.map((x) => x.harga)))}`}</span>
                    </button>
                ))}
                {tabTreatment && !daftar.length && <p className="py-6 text-center text-[13px] text-[#8C8C8C]">Tidak ada layanan yang cocok.</p>}
                {tabBundle && !daftarPaket.length && <p className="py-6 text-center text-[13px] text-[#8C8C8C]">Tidak ada bundle yang cocok.</p>}
            </div>
        </Modal>
    );
}
