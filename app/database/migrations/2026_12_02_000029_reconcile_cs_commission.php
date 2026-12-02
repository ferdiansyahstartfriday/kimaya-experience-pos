<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

// Produksi menjalankan 000027 versi awal (5a67206): aturan CS di tabel cs_commission_rules, nilai komisi per template
// (cs_commission_type/value), dan scope commission_rules dipersempit ke service/product. 000027 lalu diubah ke model akhir:
// aturan Voucher & Magic Card di commission_rules (scope voucher/membership) + centang voucher_templates.cs_commission.
// Migrasi ini menyamakan DB lama ke model akhir tanpa membuang nilai; di DB yang sudah benar tidak mengubah apa pun.
return new class extends Migration
{
    public function up(): void
    {
        DB::statement("ALTER TABLE commission_rules MODIFY scope ENUM('service', 'product', 'membership', 'voucher') NOT NULL");

        $global = ['voucher' => null, 'membership' => null];
        if (Schema::hasTable('cs_commission_rules')) {
            foreach (DB::select('SELECT kind, type, value FROM cs_commission_rules') as $r) {
                $global[$r->kind] = $r;
            }
        }

        $lama = Schema::hasColumn('voucher_templates', 'cs_commission_type');
        if (! Schema::hasColumn('voucher_templates', 'cs_commission')) {
            Schema::table('voucher_templates', fn (Blueprint $t) => $t->boolean('cs_commission')->default(false)->after('sell_price'));
        }
        if ($lama) {
            // dulu: nilai sendiri di template, atau ikut aturan global voucher bila > 0. Kini: centang + satu aturan Voucher.
            $ikutGlobal = ($global['voucher']->value ?? 0) > 0;
            DB::update('UPDATE voucher_templates SET cs_commission = 1 WHERE sell_price IS NOT NULL AND ((cs_commission_type IS NOT NULL AND cs_commission_value > 0) OR ?)', [(int) $ikutGlobal]);
            if (! $ikutGlobal) {
                // ponytail: tanpa aturan global, nilai template pertama jadi aturan Voucher (model baru hanya punya satu nilai)
                $global['voucher'] = DB::selectOne('SELECT cs_commission_type AS type, cs_commission_value AS value FROM voucher_templates WHERE cs_commission_type IS NOT NULL AND cs_commission_value > 0 ORDER BY id LIMIT 1');
            }
            Schema::table('voucher_templates', fn (Blueprint $t) => $t->dropColumn(['cs_commission_type', 'cs_commission_value']));
        }

        // aturan global lama -> commission_rules (hanya bila belum ada aturan aktif cakupan itu)
        foreach ($global as $scope => $r) {
            $ada = DB::selectOne('SELECT 1 AS x FROM commission_rules WHERE scope = ? AND therapist_id IS NULL AND item_id IS NULL AND is_active = 1', [$scope]);
            if ($r && $r->value > 0 && ! $ada) {
                DB::insert('INSERT INTO commission_rules (scope, therapist_id, item_id, type, value, note, is_active, created_at, updated_at) VALUES (?, NULL, NULL, ?, ?, NULL, 1, NOW(), NOW())', [$scope, $r->type, (int) $r->value]);
            }
        }
        Schema::dropIfExists('cs_commission_rules');
    }

    // Penyamaan satu arah: skema akhir dikembalikan oleh down() milik 000027.
    public function down(): void {}
};
