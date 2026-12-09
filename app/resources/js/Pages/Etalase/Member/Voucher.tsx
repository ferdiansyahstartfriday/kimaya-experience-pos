import { Head } from '@inertiajs/react';
import { useState } from 'react';
import Rangka, { type Dasar } from './Rangka';
import { JudulHalaman, Kosong, Pil, Tiket, type Voucher as V } from './ui';

type Props = Dasar & { voucher: V[]; jumlah: { aktif: number; dipakai: number; kedaluwarsa: number } };

const TAB = [['aktif', 'Aktif'], ['dipakai', 'Terpakai'], ['kedaluwarsa', 'Kedaluwarsa']] as const;

// Voucher saya: seluruh voucher sudah dikirim server, jadi tab cukup menyaring di browser.
export default function Voucher(props: Props) {
    const { voucher, jumlah } = props;
    const [tab, setTab] = useState<(typeof TAB)[number][0]>('aktif');
    const daftar = voucher.filter((v) => v.state === tab);

    return (
        <Rangka aktif="voucher" dasar={props}>
            <Head title="Voucher saya" />
            <JudulHalaman judul="Voucher saya" sub="Tunjukkan kode ke kasir. Satu kode untuk satu kali pakai, kecuali Gift Voucher yang dipakai bertahap sampai saldo habis dan voucher paket yang punya sisa kali pakai." />
            <div className="-mx-5 flex gap-2 overflow-x-auto px-5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden lg:mx-0 lg:px-0">
                {TAB.map(([k, label]) => <Pil key={k} aktif={tab === k} onClick={() => setTab(k)}>{label} ({jumlah[k]})</Pil>)}
            </div>
            <div className="mt-4">
                {daftar.length === 0 ? <Kosong>Belum ada voucher di tab ini.</Kosong> : <div className="grid gap-4 lg:grid-cols-2">{daftar.map((v) => <Tiket key={v.code} v={v} />)}</div>}
            </div>
        </Rangka>
    );
}
