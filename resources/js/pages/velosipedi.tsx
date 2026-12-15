import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import { Bike, CalendarSearch, Clock, MapPin, Truck, UserRound, Wrench, X } from 'lucide-react';
import { useState } from 'react';
import InputError from '@/components/input-error';
import { Birka, LapasGalva, Marsruts, Noslodze, Raditajs, SadalasVirsraksts, Tukss } from '@/components/noma';
import { PunktaIzvele } from '@/components/punkta-izvele';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import type { Punkts } from '@/lib/noma';
import { ilgums, laiks, noklusetaisLaiks, pecPilsetam, sk, velosipedaStatuss } from '@/lib/noma';
import { cn } from '@/lib/utils';
import { login } from '@/routes';

type Velosipeds = {
    id: number;
    kods: string;
    statuss: string;
    punkts_id: number | null;
    punkts: string | null;
    adrese: string | null;
    pilseta: string | null;
    merka_punkts_id: number | null;
    merkis: string | null;
    merka_pilseta: string | null;
};

type Filtri = { pilseta: number | null; no: string | null; lidz: string | null };

type Props = {
    velosipedi: Velosipeds[];
    pieejami: number[] | null;
    pilsetas: { id: number; nosaukums: string }[];
    punkti: Punkts[];
    filtri: Filtri;
};

export default function Velosipedi({ velosipedi, pieejami, pilsetas, punkti, filtri }: Props) {
    const [rezervejams, setRezervejams] = useState<Velosipeds | null>(null);
    const [laiki, setLaiki] = useState(() =>
        filtri.no && filtri.lidz ? { no: filtri.no.slice(0, 16), lidz: filtri.lidz.slice(0, 16) } : noklusetaisLaiks(),
    );

    const atlasit = (izmainas: Partial<Filtri>) => {
        const jauni = { ...filtri, ...izmainas };
        router.get('/velosipedi', Object.fromEntries(Object.entries(jauni).filter(([, v]) => v !== null && v !== '')), {
            preserveState: true,
            preserveScroll: true,
            replace: true,
        });
    };

    const redzamiePunkti = punkti.filter((p) => !filtri.pilseta || p.pilseta_id === filtri.pilseta);
    const pieKlientiem = velosipedi.filter((v) => v.statuss === 'noma');
    const skaits = (s: string) => velosipedi.filter((v) => v.statuss === s).length;

    return (
        <>
            <Head title="Velosipēdi" />

            <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 p-4 md:p-8">
                <LapasGalva
                    virsraksts="Velosipēdi"
                    apraksts={`${sk(velosipedi.length, 'velosipēds', 'velosipēdi')}, ${sk(redzamiePunkti.length, 'nomas punkts', 'nomas punkti')}. Paņem vienā pilsētā, atgriez citā.`}
                >
                    <PilsetuFiltrs pilsetas={pilsetas} aktiva={filtri.pilseta} izvelet={(id) => atlasit({ pilseta: id })} />
                </LapasGalva>

                <section className="grid grid-cols-2 gap-4 lg:grid-cols-4" aria-label="Kopsavilkums">
                    <Raditajs ikona={Bike} nosaukums="Pieejami tagad" vertiba={skaits('aktivs')} />
                    <Raditajs ikona={UserRound} nosaukums="Pie klientiem" vertiba={skaits('noma')} krasa="sky" />
                    <Raditajs ikona={Truck} nosaukums="Ceļā starp punktiem" vertiba={skaits('transporta')} krasa="violet" />
                    <Raditajs ikona={Wrench} nosaukums="Apkopē / neaktīvi" vertiba={skaits('apkope') + skaits('neaktivs')} krasa="amber" />
                </section>

                <PieejamibasMekletajs
                    laiki={laiki}
                    setLaiki={setLaiki}
                    filtri={filtri}
                    brivi={pieejami?.length ?? null}
                    meklet={() => atlasit(laiki)}
                    notirit={() => atlasit({ no: null, lidz: null })}
                />

                <div className={cn('grid gap-6', !filtri.pilseta && 'lg:grid-cols-3')}>
                    {pecPilsetam(redzamiePunkti).map(([pilseta, pilsetasPunkti]) => (
                        <PilsetasSadala
                            key={pilseta}
                            pilseta={pilseta}
                            punkti={pilsetasPunkti}
                            velosipedi={velosipedi}
                            pieejami={pieejami}
                            viena={!!filtri.pilseta}
                            rezervet={setRezervejams}
                        />
                    ))}
                </div>

                {pieKlientiem.length > 0 && (
                    <section className="grid gap-4">
                        <SadalasVirsraksts skaits={pieKlientiem.length}>
                            <UserRound className="size-4 text-sky-600 dark:text-sky-400" />
                            Pašlaik pie klientiem
                        </SadalasVirsraksts>
                        <div className="flex flex-wrap gap-2">
                            {pieKlientiem.map((v) => (
                                <span key={v.id} className="rounded-lg border bg-card px-3 py-1.5 text-sm font-medium">
                                    {v.kods}
                                </span>
                            ))}
                        </div>
                    </section>
                )}

                {redzamiePunkti.length === 0 && <Tukss ikona={MapPin} virsraksts="Šajā pilsētā nav nomas punktu" />}
            </div>

            {rezervejams && (
                <RezervesanasLogs velosipeds={rezervejams} punkti={punkti} laiki={laiki} aizvert={() => setRezervejams(null)} />
            )}
        </>
    );
}

