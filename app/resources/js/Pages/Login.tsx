import { Head, useForm } from '@inertiajs/react';

export default function Login() {
    const { data, setData, post, processing, errors } = useForm({ email: '', password: '', remember: false });

    return (
        <div className="grid min-h-screen place-items-center bg-[#F7F7F7] p-4">
            <Head title="Masuk" />
            <form onSubmit={(e) => { e.preventDefault(); post('/masuk'); }} className="w-full max-w-sm rounded-3xl bg-white p-8 shadow-sm">
                <div className="grid size-12 place-items-center rounded-[14px] bg-pri-tint text-[22px] font-semibold text-pri">K</div>
                <h1 className="mt-5 text-xl font-semibold">Masuk</h1>
                <p className="text-[13px] text-[#8C8C8C]">Kimaya Experience POS</p>

                <label className="mt-6 block text-[13px] font-medium">Email</label>
                <input type="email" autoFocus value={data.email} onChange={(e) => setData('email', e.target.value)} className="mt-1 h-11 w-full rounded-xl bg-[#F7F7F7] px-4 outline-none focus:ring-2 focus:ring-pri" />
                {errors.email && <p className="mt-1 text-[12px] text-[#E5483B]">{errors.email}</p>}

                <label className="mt-4 block text-[13px] font-medium">Sandi</label>
                <input type="password" value={data.password} onChange={(e) => setData('password', e.target.value)} className="mt-1 h-11 w-full rounded-xl bg-[#F7F7F7] px-4 outline-none focus:ring-2 focus:ring-pri" />
                {errors.password && <p className="mt-1 text-[12px] text-[#E5483B]">{errors.password}</p>}

                <label className="mt-4 flex items-center gap-2 text-[13px]">
                    <input type="checkbox" checked={data.remember} onChange={(e) => setData('remember', e.target.checked)} /> Ingat saya
                </label>
                <button disabled={processing} className="mt-6 h-11 w-full rounded-full bg-pri font-semibold text-white disabled:opacity-60">Masuk</button>
            </form>
        </div>
    );
}
