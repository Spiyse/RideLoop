<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('nomas_punkti', function (Blueprint $table) {
            $table->id();
            $table->foreignId('pilseta_id')->constrained('pilsetas')->restrictOnDelete();
            $table->string('nosaukums', 100);
            $table->string('adrese', 200)->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('nomas_punkti');
    }
};
