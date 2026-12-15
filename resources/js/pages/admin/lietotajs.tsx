import { Head, Link, useForm } from '@inertiajs/react';
import { ArrowLeft, Bike, CalendarCheck, Route } from 'lucide-react';
import InputError from '@/components/input-error';
import { LapasGalva, Raditajs, SadalasVirsraksts } from '@/components/noma';
import type { AdminRezervacija } from '@/components/rezervaciju-tabula';
import { RezervacijuTabula } from '@/components/rezervaciju-tabula';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

type Lietotajs = { id: number; name: string; email: string; is_admin: boolean; created_at: string };

export default function AdminLietotajs({ lietotajs, rezervacijas }: { lietotajs: Lietotajs; rezervacijas: AdminRezervacija[] }) {
    const pabeigtas = rezervacijas.filter((r) => r.statuss === 'pabeigta');
    const starpPilsetu = pabeigtas.filter((r) => r.sakuma_pilseta !== (r.beigu_pilseta ?? r.planota_pilseta)).length;

    return (
        <>
            <Head title={lietotajs.name} />

            <div className="mx-auto flex w-full max-w-6xl flex-col gap-8 p-4 md:p-8">
                <div className="grid gap-3">
                    <Link
                        href="/admin/lietotaji"
                        className="flex w-fit items-center gap-1.5 rounded-sm text-sm text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
                    >
                        <ArrowLeft className="size-4" />
                        Visi lietotāji
                    </Link>
                    <LapasGalva virsraksts={lietotajs.name} apraksts={`${lietotajs.email} · reģistrējies ${lietotajs.created_at.slice(0, 10)}`} />
                </div>

                <section className="grid grid-cols-2 gap-4 lg:grid-cols-3" aria-label="Kopsavilkums">
                    <Raditajs
                        ikona={CalendarCheck}
                        nosaukums="Aktuālās"
                        vertiba={rezervacijas.filter((r) => r.statuss === 'rezerveta' || r.statuss === 'aktiva').length}
                        krasa="sky"
                    />
                    <Raditajs ikona={Bike} nosaukums="Pabeigti braucieni" vertiba={pabeigtas.length} />
                    <Raditajs ikona={Route} nosaukums="Starp pilsētām" vertiba={starpPilsetu} krasa="violet" />
                </section>

                <div className="grid items-start gap-8 lg:grid-cols-[22rem_1fr]">
                    <LietotajaForma lietotajs={lietotajs} />

                    <section className="grid gap-4">
                        <SadalasVirsraksts skaits={rezervacijas.length}>Rezervācijas</SadalasVirsraksts>
                        <RezervacijuTabula rezervacijas={rezervacijas} raditKlientu={false} />
                    </section>
                </div>
            </div>
        </>
    );
}

function LietotajaForma({ lietotajs }: { lietotajs: Lietotajs }) {
    const form = useForm({ name: lietotajs.name, email: lietotajs.email, is_admin: lietotajs.is_admin });

    return (
        <form
            onSubmit={(e) => {
                e.preventDefault();
                form.patch(`/admin/lietotaji/${lietotajs.id}`, { preserveScroll: true });
            }}
            className="grid gap-5 rounded-xl border bg-card p-5 shadow-xs"
        >
            <h2 className="leading-tight font-semibold">Lietotāja dati</h2>

            <div className="grid gap-1.5">
                <Label htmlFor="name">Vārds</Label>
                <Input id="name" value={form.data.name} onChange={(e) => form.setData('name', e.target.value)} />
                <InputError message={form.errors.name} />
            </div>

            <div className="grid gap-1.5">
                <Label htmlFor="email">E-pasts</Label>
                <Input id="email" type="email" value={form.data.email} onChange={(e) => form.setData('email', e.target.value)} />
                <InputError message={form.errors.email} />
            </div>

            <div className="grid gap-1.5">
                <Label className="flex items-start gap-3 rounded-lg border p-3 font-normal">
                    <Checkbox className="mt-0.5" checked={form.data.is_admin} onCheckedChange={(c) => form.setData('is_admin', c === true)} />
                    <span className="grid gap-0.5">
                        <span className="font-medium">Darbinieks</span>
                        <span className="text-xs text-muted-foreground">Var pārvietot velosipēdus, mainīt statusus un pārvaldīt lietotājus.</span>
                    </span>
                </Label>
                <InputError message={form.errors.is_admin} />
            </div>

            <Button type="submit" disabled={form.processing || !form.isDirty}>
                Saglabāt izmaiņas
            </Button>
        </form>
    );
}

AdminLietotajs.layout = {
    breadcrumbs: [{ title: 'Lietotāji', href: '/admin/lietotaji' }],
};
