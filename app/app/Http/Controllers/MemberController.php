<?php

namespace App\Http\Controllers;

use App\Support\Etalase;
use App\Support\Member;
use App\Support\Phone;
use App\Support\Poin;
use App\Support\Setting;
use App\Support\Toko;
use Illuminate\Database\QueryException;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Laravel\Socialite\Facades\Socialite;

// Akun member di etalase: masuk (email atau HP + sandi, atau Google) dan halaman Beranda member.
// Akun hanya kunci masuk; semua datanya dibaca dari customer yang sama dengan POS (poin, voucher, pesanan).
// Tanpa OTP: akun baru atau Google dihubungkan ke customer lama hanya bila nomor HP DAN tanggal lahir cocok dengan data POS.
class MemberController extends Controller
{
    private function halaman(string $mode)
    {
        return Inertia::render('Etalase/Member/Akses', [
            'mode' => $mode,
            'google' => (bool) config('services.google.client_id'),
            'tamu' => session('member_google'),
            'waCs' => Phone::normalize(Toko::atur()['wa_cs']),
        ]);
    }

    public function masuk()
    {
        return session()->has('member_customer_id') ? redirect(Etalase::base().'/member') : $this->halaman('masuk');
    }

    public function daftarForm()
    {
        return $this->halaman('daftar');
    }

    // Isian "login" boleh email atau nomor HP. Pesan salah dibuat satu untuk semua sebab supaya tidak membocorkan akun mana yang ada.
    public function login(Request $request)
    {
        $d = $request->validate(['login' => 'required|string|max:100', 'password' => 'required|string|max:200']);
        $a = str_contains($d['login'], '@')
            ? DB::selectOne('SELECT * FROM member_accounts WHERE email = ?', [trim($d['login'])])
            : DB::selectOne('SELECT a.* FROM member_accounts a JOIN customers c ON c.id = a.customer_id WHERE c.phone = ?', [Phone::normalize($d['login'])]);
        if (! $a || ! $a->password || ! Hash::check($d['password'], $a->password)) {
            return back()->withErrors(['login' => 'Email/nomor HP atau sandi salah. Bila dulu mendaftar lewat Google, masuklah dengan tombol Google.'])->onlyInput('login');
        }

        return $this->masukkan($request, (int) $a->customer_id);
    }

    public function daftar(Request $request)
    {
        $request->merge(['email' => strtolower(trim((string) $request->input('email')))]);
        $d = $request->validate([
            'name' => 'required|string|max:100', 'email' => 'required|email|max:190|unique:member_accounts,email', 'phone' => 'required|string|max:20',
            'birth_date' => 'required|date_format:Y-m-d|before:today', 'password' => 'required|string|min:8|max:100',
        ]);

        return $this->masukkan($request, $this->hubungkan(trim($d['name']), $d['phone'], $d['birth_date'], $d['email'], Hash::make($d['password']), null));
    }

    // ---- Google

    public function google()
    {
        abort_unless(config('services.google.client_id'), 404);

        return Socialite::driver('google')->redirectUrl(Etalase::url('/member/google/callback'))->with(['prompt' => 'select_account'])->redirect();
    }

    public function googleCallback(Request $request)
    {
        abort_unless(config('services.google.client_id'), 404);
        $gagal = fn () => redirect(Etalase::base().'/member/masuk')->withErrors(['login' => 'Masuk dengan Google gagal atau dibatalkan. Silakan coba lagi.']);
        if ($request->has('error')) {
            return $gagal();
        }
        try {
            $g = Socialite::driver('google')->redirectUrl(Etalase::url('/member/google/callback'))->user();
        } catch (\Throwable) {
            return $gagal();
        }
        $email = strtolower((string) $g->getEmail());
        if (! $email || ! ($g->user['email_verified'] ?? false)) {
            return $gagal();   // email Google yang belum terverifikasi tidak boleh dipakai mencocokkan akun
        }

        $a = DB::selectOne('SELECT * FROM member_accounts WHERE google_id = ? OR email = ?', [$g->getId(), $email]);
        if ($a) {
            $a->google_id ?: DB::update('UPDATE member_accounts SET google_id = ?, updated_at = NOW() WHERE id = ?', [$g->getId(), $a->id]);

            return $this->masukkan($request, (int) $a->customer_id);
        }
        // belum punya akun: minta nomor HP + tanggal lahir untuk dihubungkan ke data customer
        session(['member_google' => ['id' => $g->getId(), 'email' => $email, 'name' => (string) $g->getName()]]);

        return redirect(Etalase::base().'/member/lengkapi');
    }

