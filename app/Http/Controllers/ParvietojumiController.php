<?php

namespace App\Http\Controllers;

use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class ParvietojumiController extends Controller
{
    public function index(): Response
    {
        $parvietojumi = DB::table('parvietojumi as pv')
            ->join('velosipedi as v', 'v.id', '=', 'pv.velosipeds_id')
            ->join('nomas_punkti as n', 'n.id', '=', 'pv.no_punkta_id')
            ->join('pilsetas as np', 'np.id', '=', 'n.pilseta_id')
            ->join('nomas_punkti as u', 'u.id', '=', 'pv.uz_punktu_id')
            ->join('pilsetas as up', 'up.id', '=', 'u.pilseta_id')
            ->select(
                'pv.id', 'pv.laiks', 'pv.ierasanas_laiks', 'pv.iemesls', 'pv.rezervacija_id',
                'v.kods as velosipeds',
                'n.nosaukums as no_punkts', 'np.nosaukums as no_pilseta',
                'u.nosaukums as uz_punktu', 'up.nosaukums as uz_pilsetu',
            )
            ->orderByRaw('pv.ierasanas_laiks is not null, pv.laiks desc')
            ->limit(50)
            ->get();

        $velosipedi = DB::table('velosipedi as v')
            ->join('nomas_punkti as np', 'np.id', '=', 'v.punkts_id')
            ->join('pilsetas as p', 'p.id', '=', 'np.pilseta_id')
            ->where('v.statuss', 'aktivs')
            ->select('v.id', 'v.kods', 'v.punkts_id', 'np.nosaukums as punkts', 'p.nosaukums as pilseta')
            ->orderBy('v.kods')
            ->get();

        return Inertia::render('parvietojumi', [
            'parvietojumi' => $parvietojumi,
            'velosipedi' => $velosipedi,
            'punkti' => VelosipediController::punkti(),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $dati = $request->validate([
            'velosipeds_id' => ['required', 'integer', 'exists:velosipedi,id'],
            'uz_punktu_id' => ['required', 'integer', 'exists:nomas_punkti,id'],
        ]);

        return DB::transaction(function () use ($dati) {
            $v = DB::table('velosipedi')->where('id', $dati['velosipeds_id'])->lockForUpdate()->first();
            $merkis = DB::table('nomas_punkti')->where('id', $dati['uz_punktu_id'])->lockForUpdate()->first();

            if ($v->statuss !== 'aktivs' || ! $v->punkts_id) {
                return back()->withErrors(['velosipeds_id' => "{$v->kods} pašlaik nav punktā, to nevar pārvietot."]);
            }
            if ($v->punkts_id === $merkis->id) {
                return back()->withErrors(['uz_punktu_id' => 'Velosipēds jau ir šajā punktā.']);
            }
            if (! $merkis->aktivs) {
                return back()->withErrors(['uz_punktu_id' => 'Mērķa punkts nav aktīvs.']);
            }

            $vietas = DB::table('velosipedi')->where('punkts_id', $merkis->id)->count()
                + DB::table('parvietojumi')->where('uz_punktu_id', $merkis->id)->whereNull('ierasanas_laiks')->count();
            if ($vietas >= $merkis->ietilpiba) {
                return back()->withErrors(['uz_punktu_id' => "{$merkis->nosaukums} ir pilns ({$merkis->ietilpiba} vietas)."]);
            }

            $nakama = DB::table('rezervacijas')
                ->where('velosipeds_id', $v->id)
                ->where('statuss', 'rezerveta')
                ->where('beigas', '>', now())
                ->orderBy('sakums')
                ->first();
            if ($nakama) {
                return back()->withErrors(['velosipeds_id' => "{$v->kods} ir rezervēts no ".substr($nakama->sakums, 0, 16).', to nevar aizvest.']);
            }

            DB::table('parvietojumi')->insert([
                'velosipeds_id' => $v->id,
                'no_punkta_id' => $v->punkts_id,
                'uz_punktu_id' => $merkis->id,
                'laiks' => now(),
                'iemesls' => 'parvadajums',
                'created_at' => now(),
                'updated_at' => now(),
            ]);
            DB::table('velosipedi')->where('id', $v->id)->update(['statuss' => 'transporta', 'punkts_id' => null, 'updated_at' => now()]);

            return $this->pazinot(back(), "{$v->kods} nosūtīts uz {$merkis->nosaukums}.");
        });
    }

    public function ieradies(int $id): RedirectResponse
    {
        return DB::transaction(function () use ($id) {
            $pv = DB::table('parvietojumi')->where('id', $id)->whereNull('ierasanas_laiks')->lockForUpdate()->first();
            abort_if(! $pv, 422, 'Šis pārvietojums jau ir pabeigts.');

            DB::table('parvietojumi')->where('id', $pv->id)->update(['ierasanas_laiks' => now(), 'updated_at' => now()]);
            DB::table('velosipedi')->where('id', $pv->velosipeds_id)->update(['statuss' => 'aktivs', 'punkts_id' => $pv->uz_punktu_id, 'updated_at' => now()]);

            return $this->pazinot(back(), 'Velosipēds pieņemts punktā.');
        });
    }
}
