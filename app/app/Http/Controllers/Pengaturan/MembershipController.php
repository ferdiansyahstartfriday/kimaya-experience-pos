<?php

namespace App\Http\Controllers\Pengaturan;

use App\Http\Controllers\Controller;
use App\Support\Setting;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;

// Magic Card (harga, diskon, treatment harga member, benefit ulang tahun) dan aturan Loyalty point, satu halaman satu simpan.
class MembershipController extends Controller
{
    public function index()
    {
        $variants = DB::select('SELECT v.id, v.service_id, v.name, v.duration_min FROM service_variants v WHERE v.is_active = 1 ORDER BY v.duration_min, v.id');
        $byService = collect($variants)->groupBy('service_id');
        $services = array_map(fn ($s) => (object) [...(array) $s, 'variants' => ($byService[$s->id] ?? collect())->values()], DB::select('SELECT id, name, is_active FROM services ORDER BY is_active DESC, name'));

        // selected: service_id => id varian yang dapat harga member (baris NULL diperluas jadi semua varian aktif)
        $selected = [];
        foreach (DB::select('SELECT service_id, variant_id FROM member_benefit_services') as $r) {
            $ids = $r->variant_id === null ? ($byService[$r->service_id] ?? collect())->pluck('id')->all() : [(int) $r->variant_id];
            $selected[$r->service_id] = array_values(array_unique([...($selected[$r->service_id] ?? []), ...$ids]));
        }

        $m = Setting::get('membership');
        if (! collect($variants)->contains('id', $m['birthday_variant_id'])) {
            $m['birthday_variant_id'] = null; // varian sudah dihapus/nonaktif: minta Admin memilih ulang
        }

        return Inertia::render('Pengaturan/Membership', [
            'services' => $services,
            'selected' => (object) $selected,
            'membership' => $m,
            'poin' => Setting::get('poin'),
        ]);
    }

    public function update(Request $request)
    {
        $d = $request->validate([
            'membership.price' => 'required|integer|min:0|max:100000000',
            'membership.discount_percent' => 'required|integer|min:1|max:100',
            'membership.birthday_variant_id' => 'nullable|exists:service_variants,id',
            'membership.birthday_months' => 'required|integer|min:1|max:12',
            'services' => 'array',
            'services.*.service_id' => 'required|exists:services,id|distinct',
            'services.*.variants' => 'nullable|array',
            'services.*.variants.*' => 'integer|distinct',
            'poin.enabled' => 'required|boolean',
            'poin.per_amount' => 'required|integer|min:1|max:10000000',
            'poin.min_transaction' => 'required|integer|min:0|max:100000000',
            'poin.redeem_step' => 'required|integer|min:1|max:1000000',
            'poin.redeem_value' => 'required|integer|min:1|max:100000000',
            'poin.earn_on_redeem' => 'required|boolean',
        ]);

        // tiap varian yang dicentang harus milik layanannya
        foreach ($d['services'] ?? [] as $i => $s) {
            $valid = DB::table('service_variants')->where('service_id', $s['service_id'])->whereIn('id', $s['variants'] ?? [])->count();
            if ($valid !== count($s['variants'] ?? [])) {
                throw ValidationException::withMessages(["services.$i.variants" => 'Varian tidak sesuai layanannya.']);
            }
        }

        DB::transaction(function () use ($d) {
            Setting::put('membership', $d['membership']);
            Setting::put('poin', $d['poin']);
            DB::delete('DELETE FROM member_benefit_services');
            foreach ($d['services'] ?? [] as $s) {
                $total = DB::table('service_variants')->where('service_id', $s['service_id'])->where('is_active', 1)->count();
                $pilih = $s['variants'] ?? null;
                // null atau semua varian aktif terpilih = satu baris "semua varian"; kosong = layanan tidak dicentang
                if ($pilih === [] ) {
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
