import { useEffect, type ReactNode } from 'react';
import { createPortal } from 'react-dom';

// Struk thermal untuk window.print(), dipakai struk Faktur dan Settlement.
// - Lebar isi 48mm = area cetak kertas 58mm. Di kertas 80mm struk tetap utuh, hanya lebih sempit.
// - Struk dipasang langsung di <body>, dan saat cetak semua elemen lain display:none. Layar dashboard
//   tidak ikut dihitung, jadi tidak ada kertas kosong di bawah dan Chrome tidak mengecilkan cetakan.
// - Tinggi halaman disamakan dengan tinggi struk (diukur tepat sebelum cetak), jadi kertas berhenti di
//   akhir struk dan struk panjang tidak terpotong jadi dua halaman.
export default function Struk({ children }: { children: ReactNode }) {
    useEffect(() => {
        const halaman = document.createElement('style');
        document.head.appendChild(halaman);
        const ukur = () => {
            const px = document.getElementById('struk')!.getBoundingClientRect().height;
            halaman.textContent = `@page { size: 58mm ${Math.ceil((px * 25.4) / 96) + 1}mm; margin: 0; }`; // 96px = 1 inci = 25,4mm
        };
        window.addEventListener('beforeprint', ukur);
        return () => {
            window.removeEventListener('beforeprint', ukur);
            halaman.remove();
        };
    }, []);

    // Di layar struk tetap ditata (di luar layar) supaya tingginya bisa diukur sama persis dengan saat cetak.
    return createPortal(
        <div id="struk" aria-hidden className="font-mono text-[11px] leading-snug text-black">
            <style>{'#struk { position: fixed; left: -9999px; top: 0; width: 48mm; padding: 2mm 0 4mm; background: #fff; } @media print { body > :not(#struk) { display: none !important; } #struk { position: static; margin: 0 5mm; } }'}</style>
            {children}
        </div>,
        document.body,
    );
}