function PilsetasSadala({ pilseta, punkti, velosipedi, pieejami, viena, rezervet }: {
    pilseta: string;
    punkti: Punkts[];
    velosipedi: Velosipeds[];
    pieejami: number[] | null;
    viena: boolean;
    rezervet: (v: Velosipeds) => void;
}) {
    const brivi = punkti.reduce((s, p) => s + p.pieejami, 0);

    return (
        <section className="grid content-start gap-4">
            <div className="flex items-baseline justify-between gap-4 border-b pb-2">
                <SadalasVirsraksts>
                    <MapPin className="size-4 text-primary" />
                    {pilseta}
                </SadalasVirsraksts>
                <span className="text-xs text-muted-foreground">
                    {sk(punkti.length, 'punkts', 'punkti')} · {sk(brivi, 'pieejams', 'pieejami')}
                </span>
            </div>
            <div className={cn('grid gap-4', viena && 'md:grid-cols-2 xl:grid-cols-3')}>
                {punkti.map((p) => (
                    <PunktaKarte
                        key={p.id}
                        punkts={p}
                        velosipedi={velosipedi.filter((v) => v.punkts_id === p.id || v.merka_punkts_id === p.id)}
                        pieejami={pieejami}
                        rezervet={rezervet}
                    />
                ))}
            </div>
        </section>
    );
}

function PilsetuFiltrs({ pilsetas, aktiva, izvelet }: {
    pilsetas: Props['pilsetas'];
    aktiva: number | null;
    izvelet: (id: number | null) => void;
}) {
    return (
        <nav className="flex flex-wrap gap-1 rounded-xl border bg-card p-1 shadow-xs" aria-label="Pilsēta">
            {[{ id: null, nosaukums: 'Visas pilsētas' }, ...pilsetas].map((p) => (
                <button
                    key={p.id ?? 'visas'}
                    type="button"
                    aria-pressed={aktiva === p.id}
                    onClick={() => izvelet(p.id)}
                    className={cn(
                        'rounded-lg px-3.5 py-1.5 text-sm font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring',
                        aktiva === p.id
                            ? 'bg-primary text-primary-foreground shadow-xs'
                            : 'text-muted-foreground hover:bg-muted hover:text-foreground',
                    )}
                >
                    {p.nosaukums}
                </button>
            ))}
        </nav>
    );
}

