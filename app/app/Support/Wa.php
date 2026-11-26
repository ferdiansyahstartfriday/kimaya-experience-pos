<?php

namespace App\Support;

// Pesan WhatsApp manual: isi dari template Pengaturan (Setting 'wa'), dibuka lewat wa.me, CS tinggal tekan kirim.
class Wa
{
    // {nama} dst diganti dari $data; placeholder tanpa data dibiarkan apa adanya
    public static function pesan(string $jenis, array $data): string
    {
        return preg_replace_callback('/\{([^{}]*)\}/', fn ($m) => $data[$m[1]] ?? $m[0], Setting::get('wa')[$jenis]);
    }

    // null bila customer tidak punya nomor HP
    public static function url(?string $phone, string $pesan): ?string
    {
        return $phone ? 'https://wa.me/'.$phone.'?text='.rawurlencode($pesan) : null;
    }
}
