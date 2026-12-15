<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Controllers\RezervacijasController as KlientuRezervacijas;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class RezervacijasController extends Controller
{
    public function index(Request $request): Response
    {
        $filtri = $request->validate([
            'statuss' => ['nullable', Rule::in(['rezerveta', 'aktiva', 'pabeigta', 'atcelta'])],
        ]);

        return Inertia::render('admin/rezervacijas', [
            'rezervacijas' => KlientuRezervacijas::vaicajums()
                ->when($filtri['statuss'] ?? null, fn ($q, $s) => $q->where('r.statuss', $s))
                ->limit(300)
                ->get(),
            'skaiti' => DB::table('rezervacijas')->select('statuss')->selectRaw('count(*) as skaits')->groupBy('statuss')->pluck('skaits', 'statuss'),
            'statuss' => $filtri['statuss'] ?? null,
        ]);
    }

    public function atcelt(int $id): RedirectResponse
    {
        $atjaunots = DB::table('rezervacijas')
            ->where('id', $id)
            ->where('statuss', 'rezerveta')
            ->update(['statuss' => 'atcelta', 'updated_at' => now()]);

        return $atjaunots
            ? $this->pazinot(back(), "Rezervācija #{$id} atcelta.")
            : back()->withErrors(['rezervacija' => 'Atcelt var tikai rezervācijas, kuras vēl nav sāktas.']);
    }
}
