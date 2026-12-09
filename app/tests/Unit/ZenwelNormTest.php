<?php

namespace Tests\Unit;

use App\Support\Zenwel\Norm;
use PHPUnit\Framework\TestCase;

// Normalisasi nilai mentah CSV Zenwel: angka, tanggal (termasuk "Peb"), telepon, teks, agenda created.
class ZenwelNormTest extends TestCase
{
    public function test_uang(): void
    {
        $this->assertSame(290000, Norm::uang('290.000,00'));
        $this->assertSame(290000, Norm::uang('290000.00'));
        $this->assertSame(-13000, Norm::uang('-13000'));
        $this->assertSame(0, Norm::uang('-'));
        $this->assertSame(0, Norm::uang(null));
    }

    public function test_tanggal_dan_jam(): void
    {
        $this->assertSame('2026-02-01', Norm::tanggal('01 Peb 2026'));
        $this->assertSame('2026-12-09', Norm::tanggal('09 Des 2026 14:55'));
        $this->assertSame('2026-12-09', Norm::tanggal('2026-12-09 14:55:00'));
        $this->assertNull(Norm::tanggal('bukan tanggal'));
        $this->assertSame('14:55', Norm::jam('09 Des 2026 14:55'));
        $this->assertSame('2026-01-05 03:00:00', Norm::utc('2026-01-05', '10:00'));   // WIB -> UTC
    }

    public function test_telepon_teks_dan_created(): void
    {
        $this->assertSame('6281234567890', Norm::telp('0812-3456-7890'));
        $this->assertSame('6281234567890', Norm::telp('+62 812 3456 7890'));
        $this->assertNull(Norm::telp('123'));
        $this->assertSame('"Divine" Massage', Norm::teks('&ldquo;Divine&rdquo;  Massage'));
        $this->assertSame('2026-05-01 02:00:00', Norm::createdAgenda('2026-01-05 09:00:00'));   // "2026-01-05" = YYYY-DD-MM (hari 01, bulan 05) = 1 Mei
    }
}
