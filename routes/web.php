<?php

use App\Http\Controllers\Admin\LietotajiController as AdminLietotaji;
use App\Http\Controllers\Admin\RezervacijasController as AdminRezervacijas;
use App\Http\Controllers\Admin\VelosipediController as AdminVelosipedi;
use App\Http\Controllers\ParvietojumiController;
use App\Http\Controllers\RezervacijasController;
use App\Http\Controllers\VelosipediController;
use Illuminate\Support\Facades\Route;

Route::redirect('/', '/velosipedi')->name('home');

Route::get('/velosipedi', [VelosipediController::class, 'index'])->name('velosipedi.index');
Route::redirect('/rides', '/velosipedi');

Route::middleware(['auth'])->group(function () {
    Route::redirect('dashboard', '/velosipedi')->name('dashboard');

    Route::get('/rezervacijas', [RezervacijasController::class, 'index'])->name('rezervacijas.index');
    Route::post('/rezervacijas', [RezervacijasController::class, 'store'])->name('rezervacijas.store');
    Route::patch('/rezervacijas/{id}/atcelt', [RezervacijasController::class, 'atcelt'])->name('rezervacijas.atcelt');
    Route::patch('/rezervacijas/{id}/panemt', [RezervacijasController::class, 'panemt'])->name('rezervacijas.panemt');
    Route::patch('/rezervacijas/{id}/atgriezt', [RezervacijasController::class, 'atgriezt'])->name('rezervacijas.atgriezt');

    Route::middleware('can:admin')->group(function () {
        Route::get('/parvietojumi', [ParvietojumiController::class, 'index'])->name('parvietojumi.index');
        Route::post('/parvietojumi', [ParvietojumiController::class, 'store'])->name('parvietojumi.store');
        Route::patch('/parvietojumi/{id}/ieradies', [ParvietojumiController::class, 'ieradies'])->name('parvietojumi.ieradies');

        Route::prefix('admin')->name('admin.')->group(function () {
            Route::get('/velosipedi', [AdminVelosipedi::class, 'index'])->name('velosipedi');
            Route::post('/velosipedi', [AdminVelosipedi::class, 'store'])->name('velosipedi.store');
            Route::patch('/velosipedi/{id}/statuss', [AdminVelosipedi::class, 'statuss'])->name('velosipedi.statuss');
            Route::patch('/punkti/{id}', [AdminVelosipedi::class, 'punkts'])->name('punkti.update');

            Route::get('/rezervacijas', [AdminRezervacijas::class, 'index'])->name('rezervacijas');
            Route::patch('/rezervacijas/{id}/atcelt', [AdminRezervacijas::class, 'atcelt'])->name('rezervacijas.atcelt');

            Route::get('/lietotaji', [AdminLietotaji::class, 'index'])->name('lietotaji');
            Route::get('/lietotaji/{id}', [AdminLietotaji::class, 'show'])->name('lietotaji.show');
            Route::patch('/lietotaji/{id}', [AdminLietotaji::class, 'update'])->name('lietotaji.update');
        });
    });
});

require __DIR__.'/settings.php';
