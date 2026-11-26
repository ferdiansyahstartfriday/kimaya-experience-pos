<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Pengaturan global berbentuk JSON per kunci (membership, poin, nanti template WA dan struk). Baca lewat App\Support\Setting.
        Schema::create('settings', function (Blueprint $t) {
            $t->string('key')->primary();
            $t->text('value');
        });

        // Treatment yang mendapat harga member. variant_id NULL = semua varian layanan itu (termasuk varian baru di kemudian hari).
        Schema::create('member_benefit_services', function (Blueprint $t) {
            $t->id();
            $t->foreignId('service_id')->constrained('services')->cascadeOnDelete();
            $t->foreignId('variant_id')->nullable()->constrained('service_variants')->cascadeOnDelete();
            $t->unique(['service_id', 'variant_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('member_benefit_services');
        Schema::dropIfExists('settings');
    }
};
