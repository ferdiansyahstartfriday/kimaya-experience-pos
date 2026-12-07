import { Link, usePage } from '@inertiajs/react';
import { useEffect, useState, type ReactNode } from 'react';

// Isi keranjang di browser: { [variant_id]: jumlah }
export const keranjang = {
    baca: (): Record<number, number> => { try { return JSON.parse(localStorage.getItem('keranjang') ?? '{}'); } catch { return {}; } },
    // simpan juga memberi tahu header supaya angka keranjang langsung berubah
    simpan: (k: Record<number, number>) => { localStorage.setItem('keranjang', JSON.stringify(k)); window.dispatchEvent(new Event('keranjang')); },
    query: (k: Record<number, number>) => Object.entries(k).filter(([, q]) => q > 0).map(([id, q]) => `${id}:${q}`).join(','),
};

// Awalan alamat etalase dari server: '' di domain order, '/etalase' di lokal
export const useBase = () => usePage<{ etalaseBase: string }>().props.etalaseBase;

export const IkonKeranjang = ({ className = 'size-6' }: { className?: string }) => (
    <svg aria-hidden viewBox="0 0 24 24" className={className}>
        <path d="M3 4h2l2.4 11.2a1.5 1.5 0 0 0 1.5 1.2h8.4a1.5 1.5 0 0 0 1.5-1.1L20.5 8H6.2M10 20.5h.01M17 20.5h.01" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
);

// Rangka halaman publik pembeli, meniru order.kimayaexperience.com: header putih dengan logo dan keranjang, footer dengan logo.
// Warna brand lewat .tema-kimaya (app.css); dashboard staf tidak memakai layout ini.
// penuh = halaman mengatur lebar sendiri (katalog dengan hero); selain itu isi dibungkus wadah standar.
export default function EtalaseLayout({ children, back, penuh }: { children: ReactNode; back?: { href: string; label: string }; penuh?: boolean }) {
    const base = useBase();
    const memberNama = usePage<{ memberNama: string | null }>().props.memberNama;
    const [isi, setIsi] = useState(0);
    useEffect(() => {
        const hitung = () => setIsi(Object.values(keranjang.baca()).reduce((a, b) => a + b, 0));
        hitung();
        window.addEventListener('keranjang', hitung);
        window.addEventListener('storage', hitung);   // tab lain mengubah keranjang
        return () => { window.removeEventListener('keranjang', hitung); window.removeEventListener('storage', hitung); };
    }, []);

    return (
        <div className="tema-kimaya flex min-h-screen flex-col bg-white text-[#111111]">
            <header className="sticky top-0 z-10 border-b border-[#E9E9E9] bg-white/95 backdrop-blur">
                <div className="mx-auto flex h-20 max-w-6xl items-center justify-between px-4 sm:px-6">
                    <Link href={base || '/'}><img src="/images/kimaya-logo.png" alt="Kimaya Experience" className="h-12 w-auto" /></Link>
                    <div className="flex items-center gap-3">
                        {back && <Link href={back.href} className="hidden text-[14px] text-[#6B6B6B] hover:text-pri sm:block">&larr; {back.label}</Link>}
                        <Link href={`${base}/member${memberNama ? '' : '/masuk'}`} className="max-w-[9rem] truncate rounded-full px-3 py-2 text-[14px] font-medium hover:bg-[#F6F6F6]">{memberNama ? memberNama.split(' ')[0] : 'Masuk'}</Link>
                        <Link href={`${base}/checkout?i=${keranjang.query(keranjang.baca())}`} aria-label={`Keranjang, ${isi} voucher`} className="relative grid size-11 place-items-center rounded-full hover:bg-[#F6F6F6]">
                            <IkonKeranjang />
                            {isi > 0 && <span className="absolute right-0.5 top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-pri px-1 text-[11px] font-semibold text-white">{isi}</span>}
                        </Link>
                    </div>
                </div>
            </header>
            <main className="flex-1">{penuh ? children : <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">{children}</div>}</main>
            <footer className="border-t border-[#E9E9E9]">
                <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-10 text-[14px] text-[#6B6B6B] sm:flex-row sm:items-end sm:justify-between sm:px-6">
                    <div>
                        <img src="/images/kimaya-logo.png" alt="Kimaya" className="h-14 w-auto" />
                        <p className="mt-2">Voucher spa dan treatment Kimaya Experience</p>
                    </div>
                    <nav className="flex flex-wrap gap-x-5 gap-y-2">
                        {[['Produk', base || '/'], ['Tentang Kami', `${base}/tentang-kami`], ['Syarat & Ketentuan', `${base}/syarat-ketentuan`], ['Kebijakan Privasi', `${base}/kebijakan-privasi`], ['Kontak', `${base}/kontak`]].map(([label, href]) => (
                            <Link key={href} href={href} className="hover:text-pri">{label}</Link>
                        ))}
                    </nav>
                </div>
            </footer>
        </div>
    );
}
