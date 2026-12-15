import { Head, Link, router } from '@inertiajs/react';
import { Bike, CalendarCheck, CalendarPlus, History, MapPinned, Route } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { Birka, LapasGalva, Marsruts, Raditajs, SadalasVirsraksts, Tukss } from '@/components/noma';
import { PunktaIzvele } from '@/components/punkta-izvele';
import { Button } from '@/components/ui/button';
import type { Punkts } from '@/lib/noma';
import { datumaDalas, ilgums, laiks, pirmaKluda, rezervacijasStatuss } from '@/lib/noma';

type Rezervacija = {
    id: number;
    statuss: string;
    sakums: string;
    beigas: string;
    planotais_beigu_punkts_id: number;
    velosipeds: string;
    sakuma_punkts: string;
    sakuma_pilseta: string;
    planotais_punkts: string;
    planota_pilseta: string;
    beigu_punkts: string | null;
    beigu_pilseta: string | null;
};

const beiguPunkts = (r: Rezervacija) => r.beigu_punkts ?? r.planotais_punkts;
const beiguPilseta = (r: Rezervacija) => r.beigu_pilseta ?? r.planota_pilseta;

export default function Rezervacijas({ rezervacijas, punkti }: { rezervacijas: Rezervacija[]; punkti: Punkts[] }) {
    const aktualas = rezervacijas.filter((r) => r.statuss === 'rezerveta' || r.statuss === 'aktiva');
    const vesture = rezervacijas.filter((r) => r.statuss === 'pabeigta' || r.statuss === 'atcelta');
    const pabeigtas = vesture.filter((r) => r.statuss === 'pabeigta');
    const pilsetas = new Set(pabeigtas.flatMap((r) => [r.sakuma_pilseta, beiguPilseta(r)]));
    const starpPilsetu = pabeigtas.filter((r) => r.sakuma_pilseta !== beiguPilseta(r)).length;

    return (
        <>
            <Head title="Manas rezervācijas" />

            <div className="mx-auto flex w-full max-w-6xl flex-col gap-8 p-4 md:p-8">
                <LapasGalva virsraksts="Manas rezervācijas" apraksts="Tavas rezervācijas, braucieni un nomas vēsture.">
                    <Button asChild>
                        <Link href="/velosipedi">
                            <CalendarPlus />
                            Jauna rezervācija
                        </Link>
                    </Button>
                </LapasGalva>

                <section className="grid grid-cols-2 gap-4 lg:grid-cols-4" aria-label="Kopsavilkums">
                    <Raditajs ikona={CalendarCheck} nosaukums="Aktuālās" vertiba={aktualas.length} krasa="sky" />
                    <Raditajs ikona={Bike} nosaukums="Pabeigti braucieni" vertiba={pabeigtas.length} />
                    <Raditajs ikona={Route} nosaukums="Starp pilsētām" vertiba={starpPilsetu} krasa="violet" />
                    <Raditajs ikona={MapPinned} nosaukums="Apmeklētas pilsētas" vertiba={pilsetas.size} krasa="amber" />
                </section>

                <section className="grid gap-4">
                    <SadalasVirsraksts skaits={aktualas.length}>Aktuālās</SadalasVirsraksts>
                    {aktualas.length === 0 ? (
                        <Tukss ikona={CalendarPlus} virsraksts="Nav aktīvu rezervāciju" teksts="Izvēlies velosipēdu jebkurā pilsētā un rezervē to.">
                            <Button asChild variant="outline">
                                <Link href="/velosipedi">Skatīt velosipēdus</Link>
                            </Button>
                        </Tukss>
                    ) : (
                        aktualas.map((r) => <Bilete key={r.id} r={r} punkti={punkti} />)
                    )}
                </section>

                {vesture.length > 0 && (
                    <section className="grid gap-4">
                        <SadalasVirsraksts skaits={vesture.length}>
                            <History className="size-4 text-muted-foreground" />
                            Vēsture
                        </SadalasVirsraksts>
                        <VesturesTabula vesture={vesture} />
                    </section>
                )}
            </div>
        </>
    );
}

