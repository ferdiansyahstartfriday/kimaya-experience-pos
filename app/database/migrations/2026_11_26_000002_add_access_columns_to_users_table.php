<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $t) {
            $t->enum('role', ['cs', 'admin', 'owner'])->default('cs')->after('password');
            $t->foreignId('branch_id')->nullable()->after('role')->constrained('branches'); // wajib untuk cs
            $t->boolean('is_active')->default(true)->after('branch_id'); // nonaktif, bukan hapus (jejak transaksi)
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $t) {
            $t->dropConstrainedForeignId('branch_id');
            $t->dropColumn(['role', 'is_active']);
        });
    }
};