function PieejamibasMekletajs({ laiki, setLaiki, filtri, brivi, meklet, notirit }: {
    laiki: { no: string; lidz: string };
    setLaiki: (l: { no: string; lidz: string }) => void;
    filtri: Filtri;
    brivi: number | null;
    meklet: () => void;
    notirit: () => void;
}) {
    return (
        <form
            onSubmit={(e) => {
                e.preventDefault();
                meklet();
            }}
            className="grid gap-4 rounded-xl border bg-card p-4 shadow-xs md:p-5"
        >
            <div className="flex items-center gap-2">
                <CalendarSearch className="size-4 text-primary" />
                <h2 className="text-sm leading-tight font-semibold">Kad tev vajag velosipēdu?</h2>
            </div>
            <div className="grid items-end gap-3 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_auto_auto]">
                <div className="grid gap-1.5">
                    <Label htmlFor="no">No</Label>
                    <Input id="no" type="datetime-local" value={laiki.no} onChange={(e) => setLaiki({ ...laiki, no: e.target.value })} />
                </div>
                <div className="grid gap-1.5">
                    <Label htmlFor="lidz">Līdz</Label>
                    <Input id="lidz" type="datetime-local" value={laiki.lidz} onChange={(e) => setLaiki({ ...laiki, lidz: e.target.value })} />
                </div>
                <Button type="submit">Pārbaudīt pieejamību</Button>
                {brivi !== null && (
                    <Button type="button" variant="ghost" onClick={notirit}>
                        <X />
                        Notīrīt
                    </Button>
                )}
            </div>
            {brivi !== null && (
                <p className="flex items-center gap-2 rounded-lg bg-primary/10 px-3 py-2 text-sm">
                    <Clock className="size-4 text-primary" />
                    <span>
                        {laiks(filtri.no)} - {laiks(filtri.lidz)}: brīvi <strong className="font-semibold">{brivi}</strong> velosipēdi
                    </span>
                </p>
            )}
        </form>
    );
}

function PunktaKarte({ punkts, velosipedi, pieejami, rezervet }: {
    punkts: Punkts;
    velosipedi: Velosipeds[];
    pieejami: number[] | null;
    rezervet: (v: Velosipeds) => void;
}) {
    return (
        <article className="flex flex-col overflow-hidden rounded-xl border bg-card shadow-xs">
            <div className="grid gap-3 p-4">
                <div className="flex items-start justify-between gap-3">
                    <div className="grid min-w-0 gap-0.5">
                        <h3 className="truncate leading-tight font-semibold">{punkts.nosaukums}</h3>
                        {punkts.adrese && <p className="truncate text-sm text-muted-foreground">{punkts.adrese}</p>}
                    </div>
                    <Birka krasa={punkts.pieejami > 0 ? 'teal' : 'neutral'}>{sk(punkts.pieejami, 'pieejams', 'pieejami')}</Birka>
                </div>
                <Noslodze aiznemts={punkts.velosipedi} ienak={punkts.ienak} ietilpiba={punkts.ietilpiba} />
            </div>

            {velosipedi.length === 0 ? (
                <p className="border-t px-4 py-5 text-center text-sm text-muted-foreground">Šajā punktā velosipēdu nav</p>
            ) : (
                <ul className="divide-y border-t">
                    {velosipedi.map((v) => (
                        <VelosipedaRinda key={v.id} v={v} pieejami={pieejami} rezervet={() => rezervet(v)} />
                    ))}
                </ul>
            )}
        </article>
    );
}

function VelosipedaRinda({ v, pieejami, rezervet }: { v: Velosipeds; pieejami: number[] | null; rezervet: () => void }) {
    const { auth } = usePage().props;
    const statuss = velosipedaStatuss[v.statuss] ?? velosipedaStatuss.neaktivs;
    const celaSurp = v.statuss === 'transporta';
    const parbaudits = pieejami !== null;
    const brivs = parbaudits ? pieejami.includes(v.id) : v.statuss === 'aktivs';

    return (
        <li className={cn('flex items-center gap-3 px-4 py-3', parbaudits && !brivs && 'opacity-60')}>
            <Bike className={cn('size-4 shrink-0', brivs ? 'text-primary' : 'text-muted-foreground')} aria-hidden />
            <div className="grid min-w-0 flex-1 gap-0.5">
                <span className="text-sm font-semibold tabular-nums">{v.kods}</span>
                {celaSurp ? (
                    <span className="truncate text-xs text-violet-700 dark:text-violet-300">Ceļā šurp</span>
                ) : parbaudits ? (
                    <span className={cn('text-xs', brivs ? 'text-primary' : 'text-muted-foreground')}>
                        {brivs ? 'Brīvs izvēlētajā laikā' : 'Aizņemts izvēlētajā laikā'}
                    </span>
                ) : null}
            </div>

            {v.statuss !== 'aktivs' ? (
                <Birka krasa={statuss.krasa}>{statuss.teksts}</Birka>
            ) : auth.user ? (
                <Button size="sm" variant={brivs ? 'default' : 'outline'} onClick={rezervet}>
                    Rezervēt
                </Button>
            ) : (
                <Button size="sm" variant="outline" asChild>
                    <Link href={login()}>Rezervēt</Link>
                </Button>
            )}
        </li>
    );
}

