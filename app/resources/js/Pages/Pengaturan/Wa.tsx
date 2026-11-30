import { Head, useForm, usePage } from '@inertiajs/react';
import { useRef, useState } from 'react';
import { Btn } from '@/Components/ui';
import PengaturanLayout from '@/Layouts/PengaturanLayout';
import { tglSaja } from '@/lib/format';
import type { SharedProps } from '@/types';

type Template = { key: string; label: string; sub: string; vars: string[]; text: string };
type Props = { templates: Template[]; sample: Record<string, string>; updated: { at: string | null; by: string | null } };

// ganti {nama} dst dengan data contoh; placeholder yang tak dikenal dibiarkan apa adanya
const isi = (text: string, sample: Record<string, string>) => text.replace(/\{([^{}]*)\}/g, (m, k) => sample[k] ?? m);

export default function Wa({ templates, sample, updated }: Props) {
    const { can } = usePage<SharedProps>().props;
    const ubah = !!can.pengaturanUbah;
    const [aktif, setAktif] = useState(templates[0].key);
    const area = useRef<HTMLTextAreaElement>(null);
    const { data, setData, put, processing, errors, reset, recentlySuccessful } = useForm(Object.fromEntries(templates.map((t) => [t.key, t.text])));
    const t = templates.find((x) => x.key === aktif)!;
    const err = (errors as Record<string, string>)[aktif];
    const jam = new Date().toLocaleTimeString('id-ID', { timeZone: 'Asia/Jakarta', hour: '2-digit', minute: '2-digit' });

    // sisipkan placeholder di posisi kursor
    const sisip = (v: string) => {
        const el = area.current;
        const [a, b] = el ? [el.selectionStart, el.selectionEnd] : [data[aktif].length, data[aktif].length];
        setData(aktif, data[aktif].slice(0, a) + `{${v}}` + data[aktif].slice(b));
        requestAnimationFrame(() => { el?.focus(); el?.setSelectionRange(a + v.length + 2, a + v.length + 2); });
    };

    return (
        <PengaturanLayout title="Template WhatsApp" sub="Tombol Kirim WA membuka wa.me dengan pesan ini, CS tinggal tekan kirim.">
            <Head title="Template WhatsApp" />
            <form onSubmit={(e) => { e.preventDefault(); put('/pengaturan/wa', { preserveScroll: true }); }}>
                <div className="grid grid-cols-1 lg:grid-cols-[236px_1fr_284px] gap-6">
                    <div className="space-y-2">
                        {templates.map((x) => (
                            <button type="button" key={x.key} onClick={() => setAktif(x.key)} className={`block w-full rounded-2xl px-4 py-3 text-left ${aktif === x.key ? 'bg-pri-tint' : 'bg-[#F8F8F8]'}`}>
                                <div className={`text-[15px] font-semibold ${aktif === x.key ? 'text-pri' : ''}`}>{x.label}</div>
                                <div className="text-[12px] text-[#8C8C8C]">{x.sub}</div>
                            </button>
                        ))}
                    </div>

                    <div>
                        <div className="mb-1 text-[13px] font-medium">Isi pesan</div>
                        <textarea ref={area} readOnly={!ubah} rows={12} value={data[aktif]} onChange={(e) => setData(aktif, e.target.value)}
                            className={`w-full resize-none rounded-2xl border bg-white p-4 text-[14px] leading-6 outline-none focus:ring-2 focus:ring-pri/20 ${err ? 'border-[#E5483B]' : 'border-pri'}`} />
                        {err && <p className="mt-1 text-[12px] text-[#E5483B]">{err}</p>}
                        {ubah && (
                            <>
                                <div className="mt-3 text-[13px] text-[#5F5F5F]">Klik untuk sisipkan</div>
                                <div className="mt-2 flex flex-wrap gap-2">
                                    {t.vars.map((v) => <button type="button" key={v} onClick={() => sisip(v)} className="rounded-full bg-pri-tint px-4 py-1.5 text-[13px] font-medium text-pri">{`{${v}}`}</button>)}
                                </div>
                            </>
                        )}
                    </div>

                    <div>
                        <div className="mb-1 text-[13px] font-medium">Pratinjau</div>
                        <div className="overflow-hidden rounded-2xl bg-[#EAE0D5]">
                            <div className="flex items-center gap-3 bg-[#075E54] px-4 py-3 text-[14px] font-semibold text-white"><span className="size-8 rounded-full bg-white" />{sample.nama}</div>
                            <div className="min-h-[300px] p-3">
                                <div className="rounded-xl bg-[#DCF8C6] px-3 py-2 text-[12px] leading-[1.45]">
                                    <div className="whitespace-pre-wrap">{isi(data[aktif], sample)}</div>
                                    <div className="mt-1 text-right text-[10px] text-[#8C8C8C]">{jam}</div>
                                </div>
                            </div>
                        </div>
                        <div className="mt-2 text-[12px] text-[#8C8C8C]">Contoh data, bukan agenda sungguhan.</div>
                    </div>
                </div>

                <div className="mt-6 flex items-center justify-between border-t border-[#EEE] pt-5">
                    <div className="text-[13px] text-[#8C8C8C]">{updated.at ? `Diubah terakhir ${tglSaja(updated.at)} oleh ${updated.by}` : 'Belum pernah diubah, memakai teks bawaan'}</div>
                    {ubah && (
                        <div className="flex items-center gap-3">
                            {recentlySuccessful && <span className="text-[13px] font-medium text-[#2EAE74]">Tersimpan</span>}
                            <Btn type="button" tone="line" className="!w-40" onClick={() => reset()}>Batal</Btn>
                            <Btn disabled={processing} className="!w-48">Simpan template</Btn>
                        </div>
                    )}
                </div>
            </form>
        </PengaturanLayout>
    );
}
