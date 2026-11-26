<?php

// Satu-satunya peta izin: sidebar dan middleware `akses:<kunci>` membaca file ini.
// Urutan = urutan sidebar (keputusan user 24 Nov). Mengubah akses cukup di sini.
return [
    'menus' => [
        'beranda'    => ['label' => 'Beranda',    'path' => '/',           'roles' => ['cs', 'admin', 'owner']],
        'kasir'      => ['label' => 'Kasir',      'path' => '/kasir',      'roles' => ['cs']],
        'agenda'     => ['label' => 'Agenda',     'path' => '/agenda',     'roles' => ['cs', 'admin', 'owner']],
        'voucher'    => ['label' => 'Voucher',    'path' => '/voucher',    'roles' => ['cs', 'admin', 'owner']],
        'produk'     => ['label' => 'Produk',     'path' => '/produk',     'roles' => ['cs', 'admin', 'owner']],
        'customer'   => ['label' => 'Customer',   'path' => '/customer',   'roles' => ['cs', 'admin', 'owner']],
        'analitik'   => ['label' => 'Analitik',   'path' => '/analitik',   'roles' => ['cs', 'admin', 'owner']],
        'komisi'     => ['label' => 'Komisi',     'path' => '/komisi',     'roles' => ['admin', 'owner']],
        'pengaturan' => ['label' => 'Pengaturan', 'path' => '/pengaturan', 'roles' => ['admin', 'owner']],
    ],
];
