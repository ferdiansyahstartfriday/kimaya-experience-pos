<?php

namespace App\Http\Controllers\Pengaturan;

use App\Http\Controllers\Controller;
use App\Support\Cabang;
use App\Support\Member;
use App\Support\Setting;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;

// Magic Card + Loyalty point, satu halaman satu simpan. Harga, diskon, masa ulang tahun, dan poin berlaku semua cabang;
// treatment harga member dan treatment gratis ulang tahun diatur per cabang (layanan milik cabang), dipilih lewat ?cabang=.
class MembershipController extends Controller
{
    public function index(Request $request)
    {
        [$branches, $cabang] = Cabang::pilih($request);
        $variants = DB::select('SELECT v.id, v.service_id, v.name, v.duration_min FROM service_variants v JOIN services s ON s.id = v.service_id WHERE s.branch_id = ? AND v.is_active = 1 ORDER BY v.duration_min, v.id', [$cabang]);
        $byService = collect($variants)->groupBy('service_id');
        $services = array_map(fn ($s) => (object) [...(array) $s, 'variants' => ($byService[$s->id] ?? collect())->values()], DB::select('SELECT id, name, is_active FROM services WHERE branch_id = ? ORDER BY is_active DESC, name', [$cabang]));

        // selected: service_id => id varian yang dapat harga member (baris NULL diperluas jadi semua varian aktif)
        $selected = [];
        foreach (DB::select('SELECT m.service_id, m.variant_id FROM member_benefit_services m JOIN services s ON s.id = m.service_id WHERE s.branch_id = ?', [$cabang]) as $r) {
            $ids = $r->variant_id === null ? ($byService[$r->service_id] ?? collect())->pluck('id')->all() : [(int) $r->variant_id];
            $selected[$r->service_id] = array_values(array_unique([...($selected[$r->service_id] ?? []), ...$ids]));
        }

        $m = Setting::get('membership');
        $hadiah = Member::hadiahUltah($cabang);
        unset($m['birthday_variants']);
        // varian sudah dihapus/nonaktif: kosongkan supaya Admin memilih ulang
        $m['birthday_variant_id'] = collect($variants)->contains('id', $hadiah) ? $hadiah : null;

        return Inertia::render('Pengaturan/Membership', [
            'services' => $services,
            'selected' => (object) $selected,
            'membership' => $m,
            'poin' => Setting::get('poin'),
            'branches' => $branches,
            'cabang' => $cabang,
        ]);
    }

    public function update(Request $request)
    {
        $d = $request->validate([
            'branch_id' => ['required', 'integer', Rule::exists('branches', 'id')->where('kind', 'outlet')],
            'membership.price' => 'required|integer|min:0|max:100000000',
            'membership.discount_percent' => 'required|integer|min:1|max:100',
            'membership.birthday_variant_id' => 'nullable|integer',
            'membership.birthday_months' => 'required|integer|min:1|max:12',
            'services' => 'array',
            'services.*.service_id' => 'required|integer|distinct',
            'services.*.variants' => 'nullable|array',
            'services.*.variants.*' => 'integer|distinct',
            'poin.enabled' => 'required|boolean',
            'poin.per_amount' => 'required|integer|min:1|max:10000000',
            'poin.min_transaction' => 'required|integer|min:0|max:100000000',
            'poin.redeem_step' => 'required|integer|min:1|max:1000000',
            'poin.redeem_value' => 'required|integer|min:1|max:100000000',
            'poin.earn_on_redeem' => 'required|boolean',
        ]);
        $cabang = (int) $d['branch_id'];

        // layanan, varian, dan treatment ulang tahun harus milik cabang yang sedang diatur
        foreach ($d['services'] ?? [] as $i => $s) {
            if (! DB::table('services')->where(['id' => $s['service_id'], 'branch_id' => $cabang])->exists()) {
                throw ValidationException::withMessages(["services.$i.service_id" => 'Layanan ini bukan milik cabang yang dipilih.']);
            }
            $valid = DB::table('service_variants')->where('service_id', $s['service_id'])->whereIn('id', $s['variants'] ?? [])->count();
            if ($valid !== count($s['variants'] ?? [])) {
                throw ValidationException::withMessages(["services.$i.variants" => 'Varian tidak sesuai layanannya.']);
            }
        }
        $hadiah = $d['membership']['birthday_variant_id'] ?? null;
        if ($hadiah && ! DB::selectOne('SELECT 1 AS x FROM service_variants v JOIN services s ON s.id = v.service_id WHERE v.id = ? AND s.branch_id = ? AND v.is_active = 1', [$hadiah, $cabang])) {
            throw ValidationException::withMessages(['membership.birthday_variant_id' => 'Pilih treatment aktif milik cabang ini.']);
        }

        DB::transaction(function () use ($d, $cabang, $hadiah) {
            $peta = Setting::get('membership')['birthday_variants'];
            if ($hadiah) {
                $peta[$cabang] = (int) $hadiah;
            } else {
                unset($peta[$cabang]);
            }
            Setting::put('membership', [
                'price' => (int) $d['membership']['price'], 'discount_percent' => (int) $d['membership']['discount_percent'],
                'birthday_months' => (int) $d['membership']['birthday_months'], 'birthday_variants' => (object) $peta,
            ]);
            Setting::put('poin', $d['poin']);

            DB::delete('DELETE m FROM member_benefit_services m JOIN services s ON s.id = m.service_id WHERE s.branch_id = ?', [$cabang]);
            foreach ($d['services'] ?? [] as $s) {
                $total = DB::table('service_variants')->where('service_id', $s['service_id'])->where('is_active', 1)->count();
                $pilih = $s['variants'] ?? null;
                // null atau semua varian aktif terpilih = satu baris "semua varian"; kosong = layanan tidak dicentang
                if ($pilih === []) {
                    continue;
                }
                if ($pilih === null || count($pilih) >= $total) {
                    DB::insert('INSERT INTO member_benefit_services (service_id, variant_id) VALUES (?, NULL)', [$s['service_id']]);
                } else {
                    foreach ($pilih as $v) {
                        DB::insert('INSERT INTO member_benefit_services (service_id, variant_id) VALUES (?, ?)', [$s['service_id'], $v]);
                    }
                }
            }
        });

        return back();
    }
}
