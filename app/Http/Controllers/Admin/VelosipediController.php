<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Controllers\VelosipediController as PubliskieVelosipedi;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class VelosipediController extends Controller
{
    public function index(): Response
    {
        $velosipedi = DB::table('velosipedi as v')
            ->leftJoin('nomas_punkti as np', 'np.id', '=', 'v.punkts_id')
            ->leftJoin('pilsetas as p', 'p.id', '=', 'np.pilseta_id')
            ->select('v.id', 'v.kods', 'v.statuss', 'v.punkts_id', 'np.nosaukums as punkts', 'p.nosaukums as pilseta')
            ->selectRaw("(select count(*) from rezervacijas r where r.velosipeds_id = v.id and r.statuss in ('rezerveta', 'aktiva')) as aktualas")
            ->selectRaw("(select count(*) from rezervacijas r where r.velosipeds_id = v.id and r.statuss = 'pabeigta') as braucieni")
            ->orderBy('v.kods')
            ->get();

        return Inertia::render('admin/velosipedi', [
            'velosipedi' => $velosipedi,
            'punkti' => PubliskieVelosipedi::punkti(),
        ]);
    }

    public function statuss(Request $request, int $id): RedirectResponse
    {
        $dati = $request->validate(['statuss' => ['required', Rule::in(['aktivs', 'apkope', 'neaktivs'])]]);

        return DB::transaction(function () use ($id, $dati) {
            $v = DB::table('velosipedi')->where('id', $id)->lockForUpdate()->first();
            abort_if(! $v, 404);

            if (! $v->punkts_id) {
                return back()->withErrors(['statuss' => "{$v->kods} pašlaik ir nomā vai ceļā, statusu var mainīt, kad tas atgriezts punktā."]);
            }

            if ($dati['statuss'] !== 'aktivs') {
                $nakamas = DB::table('rezervacijas')
                    ->where('velosipeds_id', $v->id)
                    ->where('statuss', 'rezerveta')
                    ->where('beigas', '>', now())
                    ->count();
                if ($nakamas > 0) {
                    return back()->withErrors(['statuss' => "{$v->kods} ir {$nakamas} nākotnes rezervācija(s). Vispirms atcel tās sadaļā Rezervācijas."]);
                }
            }

            DB::table('velosipedi')->where('id', $v->id)->update(['statuss' => $dati['statuss'], 'updated_at' => now()]);

            return $this->pazinot(back(), "{$v->kods} statuss nomainīts.");
        });
    }

    public function store(Request $request): RedirectResponse
    {
        $dati = $request->validate([
            'kods' => ['required', 'string', 'max:20', 'regex:/^[A-Z]{2}-\d{3,}$/', 'unique:velosipedi,kods'],
            'punkts_id' => ['required', 'integer', 'exists:nomas_punkti,id'],
        ], [
            'kods.regex' => 'Kodam jābūt formā RL-009.',
            'kods.unique' => 'Velosipēds ar šādu kodu jau ir.',
        ]);

        return DB::transaction(function () use ($dati) {
            $punkts = DB::table('nomas_punkti')->where('id', $dati['punkts_id'])->lockForUpdate()->first();
            $aiznemts = DB::table('velosipedi')->where('punkts_id', $punkts->id)->count()
                + DB::table('parvietojumi')->where('uz_punktu_id', $punkts->id)->whereNull('ierasanas_laiks')->count();

            if ($aiznemts >= $punkts->ietilpiba) {
                return back()->withErrors(['punkts_id' => "{$punkts->nosaukums} ir pilns ({$punkts->ietilpiba} vietas)."]);
            }

            DB::table('velosipedi')->insert([
                'kods' => $dati['kods'],
                'statuss' => 'aktivs',
                'punkts_id' => $punkts->id,
                'created_at' => now(),
                'updated_at' => now(),
            ]);

            return $this->pazinot(back(), "{$dati['kods']} pievienots: {$punkts->nosaukums}.");
        });
    }

    public function punkts(Request $request, int $id): RedirectResponse
    {
        $dati = $request->validate([
            'ietilpiba' => ['required', 'integer', 'min:1', 'max:500'],
            'aktivs' => ['required', 'boolean'],
        ]);

        $punkts = DB::table('nomas_punkti')->find($id);
        abort_if(! $punkts, 404);

        $aiznemts = DB::table('velosipedi')->where('punkts_id', $id)->count()
            + DB::table('parvietojumi')->where('uz_punktu_id', $id)->whereNull('ierasanas_laiks')->count();
        if ($dati['ietilpiba'] < $aiznemts) {
            return back()->withErrors(["punkts_{$id}" => "{$punkts->nosaukums}: ietilpība nevar būt mazāka par {$aiznemts} (tik velosipēdu jau ir punktā vai ceļā uz to)."]);
        }

        DB::table('nomas_punkti')->where('id', $id)->update([...$dati, 'updated_at' => now()]);

        return $this->pazinot(back(), "{$punkts->nosaukums} saglabāts.");
    }
}
