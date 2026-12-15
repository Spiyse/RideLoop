<?php

namespace App\Http\Controllers;

use Illuminate\Database\Query\Builder;
use Illuminate\Database\QueryException;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class RezervacijasController extends Controller
{
    public static function vaicajums(): Builder
    {
        return DB::table('rezervacijas as r')
            ->join('users as u', 'u.id', '=', 'r.user_id')
            ->join('velosipedi as v', 'v.id', '=', 'r.velosipeds_id')
            ->join('nomas_punkti as s', 's.id', '=', 'r.sakuma_punkts_id')
            ->join('pilsetas as sp', 'sp.id', '=', 's.pilseta_id')
            ->join('nomas_punkti as pl', 'pl.id', '=', 'r.planotais_beigu_punkts_id')
            ->join('pilsetas as plp', 'plp.id', '=', 'pl.pilseta_id')
            ->leftJoin('nomas_punkti as b', 'b.id', '=', 'r.beigu_punkts_id')
            ->leftJoin('pilsetas as bp', 'bp.id', '=', 'b.pilseta_id')
            ->select(
                'r.id', 'r.statuss', 'r.sakums', 'r.beigas', 'r.planotais_beigu_punkts_id',
                'u.id as user_id', 'u.name as klients',
                'v.kods as velosipeds',
                's.nosaukums as sakuma_punkts', 'sp.nosaukums as sakuma_pilseta',
                'pl.nosaukums as planotais_punkts', 'plp.nosaukums as planota_pilseta',
                'b.nosaukums as beigu_punkts', 'bp.nosaukums as beigu_pilseta',
            )
            ->orderByDesc('r.sakums');
    }

    public function index(Request $request): Response
    {
        $rezervacijas = self::vaicajums()->where('r.user_id', $request->user()->id)->get();

        return Inertia::render('rezervacijas', [
            'rezervacijas' => $rezervacijas,
            'punkti' => VelosipediController::punkti()->where('aktivs', true)->values(),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $dati = $request->validate([
            'velosipeds_id' => ['required', 'integer', 'exists:velosipedi,id'],
            'beigu_punkts_id' => ['required', 'integer', 'exists:nomas_punkti,id'],
            'sakums' => ['required', 'date', 'after_or_equal:now'],
            'beigas' => ['required', 'date', 'after:sakums'],
        ], [
            'sakums.after_or_equal' => 'Sākuma laiks nevar būt pagātnē.',
            'beigas.after' => 'Beigām jābūt pēc sākuma.',
        ]);

        $velosipeds = DB::table('velosipedi')->find($dati['velosipeds_id']);
        if ($velosipeds->statuss !== 'aktivs' || ! $velosipeds->punkts_id) {
            return back()->withErrors(['velosipeds_id' => 'Šis velosipēds pašlaik nav pieejams rezervācijai.']);
        }

        if (! DB::table('nomas_punkti')->where('id', $dati['beigu_punkts_id'])->where('aktivs', true)->exists()) {
            return back()->withErrors(['beigu_punkts_id' => 'Šis nomas punkts nav aktīvs.']);
        }

        try {
            DB::transaction(fn () => DB::table('rezervacijas')->insert([
                'user_id' => $request->user()->id,
                'velosipeds_id' => $velosipeds->id,
                'sakuma_punkts_id' => $velosipeds->punkts_id,
                'planotais_beigu_punkts_id' => $dati['beigu_punkts_id'],
                'sakums' => $dati['sakums'],
                'beigas' => $dati['beigas'],
                'statuss' => 'rezerveta',
                'created_at' => now(),
                'updated_at' => now(),
            ]));
        } catch (QueryException $e) {
            if ($e->getCode() === '23P01') {
                return back()->withErrors(['sakums' => "{$velosipeds->kods} šajā laikā jau ir rezervēts. Izvēlies citu laiku vai velosipēdu."]);
            }
            throw $e;
        }

        return $this->pazinot(redirect()->route('rezervacijas.index'), "{$velosipeds->kods} rezervēts.");
    }

    public function atcelt(Request $request, int $id): RedirectResponse
    {
        $atjaunots = DB::table('rezervacijas')
            ->where('id', $id)
            ->where('user_id', $request->user()->id)
            ->where('statuss', 'rezerveta')
            ->update(['statuss' => 'atcelta', 'updated_at' => now()]);

        return $atjaunots
            ? $this->pazinot(back(), 'Rezervācija atcelta.')
            : back()->withErrors(['rezervacija' => 'Šo rezervāciju vairs nevar atcelt.']);
    }

    public function panemt(Request $request, int $id): RedirectResponse
    {
        return DB::transaction(function () use ($request, $id) {
            $r = $this->manaRezervacija($request, $id, 'rezerveta');
            $velosipeds = DB::table('velosipedi')->where('id', $r->velosipeds_id)->lockForUpdate()->first();

            if ($velosipeds->statuss !== 'aktivs' || $velosipeds->punkts_id !== $r->sakuma_punkts_id) {
                return back()->withErrors(['rezervacija' => "{$velosipeds->kods} pašlaik nav sākuma punktā, to vēl nevar paņemt."]);
            }

            DB::table('velosipedi')->where('id', $velosipeds->id)->update(['statuss' => 'noma', 'punkts_id' => null, 'updated_at' => now()]);
            DB::table('rezervacijas')->where('id', $r->id)->update(['statuss' => 'aktiva', 'updated_at' => now()]);

            return $this->pazinot(back(), "Brauc droši! {$velosipeds->kods} ir paņemts.");
        });
    }

    public function atgriezt(Request $request, int $id): RedirectResponse
    {
        $dati = $request->validate(['beigu_punkts_id' => ['required', 'integer', 'exists:nomas_punkti,id']]);

        return DB::transaction(function () use ($request, $id, $dati) {
            $r = $this->manaRezervacija($request, $id, 'aktiva');
            $punkts = DB::table('nomas_punkti')->where('id', $dati['beigu_punkts_id'])->lockForUpdate()->first();

            $aiznemts = DB::table('velosipedi')->where('punkts_id', $punkts->id)->count();
            if (! $punkts->aktivs || $aiznemts >= $punkts->ietilpiba) {
                return back()->withErrors(['rezervacija' => "{$punkts->nosaukums} pašlaik nevar pieņemt velosipēdu (pilns vai slēgts)."]);
            }

            DB::table('velosipedi')->where('id', $r->velosipeds_id)->update(['statuss' => 'aktivs', 'punkts_id' => $punkts->id, 'updated_at' => now()]);
            DB::table('rezervacijas')->where('id', $r->id)->update(['statuss' => 'pabeigta', 'beigu_punkts_id' => $punkts->id, 'updated_at' => now()]);

            if ($punkts->id !== $r->sakuma_punkts_id) {
                DB::table('parvietojumi')->insert([
                    'velosipeds_id' => $r->velosipeds_id,
                    'no_punkta_id' => $r->sakuma_punkts_id,
                    'uz_punktu_id' => $punkts->id,
                    'laiks' => now(),
                    'ierasanas_laiks' => now(),
                    'iemesls' => 'noma',
                    'rezervacija_id' => $r->id,
                    'created_at' => now(),
                    'updated_at' => now(),
                ]);
            }

            return $this->pazinot(back(), "Velosipēds atgriezts: {$punkts->nosaukums}.");
        });
    }

    private function manaRezervacija(Request $request, int $id, string $statuss): object
    {
        $r = DB::table('rezervacijas')
            ->where('id', $id)
            ->where('user_id', $request->user()->id)
            ->lockForUpdate()
            ->first();

        abort_if(! $r || $r->statuss !== $statuss, 422, 'Rezervācijas statuss neatļauj šo darbību.');

        return $r;
    }
}
