import { router } from '@inertiajs/react';
import { Modal } from '@/Components/ui';
import { rp } from '@/lib/format';
import type { Layanan, Line, Varian } from './shared';

// Pilih durasi saja. Bahan treatment tidak dipilih di kasir: diisi di Agenda saat Mulai dikerjakan.
export function PilihLayanan({ layanan, onClose, onTambah }: { layanan: Layanan; onClose: () => void; onTambah: (v: Varian, options: Line['options']) => void }) {
    return (
        <Modal title={layanan.name} sub="Pilih durasi" onClose={onClose}>
            <div className="space-y-2">
                {layanan.variants.map((x) => (
                    <button key={x.id} onClick={() => onTambah(x, [])} className="flex h-14 w-full items-center justify-between rounded-2xl border border-[#E4E4E4] px-5 text-[15px] hover:border-pri hover:bg-pri-tint">
                        <b>{x.durasi} menit</b><b>{rp(x.price)}</b>
                    </button>
                ))}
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
