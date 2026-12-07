import { Head, Link, useForm } from '@inertiajs/react';
import { Field, inputCls } from '@/Components/ui';
import EtalaseLayout, { useBase } from '../Layout';

type Props = { mode: 'masuk' | 'daftar' | 'lengkapi'; google: boolean; tamu: { id: string; email: string; name: string } | null; waCs: string | null };

const JUDUL = { masuk: 'Masuk member', daftar: 'Daftar akun member', lengkapi: 'Hubungkan akun Anda' };

// Satu halaman untuk tiga layar: masuk, daftar, dan melengkapi data setelah masuk dengan Google.
// Nomor HP + tanggal lahir dicocokkan dengan data pelanggan di Kimaya supaya poin dan voucher lama langsung terhubung.
export default function Akses({ mode, google, tamu, waCs }: Props) {
    const base = useBase();
    const f = useForm({ login: '', password: '', name: '', email: '', phone: '', birth_date: '' });
    const err = f.errors as Record<string, string>;
    const kirim = (e: React.FormEvent) => {
        e.preventDefault();
        f.transform((d) => (mode === 'masuk' ? { login: d.login, password: d.password } : mode === 'daftar' ? { name: d.name, email: d.email, phone: d.phone, birth_date: d.birth_date, password: d.password } : { phone: d.phone, birth_date: d.birth_date }));
        f.post(`${base}/member/${mode === 'masuk' ? 'masuk' : mode === 'daftar' ? 'daftar' : 'lengkapi'}`);
    };

    return (
        <EtalaseLayout>
            <Head title={JUDUL[mode]} />
            <div className="mx-auto max-w-[440px]">
                <h1 className="font-display text-center text-[28px] font-medium">{JUDUL[mode]}</h1>
                <p className="mt-1 text-center text-[14px] text-[#6B6B6B]">
                    {mode === 'lengkapi' ? <>Masuk sebagai <b>{tamu?.email}</b>. Isi nomor HP dan tanggal lahir agar akun ini terhubung dengan data Anda di Kimaya.</> : 'Lihat poin, voucher, dan riwayat pesanan Anda.'}
                </p>

                <form onSubmit={kirim} className="mt-5 space-y-4 rounded-3xl border border-[#E9E9E9] bg-white p-5">
                    {mode === 'masuk' && (
                        <>
                            <Field label="Email atau nomor HP" error={err.login}><input className={inputCls} value={f.data.login} onChange={(e) => f.setData('login', e.target.value)} autoComplete="username" /></Field>
                            <Field label="Sandi" error={err.password}><input type="password" className={inputCls} value={f.data.password} onChange={(e) => f.setData('password', e.target.value)} autoComplete="current-password" /></Field>
                        </>
                    )}
                    {mode === 'daftar' && (
                        <>
                            <Field label="Nama" error={err.name}><input className={inputCls} value={f.data.name} onChange={(e) => f.setData('name', e.target.value)} autoComplete="name" /></Field>
                            <Field label="Email" error={err.email}><input type="email" className={inputCls} value={f.data.email} onChange={(e) => f.setData('email', e.target.value)} autoComplete="email" /></Field>
                        </>
                    )}
                    {mode !== 'masuk' && (
                        <>
                            <Field label="Nomor HP (WhatsApp)" error={err.phone}><input className={inputCls} inputMode="tel" value={f.data.phone} onChange={(e) => f.setData('phone', e.target.value)} autoComplete="tel" /></Field>
                            <Field label="Tanggal lahir" error={err.birth_date} hint="Bila nomor ini sudah pernah dipakai di Kimaya, tanggal lahir harus sama dengan data kami."><input type="date" className={inputCls} value={f.data.birth_date} onChange={(e) => f.setData('birth_date', e.target.value)} autoComplete="bday" /></Field>
                        </>
                    )}
                    {mode === 'daftar' && <Field label="Sandi" error={err.password} hint="Minimal 8 karakter."><input type="password" className={inputCls} value={f.data.password} onChange={(e) => f.setData('password', e.target.value)} autoComplete="new-password" /></Field>}

                    <button disabled={f.processing} className="h-12 w-full rounded-full bg-pri text-[15px] font-semibold text-white disabled:opacity-60">{mode === 'masuk' ? 'Masuk' : mode === 'daftar' ? 'Daftar' : 'Hubungkan'}</button>

                    {mode !== 'lengkapi' && google && (
                        <>
                            <div className="text-center text-[12px] text-[#8C8C8C]">atau</div>
                            <a href={`${base}/member/google`} className="grid h-12 place-items-center rounded-full border border-[#DADADA] text-[15px] font-semibold">Lanjutkan dengan Google</a>
                        </>
                    )}
                </form>

                {mode !== 'lengkapi' && (
                    <p className="mt-4 text-center text-[14px] text-[#6B6B6B]">
                        {mode === 'masuk' ? <>Belum punya akun? <Link href={`${base}/member/daftar`} className="font-semibold text-pri">Daftar</Link></> : <>Sudah punya akun? <Link href={`${base}/member/masuk`} className="font-semibold text-pri">Masuk</Link></>}
                    </p>
                )}
                {waCs && (err.phone || err.birth_date) && (
                    <a href={`https://wa.me/${waCs}?text=${encodeURIComponent('Halo Kimaya, saya butuh bantuan untuk menghubungkan akun member saya.')}`} target="_blank" rel="noreferrer" className="mt-2 block text-center text-[13px] text-[#6B6B6B] underline">Butuh bantuan? Hubungi CS lewat WhatsApp</a>
                )}
            </div>
        </EtalaseLayout>
    );
}
