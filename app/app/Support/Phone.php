<?php

namespace App\Support;

// Normalisasi nomor HP ke format 62xxxxxxxxxx. Tanpa "+": 0812 / 812 dianggap Indonesia. Diawali "+" (atau diawali kode negara selain 0/8) dibiarkan apa adanya.
class Phone
{
    // Mengembalikan null bila bukan nomor yang masuk akal (9 s.d. 15 digit, standar E.164).
    public static function normalize(?string $input): ?string
    {
        $plus = str_starts_with(ltrim((string) $input), '+');   // "+kode negara" = sudah internasional, jangan ditebak
        $d = preg_replace('/\D+/', '', (string) $input);
        if ($d === '') {
            return null;
        }
        if ($plus) {
            $d = preg_replace('/^620/', '62', $d);   // "+62 0812..." -> 62812...
        } elseif (str_starts_with($d, '0')) {
            $d = '62'.substr($d, 1);          // 0812... -> 62812...
        } elseif (str_starts_with($d, '8')) {
            $d = '62'.$d;                     // 812... (setelah +62 dipisah) -> 62812...
        }

        return strlen($d) >= 9 && strlen($d) <= 15 ? $d : null;
    }
}
