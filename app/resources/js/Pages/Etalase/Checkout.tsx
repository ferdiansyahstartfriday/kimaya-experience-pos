import { Head, useForm } from '@inertiajs/react';
import { Field, inputCls } from '@/Components/ui';
import { rp } from '@/lib/format';
import EtalaseLayout from './Layout';

type Item = { variant_id: number; name: string; price: number; qty: number; kind: string };

// Pembeli tanpa akun: cukup nama dan HP. Tanggal lahir hanya diminta bila ada Magic Card.
export default function Checkout({ items, adaMember, cabang, dibuang }: { items: Item[]; adaMember: boolean; cabang: { id: number; code: string; name: string } | null; dibuang: boolean }) {
    const f = useForm({ name: '', phone: '', birth_date: '', coupon: '', items: items.map((i) => ({ variant_id: i.variant_id, qty: i.qty })) });
    const err = f.errors as Record<string, string>;
    const total = items.reduce((s, i) => s + i.price * i.qty, 0);

    // Setelah nama dan HP terisi, simpan keranjang di server supaya CS bisa menghubungi bila pembeli berhenti di sini
    const simpanKeranjang = () => {
        if (f.data.name.trim().length < 2 || f.data.phone.replace(/\D/g, '').length < 9) return;
        const token = decodeURIComponent(document.cookie.split('; ').find((c) => c.startsWith('XSRF-TOKEN='))?.split('=')[1] ?? '');
        fetch('/etalase/keranjang', {
            method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json', 'X-XSRF-TOKEN': token },
            body: JSON.stringify({ name: f.data.name, phone: f.data.phone, branch_id: cabang?.id, items: items.map((i) => ({ name: i.name, qty: i.qty, price: i.price })) }),
        }).catch(() => undefined);
    };

    if (items.length === 0) {
        return <EtalaseLayout back={{ href: '/etalase', label: 'Semua produk' }}><Head title="Checkout" /><div className="rounded-3xl border border-[#E9E9E9] bg-white p-10 text-center text-[#8C8C8C]">Keranjang kosong. Pilih produk dulu.</div></EtalaseLayout>;
    }

    return (
        <EtalaseLayout back={{ href: `/etalase?c=${cabang?.code ?? ''}`, label: 'Tambah produk' }}>
            <Head title="Checkout" />
            <form onSubmit={(e) => { e.preventDefault(); f.post('/etalase/pesan'); }} className="grid gap-5 md:grid-cols-[1fr_340px]">
                <section className="space-y-4 rounded-3xl border border-[#E9E9E9] bg-white p-5">
                    <h1 className="font-display text-[24px] font-medium">Data pembeli</h1>
                    <Field label="Nama" error={f.errors.name}><input className={inputCls} value={f.data.name} onChange={(e) => f.setData('name', e.target.value)} onBlur={simpanKeranjang} autoComplete="name" /></Field>
                    <Field label="Nomor HP (WhatsApp)" error={f.errors.phone} hint="Dipakai CS bila ada kendala, dan untuk mengirim Member ID."><input className={inputCls} inputMode="tel" value={f.data.phone} onChange={(e) => f.setData('phone', e.target.value)} onBlur={simpanKeranjang} autoComplete="tel" /></Field>
                    {adaMember && <Field label="Tanggal lahir" error={f.errors.birth_date} hint="Untuk bonus ulang tahun member."><input type="date" className={inputCls} value={f.data.birth_date} onChange={(e) => f.setData('birth_date', e.target.value)} /></Field>}
                    <Field label="Kode kupon (opsional)" error={f.errors.coupon}><input className={inputCls} value={f.data.coupon} onChange={(e) => f.setData('coupon', e.target.value.toUpperCase())} /></Field>
                    {err.items && <div className="rounded-xl bg-[#FDE8E6] px-4 py-2 text-[13px] text-[#E5483B]">{err.items}</div>}
                </section>
                <aside className="h-fit rounded-3xl border border-[#E9E9E9] bg-white p-5">
                    <h2 className="text-[16px] font-semibold">Ringkasan</h2>
                    {cabang && <div className="text-[12px] text-[#8C8C8C]">Cabang {cabang.name}</div>}
                    {dibuang && <div className="mt-2 rounded-xl bg-[#FFF4D6] px-3 py-2 text-[12px] text-[#B7791F]">Produk dari cabang lain tidak ikut. Satu pesanan hanya untuk satu cabang.</div>}
                    <div className="mt-3 space-y-2 text-[13px]">
                        {items.map((i) => <div key={i.variant_id} className="flex justify-between gap-3"><span>{i.qty}x {i.name}</span><b className="whitespace-nowrap">{rp(i.price * i.qty)}</b></div>)}
                    </div>
                    <div className="mt-3 flex justify-between border-t border-[#EEE] pt-3 text-[15px]"><b>Total</b><b>{rp(total)}</b></div>
                    <p className="mt-1 text-[11px] text-[#8C8C8C]">Kode unik 1-999 ditambahkan agar transfer Anda dikenali otomatis. Diskon kupon dihitung saat pesanan dibuat.</p>
                    <button disabled={f.processing} className="mt-4 h-12 w-full rounded-full bg-pri text-[15px] font-semibold text-white disabled:opacity-60">Buat pesanan</button>
                </aside>
            </form>
        </EtalaseLayout>
    );
}
