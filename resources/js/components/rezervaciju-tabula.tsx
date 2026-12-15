import { Link, router } from '@inertiajs/react';
import { toast } from 'sonner';
import { Birka, Marsruts } from '@/components/noma';
import { Button } from '@/components/ui/button';
import { ilgums, laiks, pirmaKluda, rezervacijasStatuss } from '@/lib/noma';

export type AdminRezervacija = {
    id: number;
    statuss: string;
    sakums: string;
    beigas: string;
    user_id: number;
    klients: string;
    velosipeds: string;
    sakuma_punkts: string;
    sakuma_pilseta: string;
    planotais_punkts: string;
    planota_pilseta: string;
    beigu_punkts: string | null;
    beigu_pilseta: string | null;
};

export function RezervacijuTabula({ rezervacijas, raditKlientu = true }: { rezervacijas: AdminRezervacija[]; raditKlientu?: boolean }) {
    if (rezervacijas.length === 0) {
        return <p className="rounded-xl border border-dashed p-8 text-center text-sm text-muted-foreground">Rezervāciju nav.</p>;
    }

    return (
        <div className="overflow-x-auto rounded-xl border bg-card shadow-xs">
            <table className="w-full text-sm">
                <thead className="border-b bg-muted/40 text-left text-xs text-muted-foreground">
                    <tr>
                        <th className="px-4 py-3 font-medium">#</th>
                        {raditKlientu && <th className="px-4 py-3 font-medium">Klients</th>}
                        <th className="px-4 py-3 font-medium">Velosipēds</th>
                        <th className="px-4 py-3 font-medium">Maršruts</th>
                        <th className="px-4 py-3 font-medium">Laiks</th>
                        <th className="px-4 py-3 font-medium">Statuss</th>
                        <th className="px-4 py-3" />
                    </tr>
                </thead>
                <tbody className="divide-y">
                    {rezervacijas.map((r) => (
                        <Rinda key={r.id} r={r} raditKlientu={raditKlientu} />
                    ))}
                </tbody>
            </table>
        </div>
    );
}

function Rinda({ r, raditKlientu }: { r: AdminRezervacija; raditKlientu: boolean }) {
    const s = rezervacijasStatuss[r.statuss];

    const atcelt = () => {
        if (!confirm(`Atcelt rezervāciju #${r.id} (${r.klients}, ${r.velosipeds})?`)) {
            return;
        }

        router.patch(`/admin/rezervacijas/${r.id}/atcelt`, {}, { preserveScroll: true, onError: (k) => toast.error(pirmaKluda(k)) });
    };

    return (
        <tr className="transition-colors hover:bg-muted/30">
            <td className="px-4 py-3 text-muted-foreground tabular-nums">{r.id}</td>
            {raditKlientu && (
                <td className="px-4 py-3">
                    <Link
                        href={`/admin/lietotaji/${r.user_id}`}
                        className="font-medium underline-offset-4 hover:underline focus-visible:rounded-sm focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                    >
                        {r.klients}
                    </Link>
                </td>
            )}
            <td className="px-4 py-3 font-semibold tabular-nums">{r.velosipeds}</td>
            <td className="px-4 py-3">
                <Marsruts
                    kompakts
                    no={r.sakuma_punkts}
                    noPilseta={r.sakuma_pilseta}
                    uz={r.beigu_punkts ?? r.planotais_punkts}
                    uzPilseta={r.beigu_pilseta ?? r.planota_pilseta}
                />
            </td>
            <td className="px-4 py-3 whitespace-nowrap text-muted-foreground tabular-nums">
                {laiks(r.sakums)} · {ilgums(r.sakums, r.beigas)}
            </td>
            <td className="px-4 py-3">
                <Birka krasa={s.krasa}>{s.teksts}</Birka>
            </td>
            <td className="px-4 py-2 text-right">
                {r.statuss === 'rezerveta' && (
                    <Button size="sm" variant="ghost" className="text-red-700 hover:bg-red-500/10 hover:text-red-700 dark:text-red-300" onClick={atcelt}>
                        Atcelt
                    </Button>
                )}
            </td>
        </tr>
    );
}