function RezervesanasLogs({ velosipeds, punkti, laiki, aizvert }: {
    velosipeds: Velosipeds;
    punkti: Punkts[];
    laiki: { no: string; lidz: string };
    aizvert: () => void;
}) {
    const form = useForm({
        velosipeds_id: velosipeds.id,
        beigu_punkts_id: String(velosipeds.punkts_id ?? ''),
        sakums: laiki.no,
        beigas: laiki.lidz,
    });

    const beigas = punkti.find((p) => String(p.id) === form.data.beigu_punkts_id);

    return (
        <Dialog open onOpenChange={(atverts) => !atverts && aizvert()}>
            <DialogContent className="sm:max-w-lg">
                <form
                    onSubmit={(e) => {
                        e.preventDefault();
                        form.post('/rezervacijas', { preserveScroll: true, onSuccess: aizvert });
                    }}
                    className="grid gap-6"
                >
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2 leading-tight">
                            <span className="grid size-8 place-items-center rounded-lg bg-primary/10 text-primary">
                                <Bike className="size-4" />
                            </span>
                            Rezervēt {velosipeds.kods}
                        </DialogTitle>
                        <DialogDescription>Izvēlies laiku un punktu, kurā velosipēdu atgriezīsi.</DialogDescription>
                    </DialogHeader>

                    <div className="grid gap-3 sm:grid-cols-2">
                        <div className="grid gap-1.5">
                            <Label htmlFor="sakums">Paņemšana</Label>
                            <Input id="sakums" type="datetime-local" value={form.data.sakums} onChange={(e) => form.setData('sakums', e.target.value)} />
                        </div>
                        <div className="grid gap-1.5">
                            <Label htmlFor="beigas">Atgriešana</Label>
                            <Input id="beigas" type="datetime-local" value={form.data.beigas} onChange={(e) => form.setData('beigas', e.target.value)} />
                        </div>
                        <p className="text-xs text-muted-foreground sm:col-span-2">Ilgums: {ilgums(form.data.sakums, form.data.beigas)}</p>
                        <InputError className="sm:col-span-2" message={form.errors.sakums || form.errors.beigas} />
                    </div>

                    <div className="grid gap-1.5">
                        <Label htmlFor="beigu_punkts">Atgriešanas punkts</Label>
                        <PunktaIzvele
                            id="beigu_punkts"
                            punkti={punkti}
                            vertiba={form.data.beigu_punkts_id}
                            mainit={(v) => form.setData('beigu_punkts_id', v)}
                        />
                        <InputError message={form.errors.beigu_punkts_id || form.errors.velosipeds_id} />
                    </div>

                    {beigas && velosipeds.punkts && velosipeds.pilseta && (
                        <div className="rounded-lg border bg-muted/40 p-4 pt-5">
                            <Marsruts no={velosipeds.punkts} noPilseta={velosipeds.pilseta} uz={beigas.nosaukums} uzPilseta={beigas.pilseta} />
                        </div>
                    )}

                    <DialogFooter>
                        <Button type="button" variant="ghost" onClick={aizvert}>
                            Atcelt
                        </Button>
                        <Button type="submit" disabled={form.processing}>
                            Apstiprināt rezervāciju
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}

Velosipedi.layout = {
    breadcrumbs: [{ title: 'Velosipēdi', href: '/velosipedi' }],
};
