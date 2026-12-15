<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Controllers\RezervacijasController as KlientuRezervacijas;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class LietotajiController extends Controller
{
    public function index(): Response
    {
        $lietotaji = DB::table('users as u')
            ->select('u.id', 'u.name', 'u.email', 'u.is_admin', 'u.created_at')
            ->selectRaw('(select count(*) from rezervacijas r where r.user_id = u.id) as rezervacijas')
            ->selectRaw("(select count(*) from rezervacijas r where r.user_id = u.id and r.statuss in ('rezerveta', 'aktiva')) as aktualas")
            ->selectRaw('(select max(r.sakums) from rezervacijas r where r.user_id = u.id) as pedeja')
            ->orderBy('u.id')
            ->get();

        return Inertia::render('admin/lietotaji', ['lietotaji' => $lietotaji]);
    }

    public function show(int $id): Response
    {
        $lietotajs = User::findOrFail($id);

        return Inertia::render('admin/lietotajs', [
            'lietotajs' => $lietotajs->only('id', 'name', 'email', 'is_admin', 'created_at'),
            'rezervacijas' => KlientuRezervacijas::vaicajums()->where('r.user_id', $id)->get(),
        ]);
    }

    public function update(Request $request, int $id): RedirectResponse
    {
        $lietotajs = User::findOrFail($id);

        $dati = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'max:255', Rule::unique('users', 'email')->ignore($id)],
            'is_admin' => ['required', 'boolean'],
        ]);

        if ($lietotajs->id === $request->user()->id && ! $dati['is_admin']) {
            return back()->withErrors(['is_admin' => 'Tu nevari noņemt darbinieka tiesības pats sev.']);
        }

        $lietotajs->forceFill($dati)->save();

        return $this->pazinot(back(), "{$lietotajs->name} saglabāts.");
    }
}
