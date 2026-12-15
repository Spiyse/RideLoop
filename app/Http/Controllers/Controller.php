<?php

namespace App\Http\Controllers;

use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;

abstract class Controller
{
    protected function pazinot(RedirectResponse $redirect, string $teksts): RedirectResponse
    {
        Inertia::flash('toast', ['type' => 'success', 'message' => $teksts]);

        return $redirect;
    }
}