    public function lengkapiForm()
    {
        return session()->has('member_google') ? $this->halaman('lengkapi') : redirect(Etalase::base().'/member/masuk');
    }

    public function lengkapi(Request $request)
    {
        $g = session('member_google');
        abort_unless($g, 404);
        $d = $request->validate(['phone' => 'required|string|max:20', 'birth_date' => 'required|date_format:Y-m-d|before:today']);
        $id = $this->hubungkan($g['name'] ?: $g['email'], $d['phone'], $d['birth_date'], $g['email'], null, $g['id']);
        session()->forget('member_google');

        return $this->masukkan($request, $id);
    }

    public function keluar(Request $request)
    {
        $request->session()->forget(['member_customer_id', 'member_nama', 'member_google']);   // hanya sesi member; login staf (kalau ada) tidak ikut keluar

        return redirect(Etalase::base() ?: '/');
    }

    // ---- Beranda member

    public function beranda(Request $request)
    {
        $c = $request->attributes->get('customer');
        $poin = Setting::get('poin');
        $member = (bool) $c->member_id;
        $hari = Member::hariIni()->toDateString();

        $saldo = $member ? Poin::saldo($c->id) : 0;
        $step = max(1, (int) $poin['redeem_step']);

        return Inertia::render('Etalase/Member/Beranda', [
            'c' => ['name' => $c->name, 'phone' => $c->phone, 'memberId' => $c->member_id, 'since' => $c->member_since],
            'poin' => [
                'aktif' => $member && $poin['enabled'], 'saldo' => $saldo, 'step' => $step, 'nilai' => (int) $poin['redeem_value'],
                'bisaDitukar' => intdiv($saldo, $step) * (int) $poin['redeem_value'], 'kurang' => $step - $saldo % $step,
                'perAmount' => (int) $poin['per_amount'], 'minTransaksi' => (int) $poin['min_transaction'],
            ],
            'riwayatPoin' => $member ? DB::select('SELECT type, points, note, created_at FROM point_ledger WHERE customer_id = ? ORDER BY id DESC LIMIT 50', [$c->id]) : [],
            // kode voucher milik customer: dibeli kasir/online (recipient_phone = nomor pembeli) atau diberi gratis; kedaluwarsa dihitung dari tanggal
            'voucher' => array_map(fn ($v) => [...(array) $v, 'state' => $v->status === 'used' ? 'dipakai' : ($v->expires_on < $hari ? 'kedaluwarsa' : 'aktif')],
                DB::select("SELECT code, name, expires_on, status FROM voucher_codes WHERE (customer_id = ? OR recipient_phone = ?) AND status <> 'cancelled'
                    ORDER BY (status = 'active' AND expires_on >= ?) DESC, expires_on DESC LIMIT 50", [$c->id, $c->phone, $hari])),
            'ultah' => $member ? $this->ultah($c) : null,
            // pesanan online: lewat customer (setelah Magic Card aktif) atau nomor HP pembeli; tombol faktur memakai token pesanan
            'pesanan' => DB::select('SELECT order_no, status, payable_total, token, created_at FROM shop_orders WHERE customer_id = ? OR buyer_phone = ? ORDER BY id DESC LIMIT 20', [$c->id, $c->phone]),
            'waCs' => Phone::normalize(Toko::atur()['wa_cs']),
        ]);
    }

    // Status benefit ulang tahun: sedang berlaku / sudah diklaim / belum waktunya, plus treatment gratisnya per cabang
    private function ultah(object $c): array
    {
        $j = Member::jendela($c->birth_date);
        $pilihan = Setting::get('membership')['birthday_variants'];
        $treatment = $pilihan ? DB::select("SELECT b.name AS cabang, CONCAT(s.name, ' ', v.duration_min, ' menit') AS nama FROM service_variants v JOIN services s ON s.id = v.service_id JOIN branches b ON b.id = s.branch_id
            WHERE v.id IN (".implode(',', array_fill(0, count($pilihan), '?')).') AND v.is_active = 1 ORDER BY b.name', array_values($pilihan)) : [];

        return [
            'berlaku' => $j !== null, 'sampai' => $j['until'] ?? null, 'treatment' => $treatment,
            'diklaim' => $j !== null && DB::table('birthday_claims')->where(['customer_id' => $c->id, 'year' => $j['year']])->exists(),
            'adaTanggalLahir' => $c->birth_date !== null,
        ];
    }

    // ---- bersama

    private function masukkan(Request $request, int $customer)
    {
        $request->session()->regenerate();   // sesi baru setelah login, mencegah session fixation
        $request->session()->put(['member_customer_id' => $customer, 'member_nama' => DB::table('customers')->where('id', $customer)->value('name')]);

        return redirect(Etalase::base().'/member');
    }

    // Membuat akun dan menghubungkannya ke customer. Nomor HP sudah ada di POS: wajib tanggal lahir cocok (tanpa OTP, inilah satu-satunya
    // bukti kepemilikan nomor), dan satu customer hanya satu akun. Nomor belum ada: customer baru dibuat. Salah tanggal lahir dibatasi
    // 5x per nomor per 15 menit supaya tanggal lahir tidak bisa ditebak berulang.
    private function hubungkan(string $nama, string $hpIsi, string $lahir, string $email, ?string $sandi, ?string $googleId): int
    {
        $hp = Phone::normalize($hpIsi) ?? throw ValidationException::withMessages(['phone' => 'Nomor HP tidak valid.']);
        $kunci = 'member-hubung:'.$hp;
        if (RateLimiter::tooManyAttempts($kunci, 5)) {
            throw ValidationException::withMessages(['phone' => 'Terlalu banyak percobaan untuk nomor ini. Coba lagi beberapa menit lagi atau hubungi CS.']);
        }

        $c = DB::selectOne('SELECT id, birth_date FROM customers WHERE phone = ?', [$hp]);
        if ($c) {
            if (DB::table('member_accounts')->where('customer_id', $c->id)->exists()) {
                throw ValidationException::withMessages(['phone' => 'Nomor HP ini sudah punya akun. Silakan masuk, atau hubungi CS bila lupa sandi.']);
            }
            if (! $c->birth_date) {
                throw ValidationException::withMessages(['birth_date' => 'Data Anda di Kimaya belum memuat tanggal lahir, jadi belum bisa dicocokkan. Hubungi CS untuk melengkapinya.']);
            }
            if ($c->birth_date !== $lahir) {
                RateLimiter::hit($kunci, 900);   // di luar transaksi: cache bisa berupa tabel database
                throw ValidationException::withMessages(['birth_date' => 'Nomor HP dan tanggal lahir tidak cocok dengan data kami.']);
            }
        }

        try {
            return DB::transaction(function () use ($c, $nama, $hp, $lahir, $email, $sandi, $googleId) {
                $id = $c->id ?? DB::table('customers')->insertGetId(['name' => $nama, 'phone' => $hp, 'birth_date' => $lahir, 'created_at' => now(), 'updated_at' => now()]);
                DB::update('UPDATE customers SET email = COALESCE(email, ?) WHERE id = ?', [$email, $id]);   // melengkapi data CS, tidak menimpa
                DB::insert('INSERT INTO member_accounts (customer_id, email, password, google_id, created_at, updated_at) VALUES (?, ?, ?, ?, NOW(), NOW())', [$id, $email, $sandi, $googleId]);

                return (int) $id;
            });
        } catch (QueryException) {
            throw ValidationException::withMessages(['phone' => 'Nomor HP atau email ini sudah terdaftar. Silakan masuk.']);
        }
    }
}
