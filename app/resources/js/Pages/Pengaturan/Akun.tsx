import { Head, router, useForm } from '@inertiajs/react';
import { useEffect, useRef, useState } from 'react';
import { Badge, Btn, Field, Icon, inputCls, Modal, Pager, Th, Toggle, zebra } from '@/Components/ui';
import { sandiAcak, tgl } from '@/lib/format';
import PengaturanLayout from '@/Layouts/PengaturanLayout';
import type { Paged, Role } from '@/types';

type Akun = { id: number; name: string; email: string; role: Role; branch_id: number | null; branch_name: string | null; last_login_at: string | null; is_active: number };
type Props = {
    users: Paged<Akun>;
    counts: Record<'semua' | Role, number>;
    filter: { role: Role | null; q: string };
    branches: { id: number; name: string }[];
};

const ROLE = { cs: ['CS', 'blue'], admin: ['Admin', 'purple'], owner: ['Owner', 'gold'] } as const;
const short = (n: string | null) => n?.replace(/^Kimaya Experience /, '') ?? '';

export default function AkunPage({ users, counts, filter, branches }: Props) {
    const [form, setForm] = useState<Akun | 'baru' | null>(null);
    const [reset, setReset] = useState<Akun | null>(null);
    const [q, setQ] = useState(filter.q);
    const first = useRef(true);

    // cari otomatis 300 ms setelah berhenti mengetik
    useEffect(() => {
        if (first.current) { first.current = false; return; }
        const t = setTimeout(() => router.get('/pengaturan/akun', { role: filter.role ?? undefined, q: q || undefined }, { preserveState: true, replace: true }), 300);
        return () => clearTimeout(t);
    }, [q]);

    const tab = (role: Role | null, label: string, n: number) => (
        <button key={label} onClick={() => router.get('/pengaturan/akun', { role: role ?? undefined, q: q || undefined }, { preserveState: true })}
            className={`rounded-xl px-5 py-2 text-[13px] ${filter.role === role ? 'bg-white font-semibold text-pri shadow-sm' : 'text-[#5F5F5F]'}`}>{label} {n}</button>
    );

    return (
        <PengaturanLayout
            title="Akun staf"
            sub="Akun tidak dihapus, hanya dinonaktifkan supaya jejak transaksi tetap utuh."
            action={<Btn onClick={() => setForm('baru')} className="flex items-center gap-2"><Icon name="plus" className="size-4" /> Akun baru</Btn>}
        >
            <Head title="Akun staf" />
            <div className="mb-4 flex items-center justify-between">
                <div className="flex rounded-2xl bg-[#F4F4F4] p-1">{tab(null, 'Semua', counts.semua)}{tab('cs', 'CS', counts.cs)}{tab('admin', 'Admin', counts.admin)}{tab('owner', 'Owner', counts.owner)}</div>
                <div className="relative w-[260px]">
                    <span className="absolute left-3 top-2.5 text-[#8C8C8C]"><Icon name="search" /></span>
                    <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Cari nama atau email" className="h-10 w-full rounded-full bg-[#F4F4F4] pl-11 pr-4 text-[13px] outline-none focus:ring-2 focus:ring-pri/30" />
                </div>
            </div>

            <table className="w-full border-separate border-spacing-0 text-[14px]">
                <thead><tr><Th className="w-14">No</Th><Th>Nama</Th><Th>Role</Th><Th>Cabang</Th><Th>Login terakhir</Th><Th>Status</Th><Th>Aksi</Th></tr></thead>
                <tbody>
                    {users.rows.length === 0 && <tr><td colSpan={7} className="px-4 py-10 text-center text-[#8C8C8C]">Tidak ada akun yang cocok.</td></tr>}
                    {users.rows.map((u, i) => (
                        <tr key={u.id} className={zebra(i)}>
                            <td className="px-4 py-3 text-[#8C8C8C]">{(users.page - 1) * users.per + i + 1}</td>
                            <td className="px-4 py-3"><div className={`font-semibold ${u.is_active ? '' : 'text-[#8C8C8C]'}`}>{u.name}</div><div className="text-[11px] text-[#8C8C8C]">{u.email}</div></td>
                            <td className="px-4 py-3"><Badge tone={ROLE[u.role][1]}>{ROLE[u.role][0]}</Badge></td>
                            <td className={`px-4 py-3 ${u.role === 'cs' ? 'font-medium' : 'text-[#8C8C8C]'}`}>{u.role === 'cs' ? short(u.branch_name) : 'Semua cabang'}</td>
                            <td className="whitespace-nowrap px-4 py-3 text-[#5F5F5F]">{tgl(u.last_login_at)}</td>
                            <td className="px-4 py-3"><Badge tone={u.is_active ? 'green' : 'grey'}>{u.is_active ? 'Aktif' : 'Nonaktif'}</Badge></td>
                            <td className="px-4 py-3">
                                <div className="flex gap-2">
                                    <button onClick={() => setForm(u)} className="rounded-full border border-[#DADADA] px-3 py-1 text-[12px] font-semibold">Edit</button>
                                    <button onClick={() => setReset(u)} className="whitespace-nowrap rounded-full bg-[#FFF4D6] px-3 py-1 text-[12px] font-semibold text-[#B7791F]">Reset sandi</button>
                                </div>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
            <Pager total={users.total} page={users.page} per={users.per} noun="akun" />
            <p className="mt-6 text-[12px] text-[#8C8C8C]">Menu ini hanya untuk Admin. Owner tidak bisa melihat atau mengubah akun staf.</p>

            {form && <AkunForm akun={form === 'baru' ? null : form} branches={branches} onClose={() => setForm(null)} />}
            {reset && <ResetSandi akun={reset} onClose={() => setReset(null)} />}
        </PengaturanLayout>
    );
}

function SandiField({ value, onChange, error }: { value: string; onChange: (v: string) => void; error?: string }) {
    return (
        <Field label="Sandi" error={error} hint="Sampaikan langsung ke staf. Lupa sandi = Admin klik Reset sandi.">
            <div className="relative">
                <input className={`${inputCls} pr-20`} value={value} onChange={(e) => onChange(e.target.value)} />
                <button type="button" onClick={() => onChange(sandiAcak())} className="absolute right-4 top-3 text-[13px] text-[#8C8C8C] hover:text-pri">Acak</button>
            </div>
        </Field>
    );
}

function AkunForm({ akun, branches, onClose }: { akun: Akun | null; branches: Props['branches']; onClose: () => void }) {
    const { data, setData, post, put, processing, errors } = useForm({
        name: akun?.name ?? '', email: akun?.email ?? '', role: (akun?.role ?? 'cs') as Role,
        branch_id: akun?.branch_id ? String(akun.branch_id) : '', password: akun ? '' : sandiAcak(), is_active: akun ? !!akun.is_active : true,
    });
    const simpan = (e: React.FormEvent) => {
        e.preventDefault();
        const opt = { preserveScroll: true, onSuccess: onClose };
        akun ? put(`/pengaturan/akun/${akun.id}`, opt) : post('/pengaturan/akun', opt);
    };

    return (
        <Modal title={akun ? 'Edit akun' : 'Akun baru'} sub={akun ? akun.email : 'Staf login dengan email dan sandi ini'} onClose={onClose}>
            <form onSubmit={simpan} className="space-y-3">
                <Field label="Nama lengkap" error={errors.name}><input className={inputCls} value={data.name} onChange={(e) => setData('name', e.target.value)} /></Field>
                <Field label="Email" error={errors.email}><input type="email" className={inputCls} value={data.email} onChange={(e) => setData('email', e.target.value)} /></Field>
                <Field label="Role" error={errors.role} hint="CS: kasir, agenda, shift di 1 cabang. Admin & Owner: semua cabang.">
                    <div className="grid grid-cols-3 rounded-xl bg-[#F4F4F4] p-1">
                        {(['cs', 'admin', 'owner'] as const).map((r) => (
                            <button type="button" key={r} onClick={() => setData('role', r)} className={`rounded-lg py-2 text-[13px] font-semibold ${data.role === r ? 'bg-white text-pri shadow-sm' : 'text-[#5F5F5F]'}`}>{ROLE[r][0]}</button>
                        ))}
                    </div>
                </Field>
                <Field label="Cabang" error={errors.branch_id} hint="Wajib untuk CS. Data yang dilihat CS otomatis dibatasi ke cabang ini.">
                    <select className={`${inputCls} disabled:bg-[#F7F7F7]`} disabled={data.role !== 'cs'} value={data.role === 'cs' ? data.branch_id : ''} onChange={(e) => setData('branch_id', e.target.value)}>
                        <option value="">{data.role === 'cs' ? 'Pilih cabang' : 'Semua cabang'}</option>
                        {branches.map((b) => <option key={b.id} value={b.id}>{short(b.name)}</option>)}
                    </select>
                </Field>
                {!akun && <SandiField value={data.password} onChange={(v) => setData('password', v)} error={errors.password} />}
                <div className="flex items-center gap-3 border-t border-[#EEE] pt-4">
                    <span className="text-[13px] font-medium">Status</span>
                    <Toggle on={data.is_active} onChange={(v) => setData('is_active', v)} />
                    <span className="text-[13px]">{data.is_active ? 'Aktif, bisa login' : 'Nonaktif, tidak bisa login'}</span>
                </div>
                <div className="grid grid-cols-2 gap-3 pt-2">
                    <Btn type="button" tone="line" onClick={onClose}>Batal</Btn>
                    <Btn disabled={processing}>{akun ? 'Simpan perubahan' : 'Simpan akun'}</Btn>
                </div>
            </form>
        </Modal>
    );
}

function ResetSandi({ akun, onClose }: { akun: Akun; onClose: () => void }) {
    const { data, setData, post, processing, errors } = useForm({ password: sandiAcak() });
    return (
        <Modal title="Reset sandi" sub={`${akun.name} · ${akun.email}`} onClose={onClose}>
            <form onSubmit={(e) => { e.preventDefault(); post(`/pengaturan/akun/${akun.id}/reset`, { preserveScroll: true, onSuccess: onClose }); }} className="space-y-3">
                <SandiField value={data.password} onChange={(v) => setData('password', v)} error={errors.password} />
                <p className="text-[12px] text-[#8C8C8C]">Sandi lama langsung tidak berlaku dan staf ini akan keluar dari semua perangkat.</p>
                <div className="grid grid-cols-2 gap-3 pt-2">
                    <Btn type="button" tone="line" onClick={onClose}>Batal</Btn>
                    <Btn disabled={processing}>Simpan sandi</Btn>
                </div>
            </form>
        </Modal>
    );
}
