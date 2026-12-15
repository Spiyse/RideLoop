<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('rezervacijas', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained('users')->restrictOnDelete();
            $table->foreignId('velosipeds_id')->constrained('velosipedi')->restrictOnDelete();
            $table->foreignId('sakuma_punkts_id')->constrained('nomas_punkti')->restrictOnDelete();
            $table->foreignId('beigu_punkts_id')->nullable()->constrained('nomas_punkti')->restrictOnDelete();
            $table->timestamp('sakums');
            $table->timestamp('beigas');
            $table->timestamps();
        });

        DB::statement('ALTER TABLE rezervacijas ADD CONSTRAINT rezervacijas_laiks_check CHECK (beigas > sakums)');
    }

    public function down(): void
    {
        Schema::dropIfExists('rezervacijas');
    }
};
