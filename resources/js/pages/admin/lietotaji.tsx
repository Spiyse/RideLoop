import { Head, Link } from '@inertiajs/react';
import { ChevronRight, Search, ShieldCheck, Users } from 'lucide-react';
import { useState } from 'react';
import { Birka, LapasGalva, Raditajs } from '@/components/noma';
import { Input } from '@/components/ui/input';
import { laiks } from '@/lib/noma';

type Lietotajs = {
    id: number;
    name: string;
    email: string;
    is_admin: boolean;
    created_at: string;
    rezervacijas: number;
    aktualas: number;
    pedeja: string | null;
};

export default function AdminLietotaji({ lietotaji }: { lietotaji: Lietotajs[] }) {
    const [meklet, setMeklet] = useState('');
    const q = meklet.trim().toLowerCase();
    const redzami = lietotaji.filter((l) => !q || l.name.toLowerCase().includes(q) || l.email.toLowerCase().includes(q));

    return (
        <>
            <Head title="Lietotāji" />

            <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 p-4 md:p-8">
                <LapasGalva virsraksts="Lietotāji" apraksts="Klienti un darbinieki. Atver lietotāju, lai labotu datus vai skatītu rezervācijas." />

                <section className="grid grid-cols-2 gap-4 lg:grid-cols-3" aria-label="Kopsavilkums">
                    <Raditajs ikona={Users} nosaukums="Lietotāji" vertiba={lietotaji.length} />
                    <Raditajs ikona={ShieldCheck} nosaukums="Darbinieki" vertiba={lietotaji.filter((l) => l.is_admin).length} krasa="violet" />
                    <Raditajs
                        ikona={Users}
                        nosaukums="Ar aktuālu rezervāciju"
                        vertiba={lietotaji.filter((l) => l.aktualas > 0).length}
                        krasa="sky"
                    />
                </section>

                <div className="relative max-w-sm">
                    <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                        type="search"
                        className="pl-9"
                        placeholder="Meklēt pēc vārda vai e-pasta"
                        aria-label="Meklēt lietotāju"
                        value={meklet}
                        onChange={(e) => setMeklet(e.target.value)}
                    />
                </div>

                <ul className="divide-y overflow-hidden rounded-xl border bg-card shadow-xs">
                    {redzami.map((l) => (
                        <LietotajaRinda key={l.id} l={l} />
                    ))}
                    {redzami.length === 0 && <li className="p-8 text-center text-sm text-muted-foreground">Neviens lietotājs neatbilst meklējumam.</li>}
                </ul>
            </div>
        </>
    );
}

function LietotajaRinda({ l }: { l: Lietotajs }) {
    const iniciali = l.name
        .split(' ')
        .map((v) => v[0])
        .join('')
        .slice(0, 2)
        .toUpperCase();

    return (
        <li>
            <Link
                href={`/admin/lietotaji/${l.id}`}
                className="flex items-center gap-4 px-4 py-3 transition-colors outline-none hover:bg-muted/40 focus-visible:bg-muted/40 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
            >
                <span className="grid size-10 shrink-0 place-items-center rounded-full bg-primary/10 text-sm font-semibold text-primary">{iniciali}</span>
                <div className="grid min-w-0 flex-1 gap-0.5">
                    <span className="flex items-center gap-2 font-medium">
                        <span className="truncate">{l.name}</span>
                        {l.is_admin && <Birka krasa="violet">Darbinieks</Birka>}
                    </span>
                    <span className="truncate text-sm text-muted-foreground">{l.email}</span>
                </div>
                <div className="hidden text-right text-sm sm:grid">
                    <span className="tabular-nums">
                        {l.rezervacijas} rezervācijas
                        {l.aktualas > 0 && <span className="text-sky-700 dark:text-sky-300"> · {l.aktualas} aktuālas</span>}
                    </span>
                    <span className="text-xs text-muted-foreground">{l.pedeja ? `Pēdējā: ${laiks(l.pedeja)}` : 'Vēl nav braucis'}</span>
                </div>
                <ChevronRight className="size-4 text-muted-foreground" />
            </Link>
        </li>
    );
}

AdminLietotaji.layout = {
    breadcrumbs: [{ title: 'Lietotāji', href: '/admin/lietotaji' }],
};
