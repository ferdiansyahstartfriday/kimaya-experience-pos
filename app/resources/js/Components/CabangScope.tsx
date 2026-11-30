import { Field } from './ui';

export type CabangOpt = { id: number; name: string };
export const shortName = (n: string) => n.replace(/^Kimaya Experience /, '');

// Pilihan "Semua cabang" atau "Cabang tertentu" + daftar centang. Dipakai Metode bayar dan Tipe diskon.
export default function CabangScope({ scope, ids, branches, error, onScope, onIds }: {
    scope: 'all' | 'some'; ids: number[]; branches: CabangOpt[]; error?: string;
    onScope: (s: 'all' | 'some') => void; onIds: (ids: number[]) => void;
}) {
    const toggle = (id: number) => onIds(ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id]);
    return (
        <>
            <Field label="Cabang berlaku" error={error}>
                <div className="flex w-fit rounded-xl bg-[#F4F4F4] p-1">
                    {([['all', 'Semua cabang'], ['some', 'Cabang tertentu']] as const).map(([v, l]) => (
                        <button type="button" key={v} onClick={() => onScope(v)} className={`rounded-lg px-5 py-2 text-[13px] font-semibold ${scope === v ? 'bg-white text-pri shadow-sm' : 'text-[#5F5F5F]'}`}>{l}</button>
                    ))}
                </div>
            </Field>
            {scope === 'some' && (
                <div className="mt-3 grid max-h-44 grid-cols-2 sm:grid-cols-3 gap-2 overflow-y-auto rounded-xl border border-[#E4E4E4] p-3">
                    {branches.map((b) => (
                        <label key={b.id} className="flex items-center gap-2 text-[13px]"><input type="checkbox" className="size-4 accent-[#2563EB]" checked={ids.includes(b.id)} onChange={() => toggle(b.id)} />{shortName(b.name)}</label>
                    ))}
                </div>
            )}
        </>
    );
}

// "Semua cabang" bila tanpa batasan; selain itu tiga nama pertama + "+N"
export const cabangLabel = (ids: number[] | null, branches: CabangOpt[]) => {
    if (!ids) return null;
    const nama = branches.filter((b) => ids.includes(b.id)).map((b) => shortName(b.name));
    return nama.slice(0, 3).join(', ') + (nama.length > 3 ? ` +${nama.length - 3}` : '');
};
