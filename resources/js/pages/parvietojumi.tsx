import { Head, router, useForm } from '@inertiajs/react';
import { History, PackageCheck, Send, Truck } from 'lucide-react';
import { toast } from 'sonner';
import InputError from '@/components/input-error';
import { Birka, LapasGalva, Marsruts, Noslodze, SadalasVirsraksts, Tukss } from '@/components/noma';
import type { Tonis } from '@/components/noma';
import { PunktaIzvele } from '@/components/punkta-izvele';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from '@/components/ui/select';
import type { Punkts } from '@/lib/noma';
import { laiks, pecPilsetam, pirmaKluda, sk } from '@/lib/noma';

type Parvietojums = {
    id: number;
    laiks: string;
    ierasanas_laiks: string | null;
    iemesls: string;
    rezervacija_id: number | null;
    velosipeds: string;
    no_punkts: string;
    no_pilseta: string;
    uz_punktu: string;
    uz_pilsetu: string;
};

type BrivsVelosipeds = { id: number; kods: string; punkts_id: number; punkts: string; pilseta: string };

type Props = {
    parvietojumi: Parvietojums[];
    velosipedi: BrivsVelosipeds[];
    punkti: Punkts[];
};

const iemesli: Record<string, { teksts: string; krasa: Tonis }> = {
    parvadajums: { teksts: 'Pārvadājums', krasa: 'violet' },
    noma: { teksts: 'Klienta brauciens', krasa: 'sky' },
    apkope: { teksts: 'Apkope', krasa: 'amber' },
};

export default function Parvietojumi({ parvietojumi, velosipedi, punkti }: Props) {
    const cela = parvietojumi.filter((p) => !p.ierasanas_laiks);
    const vesture = parvietojumi.filter((p) => p.ierasanas_laiks);

    return (
        <>
            <Head title="Pārvietojumi" />

            <div className="mx-auto flex w-full max-w-6xl flex-col gap-8 p-4 md:p-8">
                <LapasGalva virsraksts="Pārvietojumi" apraksts="Velosipēdu sadalījums pa pilsētām un pārvešana tur, kur to trūkst." />

                <PilsetuBilance punkti={punkti} />

                <NosutisanasForma velosipedi={velosipedi} punkti={punkti} />

                <section className="grid gap-4">
                    <SadalasVirsraksts skaits={cela.length}>
                        <Truck className="size-4 text-violet-600 dark:text-violet-400" />
                        Ceļā
                    </SadalasVirsraksts>
                    {cela.length === 0 ? (
                        <Tukss ikona={Truck} virsraksts="Neviens velosipēds netiek vests" teksts="Nosūtītie velosipēdi parādīsies šeit, līdz tie ieradīsies." />
                    ) : (
                        <div className="grid gap-4 md:grid-cols-2">
                            {cela.map((p) => (
                                <CelaKarte key={p.id} p={p} />
                            ))}
                        </div>
                    )}
                </section>

                <section className="grid gap-4">
                    <SadalasVirsraksts skaits={vesture.length}>
                        <History className="size-4 text-muted-foreground" />
                        Vēsture
                    </SadalasVirsraksts>
                    <VesturesTabula vesture={vesture} />
                </section>
            </div>
        </>
    );
}

function PilsetuBilance({ punkti }: { punkti: Punkts[] }) {
    return (
        <section className="grid gap-4 md:grid-cols-3" aria-label="Pilsētu bilance">
            {pecPilsetam(punkti).map(([pilseta, saraksts]) => {
                const summa = (k: 'velosipedi' | 'ienak' | 'ietilpiba' | 'pieejami') => saraksts.reduce((s, p) => s + p[k], 0);

                return (
                    <div key={pilseta} className="grid gap-3 rounded-xl border bg-card p-4 shadow-xs">
                        <div className="flex items-baseline justify-between gap-2">
                            <h2 className="leading-tight font-semibold">{pilseta}</h2>
                            <span className="text-sm text-muted-foreground">
                                {sk(summa('pieejami'), 'pieejams', 'pieejami')}
                            </span>
                        </div>
                        <Noslodze aiznemts={summa('velosipedi')} ienak={summa('ienak')} ietilpiba={summa('ietilpiba')} />
                    </div>
                );
            })}
        </section>
    );
}

