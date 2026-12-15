<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('parvietojumi', function (Blueprint $table) {
            $table->id();
            $table->foreignId('velosipeds_id')->constrained('velosipedi')->restrictOnDelete();
            $table->foreignId('no_punkta_id')->constrained('nomas_punkti')->restrictOnDelete();
            $table->foreignId('uz_punktu_id')->constrained('nomas_punkti')->restrictOnDelete();
            $table->timestamp('laiks')->useCurrent();
            $table->timestamps();
        });

        DB::statement('ALTER TABLE parvietojumi ADD CONSTRAINT parvietojumi_punkti_check CHECK (no_punkta_id <> uz_punktu_id)');
    }

    public function down(): void
    {
        Schema::dropIfExists('parvietojumi');
    }
};
