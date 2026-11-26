<?php

namespace App\Support;

use Illuminate\Support\Facades\DB;

// Catat tindakan sensitif ke audit_logs. $old/$new = isi sebelum/sesudah (array, boleh null).
class Audit
{
    public static function catat(?int $user, string $action, string $table, ?int $record, ?array $old = null, ?array $new = null): void
    {
        DB::insert('INSERT INTO audit_logs (user_id, action, table_name, record_id, old_values, new_values, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)',
            [$user, $action, $table, $record, $old === null ? null : json_encode($old), $new === null ? null : json_encode($new), now()->toDateTimeString()]);
    }
}
