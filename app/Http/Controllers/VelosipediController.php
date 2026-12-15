<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class VelosipediController extends Controller
{
    public function index(Request $request): Response
    {
        $filtri = $request->validate([
            'pilseta' => ['nullable', 'integer'],
            'no' => ['nullable', 'date'],
            'lidz' => ['nullable', 'date', 'after:no'],
        ]);

        $pilsetaId = $filtri['pilseta'] ?? null;

        $velosipedi = DB::table('velosipedi as v')
            ->leftJoin('nomas_punkti as np', 'np.id', '=', 'v.punkts_id')
            ->leftJoin('pilsetas as p', 'p.id', '=', 'np.pilseta_id')
            ->leftJoin('parvietojumi as pv', function ($join) {
                $join->on('pv.velosipeds_id', '=', 'v.id')->whereNull('pv.ierasanas_laiks');
            })
            ->leftJoin('nomas_punkti as mp', 'mp.id', '=', 'pv.uz_punktu_id')
            ->leftJoin('pilsetas as mpp', 'mpp.id', '=', 'mp.pilseta_id')
            ->select(
                'v.id', 'v.kods', 'v.statuss', 'v.punkts_id',
                'np.nosaukums as punkts', 'np.adrese', 'p.nosaukums as pilseta',
                'pv.uz_punktu_id as merka_punkts_id', 'mp.nosaukums as merkis', 'mpp.nosaukums as merka_pilseta',
            )
            ->when($pilsetaId, fn ($q) => $q->where(fn ($w) => $w->where('p.id', $pilsetaId)->orWhere('mpp.id', $pilsetaId)))
            ->orderBy('v.kods')
            ->get();

        $pieejami = null;
        if (! empty($filtri['no']) && ! empty($filtri['lidz'])) {
            $pieejami = collect(DB::select(
                'SELECT velosipeds_id FROM pieejamie_velosipedi(?, ?, ?)',
                [$pilsetaId, $filtri['no'], $filtri['lidz']],
            ))->pluck('velosipeds_id');
        }

        return Inertia::render('velosipedi', [
            'velosipedi' => $velosipedi,
            'pieejami' => $pieejami,
            'pilsetas' => DB::table('pilsetas')->orderBy('nosaukums')->get(['id', 'nosaukums']),
            'punkti' => self::punkti(),
            'filtri' => [
                'pilseta' => $pilsetaId,
                'no' => $filtri['no'] ?? null,
                'lidz' => $filtri['lidz'] ?? null,
            ],
        ]);
    }

    public static function punkti()
    {
        return DB::table('nomas_punkti as np')
            ->join('pilsetas as p', 'p.id', '=', 'np.pilseta_id')
            ->leftJoin('velosipedi as v', 'v.punkts_id', '=', 'np.id')
            ->select('np.id', 'np.nosaukums', 'np.adrese', 'np.ietilpiba', 'np.aktivs', 'p.id as pilseta_id', 'p.nosaukums as pilseta')
            ->selectRaw('count(v.id) as velosipedi')
            ->selectRaw("count(v.id) filter (where v.statuss = 'aktivs') as pieejami")
            ->selectRaw('(select count(*) from parvietojumi pv where pv.uz_punktu_id = np.id and pv.ierasanas_laiks is null) as ienak')
            ->groupBy('np.id', 'p.id')
            ->orderBy('p.nosaukums')
            ->orderBy('np.nosaukums')
            ->get();
    }
}