function Bilete({ r, punkti }: { r: Rezervacija; punkti: Punkts[] }) {
    const d = datumaDalas(r.sakums);
    const s = rezervacijasStatuss[r.statuss];

    return (
        <article className="grid overflow-hidden rounded-xl border bg-card shadow-xs md:grid-cols-[auto_1fr_auto]">
            <div className="flex items-center gap-3 border-b bg-primary/5 px-5 py-4 md:flex-col md:justify-center md:gap-0 md:border-r md:border-b-0 md:px-6">
                <span className="text-3xl leading-tight font-bold tabular-nums">{d.diena}</span>
                <span className="text-sm font-medium text-muted-foreground">{d.menesis}</span>
                <span className="text-xs text-muted-foreground md:mt-1">{d.laiks}</span>
            </div>

            <div className="grid gap-4 p-5">
                <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold">{r.velosipeds}</span>
                    <Birka krasa={s.krasa}>{s.teksts}</Birka>
                    <span className="text-xs text-muted-foreground">
                        līdz {laiks(r.beigas)} · {ilgums(r.sakums, r.beigas)}
                    </span>
                </div>
                <div className="pt-2">
                    <Marsruts no={r.sakuma_punkts} noPilseta={r.sakuma_pilseta} uz={beiguPunkts(r)} uzPilseta={beiguPilseta(r)} />
                </div>
            </div>

            <BiletesDarbibas r={r} punkti={punkti} />
        </article>
    );
}

function BiletesDarbibas({ r, punkti }: { r: Rezervacija; punkti: Punkts[] }) {
    const [punkts, setPunkts] = useState(String(r.planotais_beigu_punkts_id));
    const [apstrade, setApstrade] = useState(false);

    const darbiba = (cels: string, dati = {}) =>
        router.patch(`/rezervacijas/${r.id}/${cels}`, dati, {
            preserveScroll: true,
            onStart: () => setApstrade(true),
            onFinish: () => setApstrade(false),
            onError: (kludas) => toast.error(pirmaKluda(kludas)),
        });

    return (
        <div className="flex flex-wrap items-center gap-2 border-t p-4 md:flex-col md:items-stretch md:justify-center md:border-t-0 md:border-l md:p-5">
            {r.statuss === 'rezerveta' && (
                <>
                    <Button disabled={apstrade} onClick={() => darbiba('panemt')}>
                        Paņemt velosipēdu
                    </Button>
                    <Button variant="ghost" disabled={apstrade} onClick={() => darbiba('atcelt')}>
                        Atcelt rezervāciju
                    </Button>
                </>
            )}
            {r.statuss === 'aktiva' && (
                <>
                    <div className="w-full min-w-56">
                        <PunktaIzvele punkti={punkti} vertiba={punkts} mainit={setPunkts} />
                    </div>
                    <Button disabled={apstrade} onClick={() => darbiba('atgriezt', { beigu_punkts_id: punkts })}>
                        Atgriezt šeit
                    </Button>
                </>
            )}
        </div>
    );
}

function VesturesTabula({ vesture }: { vesture: Rezervacija[] }) {
    return (
        <div className="overflow-x-auto rounded-xl border bg-card shadow-xs">
            <table className="w-full text-sm">
                <thead className="border-b bg-muted/40 text-left text-xs text-muted-foreground">
                    <tr>
                        <th className="px-4 py-3 font-medium">Velosipēds</th>
                        <th className="px-4 py-3 font-medium">Maršruts</th>
                        <th className="px-4 py-3 font-medium">Laiks</th>
                        <th className="px-4 py-3 font-medium">Statuss</th>
                    </tr>
                </thead>
                <tbody className="divide-y">
                    {vesture.map((r) => {
                        const s = rezervacijasStatuss[r.statuss];

                        return (
                            <tr key={r.id} className="transition-colors hover:bg-muted/30">
                                <td className="px-4 py-3 font-semibold tabular-nums">{r.velosipeds}</td>
                                <td className="px-4 py-3">
                                    <Marsruts kompakts no={r.sakuma_punkts} noPilseta={r.sakuma_pilseta} uz={beiguPunkts(r)} uzPilseta={beiguPilseta(r)} />
                                </td>
                                <td className="px-4 py-3 whitespace-nowrap text-muted-foreground tabular-nums">
                                    {laiks(r.sakums)} · {ilgums(r.sakums, r.beigas)}
                                </td>
                                <td className="px-4 py-3">
                                    <Birka krasa={s.krasa}>{s.teksts}</Birka>
                                </td>
                            </tr>
                        );
                    })}
                </tbody>
            </table>
        </div>
    );
}

Rezervacijas.layout = {
    breadcrumbs: [{ title: 'Manas rezervācijas', href: '/rezervacijas' }],
};
