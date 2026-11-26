import { num } from '@/lib/format';

export type Varian = { id: number; durasi: number; price: number };
export type Grup = { id: number; name: string; produk: { id: number; name: string; stok: number; unit: string }[] };
export type Layanan = { id: number; name: string; kategori: string; variants: Varian[]; grup: Grup[] };
export type Produk = { id: number; name: string; sku: string; price: number; unit: string; stok: number };
export type Metode = { id: number; name: string; type: 'cash' | 'qris' | 'edc' | 'transfer' | 'point' };
export type Diskon = { id: number; name: string; type: 'percent' | 'nominal'; value: number };
export type Kas = { type: 'in' | 'out'; amount: number; note: string; created_at: string };
export type Shift = { id: number; opened_at: string; opening: number; cash_sales: number; cash_count: number; cash_in: number; cash_out: number; expected: number; movements: Kas[]; unpaid: { customer: string; total: number }[] };
export type Cust = { id: number; name: string; phone: string | null; memberId: string | null; points: number; lengkap: boolean; birthday: { variantId: number; treatment: string | null; until: string; claimed: boolean } | null };

// Diskon satu baris (atau transaksi) persis seperti yang dikirim ke server
export type Disc = { kind: 'none' | 'member' | 'birthday' | 'preset' | 'manual'; type_id?: number; mode?: 'percent' | 'nominal'; value?: number; reason?: string };
export type Line = {
    key: string; type: 'service' | 'product' | 'membership'; service?: Layanan; variant_id?: number; product_id?: number; name: string;
    qty: number; therapist_id: number | null; options: { group_id: number; product_id: number; label: string }[]; discount: Disc;
};
export type Bayar = { key: string; method_id: number; type: Metode['type']; name: string; amount: string; tendered: string };

export type Hasil = {
    lines: { type: string; name: string; qty: number; price: number; gross: number; discount: number; kind: string; net: number }[];
    subtotal: number; discount_total: number; service_percent: number; service_total: number; tax_percent: number; tax_total: number; price_mode: 'exclusive' | 'inclusive';
    grand_total: number; paid: number; remaining: number; change: number; points_earned: number; points_used: number; member: boolean; problems: string[];
};

export type Props = {
    cabang: { id: number; code: string; name: string } | null;   // null = Admin belum membuka shift (belum memilih cabang)
    branches: { id: number; name: string }[];   // pilihan cabang untuk Admin; kosong untuk CS
    shift: Shift | null; layanan: Layanan[]; produk: Produk[]; terapis: { id: number; name: string }[]; metode: Metode[]; diskon: Diskon[];
    member: { price: number; percent: number; birthdayVariant: number | null; varian: number[] };
    poin: { enabled: boolean; redeem_step: number; redeem_value: number };
    prefill: { customer_id: number; appointment_id: number | null; items: { variant_id: number; therapist_id: number; options: { group_id: number; product_id: number }[] }[] } | null;
};

export const digit = (s: string) => s.replace(/\D/g, '').replace(/^0+(?=\d)/, '');
export const uang = (s: string) => (s ? num(Number(s)) : '');

// "09.02" (WIB) dari waktu UTC DB
export const jamWib = (utc: string) => new Date(utc.replace(' ', 'T') + 'Z').toLocaleTimeString('id-ID', { timeZone: 'Asia/Jakarta', hour: '2-digit', minute: '2-digit', hour12: false }).replace(':', '.');

// POST JSON (pratinjau hitung) dengan token CSRF dari cookie XSRF-TOKEN
export const postJson = (url: string, body: unknown) => {
    const t = document.cookie.split('; ').find((c) => c.startsWith('XSRF-TOKEN='))?.slice(11) ?? '';
    return fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json', 'X-XSRF-TOKEN': decodeURIComponent(t) }, body: JSON.stringify(body) });
};

export const pesanPertama = (errors: Record<string, string | string[]>) => {
    const v = Object.values(errors)[0];

    return Array.isArray(v) ? v[0] : v;
};
