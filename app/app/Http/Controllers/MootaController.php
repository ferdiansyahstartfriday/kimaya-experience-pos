<?php

namespace App\Http\Controllers;

use App\Support\Moota;
use Illuminate\Http\Request;

// Endpoint publik untuk webhook Moota. Tanpa login dan tanpa CSRF; satu-satunya penjaga adalah tanda tangan HMAC.
class MootaController extends Controller
{
    public function webhook(Request $request)
    {
        if (! Moota::sahkan($request->getContent(), $request->header('Signature'))) {
            return response()->json(['message' => 'Tanda tangan tidak sah'], 401);
        }
        $data = $request->json()->all();
        [$baru, $cocok, $cek] = Moota::terimaSemua(array_is_list($data) ? $data : [$data]);

        return response()->json(['baru' => $baru, 'cocok' => $cocok, 'perlu_dicek' => $cek]);
    }
}
