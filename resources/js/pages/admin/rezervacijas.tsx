import { Head, router } from '@inertiajs/react';
import { LapasGalva } from '@/components/noma';
import type { AdminRezervacija } from '@/components/rezervaciju-tabula';
import { RezervacijuTabula } from '@/components/rezervaciju-tabula';
import { rezervacijasStatuss } from '@/lib/noma';
import { cn } from '@/lib/utils';

type Props = {
    rezervacijas: AdminRezervacija[];
    skaiti: Record<string, number>;
    statuss: string | null;
};

export default function AdminRezervacijas({ rezervacijas, skaiti, statuss }: Props) {
    const kopa = Object.values(skaiti).reduce((s, n) => s + n, 0);

    return (
        <>
            <Head title="Visas rezervācijas" />

            <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 p-4 md:p-8">
                <LapasGalva virsraksts="Visas rezervācijas" apraksts="Visu klientu rezervācijas un braucieni. Nesāktās rezervācijas var atcelt." />

                <StatusaCilnes
                    aktivais={statuss}
                    cilnes={[
                        { id: null, teksts: 'Visas', skaits: kopa },
                        ...Object.entries(rezervacijasStatuss).map(([id, s]) => ({ id, teksts: s.teksts, skaits: skaiti[id] ?? 0 })),
                    ]}
                />

                <RezervacijuTabula rezervacijas={rezervacijas} />
            </div>
        </>
    );
}

function StatusaCilnes({ aktivais, cilnes }: { aktivais: string | null; cilnes: { id: string | null; teksts: string; skaits: number }[] }) {
    return (
        <nav className="flex flex-wrap gap-1 self-start rounded-xl border bg-card p-1 shadow-xs" aria-label="Statuss">
            {cilnes.map((c) => (
                <button
                    key={c.id ?? 'visas'}
                    type="button"
                    aria-pressed={aktivais === c.id}
                    onClick={() => router.get('/admin/rezervacijas', c.id ? { statuss: c.id } : {}, { preserveScroll: true, replace: true })}
                    className={cn(
                        'flex items-center gap-2 rounded-lg px-3.5 py-1.5 text-sm font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring',
                        aktivais === c.id ? 'bg-primary text-primary-foreground shadow-xs' : 'text-muted-foreground hover:bg-muted hover:text-foreground',
                    )}
                >
                    {c.teksts}
                    <span className="text-xs tabular-nums opacity-80">{c.skaits}</span>
                </button>
            ))}
        </nav>
    );
}

AdminRezervacijas.layout = {
    breadcrumbs: [{ title: 'Visas rezervācijas', href: '/admin/rezervacijas' }],
};
