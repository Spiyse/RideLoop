<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('velosipedi', function (Blueprint $table) {
            $table->id();
            $table->string('kods', 20)->unique();
            $table->string('statuss', 20)->default('aktivs');
            $table->foreignId('punkts_id')->constrained('nomas_punkti')->restrictOnDelete();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('velosipedi');
    }
};
