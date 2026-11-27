<?php

// Satu-satunya peta izin: sidebar dan middleware `akses:<kunci>` membaca file ini.
// Urutan = urutan sidebar (keputusan user 24 Nov). Mengubah akses cukup di sini.
return [
    'menus' => [
        'beranda'    => ['label' => 'Beranda',    'path' => '/',           'roles' => ['cs', 'admin', 'owner']],
        'kasir'      => ['label' => 'Kasir',      'path' => '/kasir',      'roles' => ['cs', 'admin']],
        'agenda'     => ['label' => 'Agenda',     'path' => '/agenda',     'roles' => ['cs', 'admin', 'owner']],
        'voucher'    => ['label' => 'Voucher',    'path' => '/voucher',    'roles' => ['cs', 'admin', 'owner']],
        'produk'     => ['label' => 'Produk',     'path' => '/produk',     'roles' => ['cs', 'admin', 'owner']],
        'layanan'    => ['label' => 'Layanan',    'path' => '/layanan',    'roles' => ['admin', 'owner']],
        'terapis'    => ['label' => 'Terapis',    'path' => '/terapis',    'roles' => ['admin', 'owner']],
        'customer'   => ['label' => 'Customer',   'path' => '/customer',   'roles' => ['cs', 'admin', 'owner']],
        'analitik'   => ['label' => 'Analitik',   'path' => '/analitik',   'roles' => ['cs', 'admin', 'owner']],
        'komisi'     => ['label' => 'Komisi',     'path' => '/komisi',     'roles' => ['admin', 'owner']],
        'void'       => ['label' => 'Void',       'path' => '/void',       'roles' => ['admin', 'owner']],
        'pengaturan' => ['label' => 'Pengaturan', 'path' => '/pengaturan', 'roles' => ['admin', 'owner']],
    ],

    // Sub-menu Pengaturan = pengaturan umum saja (Layanan, Terapis, Void sudah jadi menu utama). Kunci = bagian URL: /pengaturan/<kunci>. Owner hanya melihat (lihat `abilities`).
    'pengaturan' => [
        'cabang'     => ['label' => 'Cabang & pajak',     'icon' => 'store',  'roles' => ['admin', 'owner']],
        'metode'     => ['label' => 'Metode bayar',       'icon' => 'card',   'roles' => ['admin', 'owner']],
        'akun'       => ['label' => 'Akun staf',          'icon' => 'user',   'roles' => ['admin']],
        'membership' => ['label' => 'Membership & poin',  'icon' => 'star',   'roles' => ['admin', 'owner']],
        'diskon'     => ['label' => 'Tipe diskon',        'icon' => 'tag',    'roles' => ['admin', 'owner']],
        'alasan'     => ['label' => 'Alasan pembatalan',  'icon' => 'close',  'roles' => ['admin', 'owner']],
        'wa'         => ['label' => 'Template WhatsApp',  'icon' => 'agenda', 'roles' => ['admin', 'owner']],
        'migrasi'    => ['label' => 'Migrasi Zenwel',     'icon' => 'arrow',  'roles' => ['admin']],
    ],

    // Izin aksi di luar menu. Dipakai middleware `akses:<kunci>` dan dikirim ke UI sebagai `can`.
    'abilities' => [
        'pengaturan_ubah' => ['admin'], // Owner hanya lihat
        'produk_ubah' => ['admin'],     // tambah/ubah/hapus produk; CS dan Owner hanya lihat
        'restock' => ['cs', 'admin'],   // CS hanya di cabangnya sendiri
        'opname' => ['admin'],
        'customer_ubah' => ['cs', 'admin'],  // tambah/ubah customer; Owner hanya lihat
        'customer_hapus' => ['admin'],       // hapus, gabung duplikat, sesuaikan poin
        'agenda_ubah' => ['cs', 'admin'],    // buat/ubah agenda, atur libur terapis; Owner hanya lihat
        'sale_ajukan' => ['cs', 'admin'],    // ajukan void/refund dari detail faktur (CS hanya di cabangnya)
        'sale_putuskan' => ['admin', 'owner'], // setujui/tolak void & refund, tandai refund selesai
        'voucher_lihat' => ['admin', 'owner'],  // tab Template dan Kode voucher; CS hanya Cek Voucher
        'voucher_kelola' => ['admin'],          // template, terbit gratis, batalkan kode
        'settlement_simpan' => ['cs'],          // simpan settlement cabangnya; Admin dan Owner hanya memantau
        'komisi_kelola' => ['admin'],           // tambah/ubah/hapus aturan komisi; Owner hanya lihat laporan
        'komisi_koreksi' => ['cs', 'admin'],    // ganti terapis / nilai komisi per baris faktur (CS hanya cabangnya)
    ],
];
