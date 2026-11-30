import { Field, inputCls, Btn, Modal, Toggle } from './ui';
import { Link, useForm, usePage } from '@inertiajs/react';
import type { SharedProps } from '@/types';
import { rp } from '@/lib/format';

export type StatusStok = 'aman' | 'menipis' | 'habis' | 'minus';
export type ProdukRow = { id: number; sku: string; name: string; unit: string; price: number | null; cost: number; min_stock: number | null; is_sellable: number; is_active: number };

export const JENIS = {
    restock: ['Restock', 'green'], sale: ['Penjualan', 'blue'], usage: ['Pemakaian', 'purple'], void: ['Void', 'red'], adjust: ['Penyesuaian', 'grey'], opname: ['Opname', 'gold'],
} as const;

// Tab di atas halaman Produk (Opname hanya Admin)
export function ProdukTabs({ cabang }: { cabang: number }) {
    const { can } = usePage<SharedProps>().props;
    const path = usePage().url.split('?')[0];
    const tabs = [['/produk', 'Daftar produk'], ['/produk/pergerakan', 'Pergerakan stok'], ...(can.opname ? [['/produk/opname', 'Opname']] : [])];
    return (
        <div className="mb-5 inline-flex rounded-full bg-white p-1 max-w-full overflow-x-auto *:shrink-0 *:whitespace-nowrap">
            {tabs.map(([href, label]) => <Link key={href} href={`${href}?cabang=${cabang}`} className={`rounded-full px-6 py-2 text-[14px] ${path === href ? 'bg-pri font-semibold text-white' : 'font-medium text-[#5F5F5F]'}`}>{label}</Link>)}
        </div>
    );
}

export const STATUS = { aman: ['Aman', 'green'], menipis: ['Menipis', 'gold'], habis: ['Habis', 'red'], minus: ['Minus', 'red'] } as const;
// angka stok: merah bila habis/minus, emas bila menipis
export const stokCls = (s: StatusStok) => (s === 'aman' ? '' : s === 'menipis' ? 'text-[#B7791F]' : 'text-[#E5483B]');
// satuan kecil ditampilkan per satuan: "Rp 180 / ml"
export const modal = (cost: number, unit: string) => rp(cost) + (['ml', 'liter', 'gr', 'kg'].includes(unit) ? ` / ${unit}` : '');

export function ProdukForm({ produk, units, onClose }: { produk: ProdukRow | null; units: string[]; onClose: () => void }) {
    const { data, setData, post, put, processing, errors } = useForm({
        sku: produk?.sku ?? '', name: produk?.name ?? '', unit: produk?.unit ?? 'pcs', is_sellable: produk ? !!produk.is_sellable : true,
        price: produk?.price != null ? String(produk.price) : '', cost: produk ? String(produk.cost) : '0', min_stock: produk?.min_stock != null ? String(produk.min_stock) : '', is_active: produk ? !!produk.is_active : true,
    });
    const simpan = (e: React.FormEvent) => {
        e.preventDefault();
        const opt = { preserveScroll: true, onSuccess: onClose };
        produk ? put(`/produk/${produk.id}`, opt) : post('/produk', opt);
    };
    const rpInput = (k: 'price' | 'cost') => (
        <div className="relative">
            <span className="absolute left-4 top-3 text-[13px] text-[#8C8C8C]">Rp</span>
            <input type="number" min="0" className={`${inputCls} pl-11`} value={data[k]} onChange={(e) => setData(k, e.target.value)} />
        </div>
    );

    return (
        <Modal title={produk ? 'Edit produk' : 'Produk baru'} sub="Produk jual tampil di kasir, bahan treatment dipotong lewat resep" onClose={onClose}>
            <form onSubmit={simpan} className="space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-[180px_1fr] gap-4">
                    <Field label="SKU" error={errors.sku}><input className={inputCls} value={data.sku} onChange={(e) => setData('sku', e.target.value)} placeholder="KE-BS-COF200" /></Field>
                    <Field label="Nama produk" error={errors.name}><input className={inputCls} value={data.name} onChange={(e) => setData('name', e.target.value)} /></Field>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Field label="Jenis">
                        <div className="grid grid-cols-2 rounded-xl bg-[#F4F4F4] p-1">
                            {([[true, 'Produk jual'], [false, 'Bahan treatment']] as const).map(([v, l]) => (
                                <button type="button" key={l} onClick={() => setData('is_sellable', v)} className={`rounded-lg py-2 text-[13px] font-semibold ${data.is_sellable === v ? 'bg-white text-pri shadow-sm' : 'text-[#5F5F5F]'}`}>{l}</button>
                            ))}
                        </div>
                    </Field>
                    <Field label="Satuan" error={errors.unit} hint={produk ? 'Mengganti satuan tidak mengonversi stok yang sudah ada.' : 'Bahan cair sebaiknya ml, krim atau bubuk gr.'}>
                        <select className={inputCls} value={data.unit} onChange={(e) => setData('unit', e.target.value)}>{units.map((u) => <option key={u}>{u}</option>)}</select>
                    </Field>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    {data.is_sellable ? <Field label="Harga jual" error={errors.price}>{rpInput('price')}</Field> : <div />}
                    <Field label={`Harga modal / ${data.unit}`} error={errors.cost}>{rpInput('cost')}</Field>
                    <Field label={`Minimum (${data.unit})`} error={errors.min_stock} hint="Kosong = tidak dipantau. Berlaku sama di semua cabang."><input type="number" min="0" className={inputCls} value={data.min_stock} onChange={(e) => setData('min_stock', e.target.value)} /></Field>
                </div>
                <div className="flex items-center gap-3 border-t border-[#EEE] pt-4">
                    <span className="text-[13px] font-medium">Status</span>
                    <Toggle on={data.is_active} onChange={(v) => setData('is_active', v)} />
                    <span className="text-[13px]">{data.is_active ? 'Aktif' : 'Nonaktif, tidak muncul di kasir dan restock'}</span>
                </div>
                <div className="grid grid-cols-2 gap-3 pt-2">
                    <Btn type="button" tone="line" onClick={onClose}>Batal</Btn>
                    <Btn disabled={processing}>{produk ? 'Simpan perubahan' : 'Simpan produk'}</Btn>
                </div>
            </form>
        </Modal>
    );
}