function NosutisanasForma({ velosipedi, punkti }: { velosipedi: BrivsVelosipeds[]; punkti: Punkts[] }) {
    const form = useForm({ velosipeds_id: '', uz_punktu_id: '' });
    const izveletais = velosipedi.find((v) => String(v.id) === form.data.velosipeds_id);
    const grupas = Object.entries(Object.groupBy(velosipedi, (v) => v.pilseta));

    return (
        <form
            onSubmit={(e) => {
                e.preventDefault();
                form.post('/parvietojumi', { preserveScroll: true, onSuccess: () => form.reset() });
            }}
            className="grid gap-4 rounded-xl border bg-card p-4 shadow-xs md:p-5"
        >
            <div className="flex items-center gap-2">
                <Send className="size-4 text-primary" />
                <h2 className="text-sm leading-tight font-semibold">Nosūtīt velosipēdu</h2>
            </div>

            <div className="grid items-start gap-4 md:grid-cols-[1fr_1fr_auto]">
                <div className="grid gap-1.5">
                    <Label htmlFor="velosipeds">Velosipēds</Label>
                    <Select value={form.data.velosipeds_id} onValueChange={(v) => form.setData('velosipeds_id', v)}>
                        <SelectTrigger id="velosipeds" className="w-full">
                            <SelectValue placeholder="Izvēlies velosipēdu" />
                        </SelectTrigger>
                        <SelectContent>
                            {grupas.map(([pilseta, saraksts]) => (
                                <SelectGroup key={pilseta}>
                                    <SelectLabel>{pilseta}</SelectLabel>
                                    {saraksts?.map((v) => (
                                        <SelectItem key={v.id} value={String(v.id)}>
                                            {v.kods}
                                            <span className="text-xs text-muted-foreground">{v.punkts}</span>
                                        </SelectItem>
                                    ))}
                                </SelectGroup>
                            ))}
                        </SelectContent>
                    </Select>
                    <InputError message={form.errors.velosipeds_id} />
                </div>

                <div className="grid gap-1.5">
                    <Label htmlFor="uz">Galamērķis</Label>
                    <PunktaIzvele
                        id="uz"
                        punkti={punkti}
                        vertiba={form.data.uz_punktu_id}
                        mainit={(v) => form.setData('uz_punktu_id', v)}
                        izslegt={izveletais?.punkts_id}
                    />
                    <InputError message={form.errors.uz_punktu_id} />
                </div>

                <Button type="submit" className="md:mt-[1.375rem]" disabled={form.processing || !form.data.velosipeds_id || !form.data.uz_punktu_id}>
                    <Truck />
                    Nosūtīt
                </Button>
            </div>
        </form>
    );
}

function CelaKarte({ p }: { p: Parvietojums }) {
    return (
        <article className="grid gap-4 rounded-xl border border-violet-500/30 bg-card p-5 shadow-xs">
            <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                    <span className="font-semibold">{p.velosipeds}</span>
                    <Birka krasa="violet">Ceļā</Birka>
                </div>
                <span className="text-xs text-muted-foreground">Izsūtīts {laiks(p.laiks)}</span>
            </div>
            <div className="pt-2">
                <Marsruts no={p.no_punkts} noPilseta={p.no_pilseta} uz={p.uz_punktu} uzPilseta={p.uz_pilsetu} />
            </div>
            <Button
                variant="outline"
                onClick={() =>
                    router.patch(`/parvietojumi/${p.id}/ieradies`, {}, {
                        preserveScroll: true,
                        onError: (k) => toast.error(pirmaKluda(k)),
                    })
                }
            >
                <PackageCheck />
                Atzīmēt kā ieradušos
            </Button>
        </article>
    );
}

function VesturesTabula({ vesture }: { vesture: Parvietojums[] }) {
    return (
        <div className="overflow-x-auto rounded-xl border bg-card shadow-xs">
            <table className="w-full text-sm">
                <thead className="border-b bg-muted/40 text-left text-xs text-muted-foreground">
                    <tr>
                        <th className="px-4 py-3 font-medium">Velosipēds</th>
                        <th className="px-4 py-3 font-medium">Maršruts</th>
                        <th className="px-4 py-3 font-medium">Iemesls</th>
                        <th className="px-4 py-3 font-medium">Ieradās</th>
                    </tr>
                </thead>
                <tbody className="divide-y">
                    {vesture.map((p) => {
                        const iemesls = iemesli[p.iemesls] ?? iemesli.parvadajums;

                        return (
                            <tr key={p.id} className="transition-colors hover:bg-muted/30">
                                <td className="px-4 py-3 font-semibold tabular-nums">{p.velosipeds}</td>
                                <td className="px-4 py-3">
                                    <Marsruts kompakts no={p.no_punkts} noPilseta={p.no_pilseta} uz={p.uz_punktu} uzPilseta={p.uz_pilsetu} />
                                </td>
                                <td className="px-4 py-3">
                                    <Birka krasa={iemesls.krasa}>
                                        {iemesls.teksts}
                                        {p.rezervacija_id && ` #${p.rezervacija_id}`}
                                    </Birka>
                                </td>
                                <td className="px-4 py-3 whitespace-nowrap text-muted-foreground tabular-nums">{laiks(p.ierasanas_laiks)}</td>
                            </tr>
                        );
                    })}
                </tbody>
            </table>
        </div>
    );
}

Parvietojumi.layout = {
    breadcrumbs: [{ title: 'Pārvietojumi', href: '/parvietojumi' }],
};
