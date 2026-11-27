import { Head, useForm } from '@inertiajs/react';
import { useState } from 'react';

const MATA = 'M12 4.5C7 4.5 2.73 7.61 1 12c1.73 4.39 6 7.5 11 7.5s9.27-3.11 11-7.5c-1.73-4.39-6-7.5-11-7.5zM12 17c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5zm0-8c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3z';
const MATA_CORET = 'M12 7c2.76 0 5 2.24 5 5 0 .65-.13 1.26-.36 1.83l2.92 2.92c1.51-1.26 2.7-2.89 3.43-4.75-1.73-4.39-6-7.5-11-7.5-1.4 0-2.74.25-3.98.7l2.16 2.16C10.74 7.13 11.35 7 12 7zM2 4.27l2.28 2.28.46.46C3.08 8.3 1.78 10.02 1 12c1.73 4.39 6 7.5 11 7.5 1.55 0 3.03-.3 4.38-.84l.42.42L19.73 22 21 20.73 3.27 3 2 4.27zM7.53 9.8l1.55 1.55c-.05.21-.08.43-.08.65 0 1.66 1.34 3 3 3 .22 0 .44-.03.65-.08l1.55 1.55c-.67.33-1.41.53-2.2.53-2.76 0-5-2.24-5-5 0-.79.2-1.53.53-2.2zm4.31-.78l3.15 3.15.02-.16c0-1.66-1.34-3-3-3l-.17.01z';

export default function Login() {
    const [lihat, setLihat] = useState(false);
    const { data, setData, post, processing, errors } = useForm({ email: '', password: '', remember: false });

    return (
        <div className="grid min-h-screen place-items-center bg-[#F7F7F7] p-4">
            <Head title="Masuk" />
            <form onSubmit={(e) => { e.preventDefault(); post('/masuk'); }} className="w-full max-w-sm rounded-3xl bg-white p-8 shadow-sm">
                <img src="/images/kimaya-logo.png" alt="Kimaya Spa Beauty Experience" className="mx-auto h-28" />
                <h1 className="mt-4 text-xl font-semibold">Masuk</h1>
                <p className="text-[13px] text-[#8C8C8C]">Kimaya Experience POS</p>

                <label className="mt-6 block text-[13px] font-medium">Email</label>
                <input type="email" autoFocus value={data.email} onChange={(e) => setData('email', e.target.value)} className="mt-1 h-11 w-full rounded-xl bg-[#F7F7F7] px-4 outline-none focus:ring-2 focus:ring-pri" />
                {errors.email && <p className="mt-1 text-[12px] text-[#E5483B]">{errors.email}</p>}

                <label className="mt-4 block text-[13px] font-medium">Sandi</label>
                <div className="relative mt-1">
                    <input type={lihat ? 'text' : 'password'} value={data.password} onChange={(e) => setData('password', e.target.value)} className="h-11 w-full rounded-xl bg-[#F7F7F7] px-4 pr-24 outline-none focus:ring-2 focus:ring-pri" />
                    <button type="button" onClick={() => setLihat(!lihat)} aria-pressed={lihat} aria-label={lihat ? 'Sembunyikan sandi' : 'Lihat sandi'} className="absolute right-3 top-2.5 grid size-6 place-items-center text-[#8C8C8C] hover:text-pri">
                        <svg viewBox="0 0 24 24" className="size-6 fill-current"><path d={lihat ? MATA_CORET : MATA} /></svg>
                    </button>
                </div>
                {errors.password && <p className="mt-1 text-[12px] text-[#E5483B]">{errors.password}</p>}

                <label className="mt-4 flex items-center gap-2 text-[13px]">
                    <input type="checkbox" checked={data.remember} onChange={(e) => setData('remember', e.target.checked)} /> Ingat saya
                </label>
                <button disabled={processing} className="mt-6 h-11 w-full rounded-full bg-pri font-semibold text-white disabled:opacity-60">Masuk</button>
            </form>
        </div>
    );
}
