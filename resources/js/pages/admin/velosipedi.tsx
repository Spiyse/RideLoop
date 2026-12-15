import { Head, router, useForm } from '@inertiajs/react';
import { Bike, MapPin, Plus, Wrench } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import InputError from '@/components/input-error';
import { Birka, LapasGalva, Noslodze, Raditajs, SadalasVirsraksts } from '@/components/noma';
import { PunktaIzvele } from '@/components/punkta-izvele';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import type { Punkts } from '@/lib/noma';
import { pirmaKluda, velosipedaStatuss } from '@/lib/noma';

type Velosipeds = {
    id: number;
    kods: string;
    statuss: string;
    punkts_id: number | null;
    punkts: string | null;
    pilseta: string | null;
    aktualas: number;
    braucieni: number;
};

const mainamieStatusi = ['aktivs', 'apkope', 'neaktivs'] as const;

export default function AdminVelosipedi({ velosipedi, punkti }: { velosipedi: Velosipeds[]; punkti: Punkts[] }) {
    const [pievienot, setPievienot] = useState(false);
    const skaits = (s: string) => velosipedi.filter((v) => v.statuss === s).length;

    return (
        <>
            <Head title="Velosipēdi un punkti" />

            <div className="mx-auto flex w-full max-w-6xl flex-col gap-8 p-4 md:p-8">
                <LapasGalva virsraksts="Velosipēdi un punkti" apraksts="Velosipēdu statusi, jauni velosipēdi un nomas punktu ietilpība.">
                    <Button onClick={() => setPievienot(true)}>
                        <Plus />
                        Pievienot velosipēdu
                    </Button>
                </LapasGalva>

                <section className="grid grid-cols-2 gap-4 lg:grid-cols-4" aria-label="Kopsavilkums">
                    <Raditajs ikona={Bike} nosaukums="Kopā" vertiba={velosipedi.length} krasa="neutral" />
                    <Raditajs ikona={Bike} nosaukums="Pieejami" vertiba={skaits('aktivs')} />
                    <Raditajs ikona={Wrench} nosaukums="Apkopē" vertiba={skaits('apkope')} krasa="amber" />
                    <Raditajs ikona={MapPin} nosaukums="Nomas punkti" vertiba={punkti.length} krasa="violet" />
                </section>

                <section className="grid gap-4">
                    <SadalasVirsraksts skaits={velosipedi.length}>Velosipēdi</SadalasVirsraksts>
                    <VelosipeduTabula velosipedi={velosipedi} />
                </section>

                <section className="grid gap-4">
                    <SadalasVirsraksts skaits={punkti.length}>Nomas punkti</SadalasVirsraksts>
                    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                        {punkti.map((p) => (
                            <PunktaRedaktors key={p.id} punkts={p} />
                        ))}
                    </div>
                </section>
            </div>

            {pievienot && <PievienotLogs punkti={punkti} aizvert={() => setPievienot(false)} />}
        </>
    );
}

