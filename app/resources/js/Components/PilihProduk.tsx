import { useState } from 'react';
import { Icon, Modal } from '@/Components/ui';
import { num } from '@/lib/format';

type Opsi = { id: number; sku: string; name: string; unit: string; qty: number };

// Popup pemilih produk dengan pencarian (nama atau SKU), dipakai Restock dan Opname; gaya sama dengan pemilih layanan di Agenda.
// `label` = tulisan di depan angka stok ("stok" / "sistem"). Produk yang sudah dipilih tidak dikirim ke sini.
export default function PilihProduk({ products, label, onPilih, onClose }: { products: Opsi[]; label: string; onPilih: (id: number) => void; onClose: () => void }) {
    const [q, setQ] = useState('');
    const daftar = products.filter((p) => (p.name + ' ' + p.sku).toLowerCase().includes(q.trim().toLowerCase()));

    return (
        <Modal title="Pilih produk" sub={`${products.length} produk`} onClose={onClose}>
            <label className="flex h-12 items-center gap-2 rounded-2xl bg-[#F7F7F7] px-4">
                <Icon name="search" className="size-5 shrink-0 text-[#8C8C8C]" />
                <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Cari nama atau SKU" className="w-full min-w-0 bg-transparent text-[14px] outline-none" />
            </label>
            <div className="mt-3 max-h-[50vh] space-y-2 overflow-y-auto">
                {daftar.map((p) => (
                    <button key={p.id} type="button" onClick={() => onPilih(p.id)} className="flex w-full items-center justify-between gap-3 rounded-2xl border border-[#E4E4E4] px-5 py-3 text-left hover:border-pri hover:bg-pri-tint">
                        <span className="min-w-0"><b className="block truncate text-[15px]">{p.name}</b><span className="text-[12px] text-[#8C8C8C]">{p.sku}</span></span>
                        <span className="shrink-0 text-[12px] text-[#8C8C8C]">{label} {num(p.qty)} {p.unit}</span>
                    </button>
                ))}
                {!daftar.length && <p className="py-6 text-center text-[13px] text-[#8C8C8C]">{products.length ? 'Tidak ada produk yang cocok.' : 'Semua produk sudah ditambahkan.'}</p>}
            </div>
        </Modal>
    );
}
