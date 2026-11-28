import { Head, Link } from '@inertiajs/react';
import { rp } from '@/lib/format';
import EtalaseLayout, { useBase } from './Layout';

type P = { id: number; name: string; category: string | null; images: string | null; dari: number; normal: number | null; varian: number };
type C = { id: number; code: string; name: string };

const LANGKAH = [
    ['Pilih voucher', 'Tentukan cabang, treatment, dan durasi.'],
    ['Bayar transfer', 'Transfer bank, pembayaran dikenali otomatis.'],
    ['Terima kode', 'Langsung tampil di halaman pesanan dan bisa diunduh PDF.'],
];

// Persen hemat dibulatkan ke bawah, hanya bila ada harga coret
const hemat = (normal: number | null, jual: number) => (normal && normal > jual ? Math.floor(((normal - jual) / normal) * 100) : 0);

// Tampilan meniru order.kimayaexperience.com: hero teks + foto berbingkai lengkung, lalu daftar voucher per cabang.
export default function Katalog({ products, cabangs, cabang }: { products: P[]; cabangs: C[]; cabang: C | null }) {
    const base = useBase();
    return (
        <EtalaseLayout penuh>
            <Head title="Voucher Treatment Kimaya" />

            <section className="mx-auto grid max-w-6xl items-center gap-10 px-4 pb-16 pt-10 sm:px-6 md:grid-cols-[1.1fr_0.9fr] md:gap-14 md:pb-24 md:pt-16">
                <div>
                    <h1 className="font-display text-[2.6rem] font-medium leading-[1.05] tracking-[-0.01em] text-balance sm:text-6xl">Voucher treatment Kimaya</h1>
                    <p className="mt-5 max-w-md text-[16px] leading-relaxed text-[#5F5F5F]">Untuk diri sendiri atau sebagai hadiah. Bayar lewat transfer bank, kode voucher langsung muncul di halaman pesanan.</p>
                    <a href="#voucher" className="mt-8 inline-flex items-center gap-2 rounded-full bg-pri px-6 py-3 text-[14px] font-medium text-white transition hover:opacity-90">
                        Pilih voucher
                        <svg aria-hidden viewBox="0 0 20 20" className="size-4"><path d="M10 4v11m-4-4 4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
                    </a>
                    <ol className="mt-12 grid gap-5 border-t border-[#E9E9E9] pt-8 sm:grid-cols-3 sm:gap-6">
                        {LANGKAH.map(([judul, isi], i) => (
                            <li key={judul}>
                                <span className="font-display text-[24px] text-[#C8C8C8]">{i + 1}</span>
                                <p className="mt-1 text-[14px] font-semibold">{judul}</p>
                                <p className="mt-1 text-[14px] leading-relaxed text-[#8C8C8C]">{isi}</p>
                            </li>
                        ))}
                    </ol>
                </div>
                <div className="order-first md:order-none">
                    {/* bingkai lengkung mengikuti lengkung pintu interior Kimaya */}
                    <div className="mx-auto aspect-[4/3] w-full overflow-hidden rounded-[2rem] bg-[#F6F6F6] md:aspect-[4/5] md:max-w-md md:rounded-b-3xl md:rounded-t-full">
                        <img src="/images/Hero_Image_Kimaya.webp" alt="Interior Kimaya Experience" fetchPriority="high" className="size-full object-cover object-[50%_60%]" />
                    </div>
                </div>
            </section>

            <section id="voucher" className="scroll-mt-20 border-t border-[#E9E9E9] bg-[#F6F6F6]/60">
                <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 md:py-20">
                    <div className="flex flex-wrap items-end justify-between gap-3">
                        <h2 className="font-display text-[30px] font-medium sm:text-[36px]">Pilih voucher</h2>
                        {products.length > 0 && <p className="text-[14px] text-[#8C8C8C]">{products.length} voucher tersedia{cabang && cabangs.length === 1 ? ` di ${cabang.name}` : ''}</p>}
                    </div>

                    {cabangs.length > 1 && (
                        <div className="mt-6 flex flex-wrap gap-2">
                            {cabangs.map((c) => (
                                <Link key={c.id} href={`${base || '/'}?c=${c.code}#voucher`} preserveScroll className={`rounded-full px-4 py-2 text-[14px] font-medium ${cabang?.id === c.id ? 'bg-pri text-white' : 'border border-[#DADADA] bg-white'}`}>{c.name}</Link>
                            ))}
                        </div>
                    )}

                    {cabangs.length === 0 || (cabang && products.length === 0)
                        ? <p className="mt-8 rounded-2xl bg-white px-4 py-16 text-center text-[14px] text-[#8C8C8C]">Belum ada voucher yang tersedia. Cek lagi nanti, ya.</p>
                        : !cabang
                          ? <p className="mt-8 rounded-2xl bg-white px-4 py-16 text-center text-[14px] text-[#8C8C8C]">Pilih cabang di atas untuk melihat vouchernya.</p>
                          : (
                              <div className="mt-10 grid grid-cols-1 gap-x-6 gap-y-12 min-[480px]:grid-cols-2 lg:grid-cols-3">
                                  {products.map((p) => {
                                      const cover = p.images ? (JSON.parse(p.images) as string[])[0] : null;
                                      const off = hemat(p.normal, p.dari);
                                      return (
                                          <div key={p.id} className="flex flex-col">
                                              <Link href={`${base}/produk/${p.id}`} className="group block">
                                                  <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-pri-tint">
                                                      {cover
                                                          ? <img src={cover} alt={p.name} loading="lazy" className="size-full object-cover transition duration-700 ease-out group-hover:scale-[1.04]" />
                                                          : <div className="grid size-full place-items-center font-display text-[22px] text-pri">Kimaya</div>}
                                                      {off > 0 && <span className="absolute left-3 top-3 rounded-full bg-white px-2.5 py-1 text-[12px] font-semibold shadow-sm">Hemat {off}%</span>}
                                                  </div>
                                                  <h3 className="mt-4 font-display text-[20px] leading-snug group-hover:underline group-hover:decoration-1 group-hover:underline-offset-4">{p.name}</h3>
                                                  {p.category && <p className="mt-0.5 text-[14px] text-[#8C8C8C]">{p.category}</p>}
                                              </Link>
                                              <div className="mt-auto flex items-center justify-between gap-3 pt-3">
                                                  <p className="min-w-0 text-[14px]">
                                                      {p.varian > 1 && <span className="text-[#8C8C8C]">Mulai </span>}
                                                      <span className="font-semibold">{rp(p.dari)}</span>
                                                      {off > 0 && <span className="ms-2 text-[#ABABAB] line-through">{rp(p.normal!)}</span>}
                                                  </p>
                                                  <Link href={`${base}/produk/${p.id}`} className="shrink-0 rounded-full border border-pri px-4 py-2 text-[14px] font-medium transition hover:bg-pri hover:text-white">Pilih</Link>
                                              </div>
                                          </div>
                                      );
                                  })}
                              </div>
                          )}
                </div>
            </section>
        </EtalaseLayout>
    );
}