function VelosipeduTabula({ velosipedi }: { velosipedi: Velosipeds[] }) {
    return (
        <div className="overflow-x-auto rounded-xl border bg-card shadow-xs">
            <table className="w-full text-sm">
                <thead className="border-b bg-muted/40 text-left text-xs text-muted-foreground">
                    <tr>
                        <th className="px-4 py-3 font-medium">Velosipēds</th>
                        <th className="px-4 py-3 font-medium">Atrašanās vieta</th>
                        <th className="px-4 py-3 font-medium">Rezervācijas</th>
                        <th className="px-4 py-3 font-medium">Braucieni</th>
                        <th className="w-52 px-4 py-3 font-medium">Statuss</th>
                    </tr>
                </thead>
                <tbody className="divide-y">
                    {velosipedi.map((v) => (
                        <tr key={v.id} className="transition-colors hover:bg-muted/30">
                            <td className="px-4 py-3 font-semibold tabular-nums">{v.kods}</td>
                            <td className="px-4 py-3">
                                {v.punkts ? (
                                    <>
                                        {v.punkts} <span className="text-muted-foreground">· {v.pilseta}</span>
                                    </>
                                ) : (
                                    <span className="text-muted-foreground">-</span>
                                )}
                            </td>
                            <td className="px-4 py-3 tabular-nums">
                                {v.aktualas > 0 ? <Birka krasa="sky">{v.aktualas} aktuālas</Birka> : <span className="text-muted-foreground">-</span>}
                            </td>
                            <td className="px-4 py-3 text-muted-foreground tabular-nums">{v.braucieni}</td>
                            <td className="px-4 py-2">
                                <StatusaIzvele v={v} />
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}

function StatusaIzvele({ v }: { v: Velosipeds }) {
    const [apstrade, setApstrade] = useState(false);

    if (!v.punkts_id) {
        const s = velosipedaStatuss[v.statuss] ?? velosipedaStatuss.neaktivs;

        return <Birka krasa={s.krasa}>{s.teksts}</Birka>;
    }

    return (
        <Select
            value={v.statuss}
            disabled={apstrade}
            onValueChange={(statuss) =>
                router.patch(`/admin/velosipedi/${v.id}/statuss`, { statuss }, {
                    preserveScroll: true,
                    onStart: () => setApstrade(true),
                    onFinish: () => setApstrade(false),
                    onError: (k) => toast.error(pirmaKluda(k)),
                })
            }
        >
            <SelectTrigger size="sm" className="w-full" aria-label={`${v.kods} statuss`}>
                <SelectValue />
            </SelectTrigger>
            <SelectContent>
                {mainamieStatusi.map((s) => (
                    <SelectItem key={s} value={s}>
                        <Birka krasa={velosipedaStatuss[s].krasa}>{velosipedaStatuss[s].teksts}</Birka>
                    </SelectItem>
                ))}
            </SelectContent>
        </Select>
    );
}

function PunktaRedaktors({ punkts }: { punkts: Punkts }) {
    const form = useForm({ ietilpiba: String(punkts.ietilpiba), aktivs: punkts.aktivs });
    const kluda = (form.errors as Record<string, string>)[`punkts_${punkts.id}`] ?? form.errors.ietilpiba;

    return (
        <form
            onSubmit={(e) => {
                e.preventDefault();
                form.patch(`/admin/punkti/${punkts.id}`, { preserveScroll: true });
            }}
            className="grid gap-4 rounded-xl border bg-card p-4 shadow-xs"
        >
            <div className="flex items-start justify-between gap-3">
                <div className="grid min-w-0 gap-0.5">
                    <h3 className="truncate leading-tight font-semibold">{punkts.nosaukums}</h3>
                    <p className="truncate text-sm text-muted-foreground">
                        {punkts.pilseta}
                        {punkts.adrese && ` · ${punkts.adrese}`}
                    </p>
                </div>
                <Birka krasa={punkts.aktivs ? 'teal' : 'neutral'}>{punkts.aktivs ? 'Atvērts' : 'Slēgts'}</Birka>
            </div>

            <Noslodze aiznemts={punkts.velosipedi} ienak={punkts.ienak} ietilpiba={punkts.ietilpiba} />

            <div className="grid grid-cols-[1fr_auto] items-end gap-3">
                <div className="grid gap-1.5">
                    <Label htmlFor={`ietilpiba-${punkts.id}`}>Ietilpība</Label>
                    <Input
                        id={`ietilpiba-${punkts.id}`}
                        type="number"
                        min={1}
                        value={form.data.ietilpiba}
                        onChange={(e) => form.setData('ietilpiba', e.target.value)}
                    />
                </div>
                <Label className="flex h-9 items-center gap-2 font-normal">
                    <Checkbox checked={form.data.aktivs} onCheckedChange={(c) => form.setData('aktivs', c === true)} />
                    Atvērts
                </Label>
            </div>
            <InputError message={kluda} />

            <Button type="submit" variant="outline" disabled={form.processing || !form.isDirty}>
                Saglabāt
            </Button>
        </form>
    );
}

function PievienotLogs({ punkti, aizvert }: { punkti: Punkts[]; aizvert: () => void }) {
    const form = useForm({ kods: '', punkts_id: '' });

    return (
        <Dialog open onOpenChange={(atverts) => !atverts && aizvert()}>
            <DialogContent>
                <form
                    onSubmit={(e) => {
                        e.preventDefault();
                        form.post('/admin/velosipedi', { preserveScroll: true, onSuccess: aizvert });
                    }}
                    className="grid gap-6"
                >
                    <DialogHeader>
                        <DialogTitle className="leading-tight">Pievienot velosipēdu</DialogTitle>
                        <DialogDescription>Jaunais velosipēds uzreiz būs pieejams izvēlētajā punktā.</DialogDescription>
                    </DialogHeader>

                    <div className="grid gap-1.5">
                        <Label htmlFor="kods">Kods</Label>
                        <Input
                            id="kods"
                            placeholder="RL-009"
                            value={form.data.kods}
                            onChange={(e) => form.setData('kods', e.target.value.toUpperCase())}
                        />
                        <InputError message={form.errors.kods} />
                    </div>

                    <div className="grid gap-1.5">
                        <Label htmlFor="punkts">Nomas punkts</Label>
                        <PunktaIzvele id="punkts" punkti={punkti} vertiba={form.data.punkts_id} mainit={(v) => form.setData('punkts_id', v)} />
                        <InputError message={form.errors.punkts_id} />
                    </div>

                    <DialogFooter>
                        <Button type="button" variant="ghost" onClick={aizvert}>
                            Atcelt
                        </Button>
                        <Button type="submit" disabled={form.processing || !form.data.kods || !form.data.punkts_id}>
                            Pievienot
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}

AdminVelosipedi.layout = {
    breadcrumbs: [{ title: 'Velosipēdi un punkti', href: '/admin/velosipedi' }],
};
