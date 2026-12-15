import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

export function LapasGalva({ virsraksts, apraksts, children }: { virsraksts: string; apraksts?: ReactNode; children?: ReactNode }) {
    return (
        <header className="flex flex-wrap items-end justify-between gap-4">
            <div className="grid gap-1">
                <h1 className="text-2xl leading-tight font-bold tracking-tight md:text-3xl">{virsraksts}</h1>
                {apraksts && <p className="text-sm text-muted-foreground">{apraksts}</p>}
            </div>
            {children}
        </header>
    );
}

export function SadalasVirsraksts({ children, skaits }: { children: ReactNode; skaits?: number }) {
    return (
        <h2 className="flex items-center gap-2 text-base leading-tight font-semibold">
            {children}
            {skaits !== undefined && (
                <span className="rounded-full bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground">{skaits}</span>
            )}
        </h2>
    );
}

const tonis = {
    teal: 'bg-primary/10 text-primary',
    sky: 'bg-sky-500/10 text-sky-700 dark:text-sky-300',
    violet: 'bg-violet-500/10 text-violet-700 dark:text-violet-300',
    amber: 'bg-amber-500/10 text-amber-700 dark:text-amber-300',
    neutral: 'bg-muted text-muted-foreground',
};

export type Tonis = keyof typeof tonis;

export function Raditajs({ ikona: Ikona, nosaukums, vertiba, piezime, krasa = 'teal' }: {
    ikona: LucideIcon;
    nosaukums: string;
    vertiba: ReactNode;
    piezime?: ReactNode;
    krasa?: Tonis;
}) {
    return (
        <div className="flex items-center gap-4 rounded-xl border bg-card p-4 shadow-xs">
            <div className={cn('grid size-11 shrink-0 place-items-center rounded-lg', tonis[krasa])}>
                <Ikona className="size-5" />
            </div>
            <div className="grid min-w-0 gap-0.5">
                <span className="truncate text-sm text-muted-foreground">{nosaukums}</span>
                <span className="text-2xl leading-tight font-bold tabular-nums">{vertiba}</span>
                {piezime && <span className="truncate text-xs text-muted-foreground">{piezime}</span>}
            </div>
        </div>
    );
}

export function Birka({ children, krasa = 'neutral', className }: { children: ReactNode; krasa?: Tonis | 'red'; className?: string }) {
    const k = krasa === 'red' ? 'bg-red-500/10 text-red-700 dark:text-red-300' : tonis[krasa];

    return (
        <span className={cn('inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium whitespace-nowrap', k, className)}>
            <span className="size-1.5 rounded-full bg-current" aria-hidden />
            {children}
        </span>
    );
}

export function Marsruts({ no, noPilseta, uz, uzPilseta, kompakts = false }: {
    no: string;
    noPilseta: string;
    uz: string;
    uzPilseta: string;
    kompakts?: boolean;
}) {
    const starpPilsetam = noPilseta !== uzPilseta;

    if (kompakts) {
        return (
            <span className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
                <span>
                    {no} <span className="text-muted-foreground">· {noPilseta}</span>
                </span>
                <span className={cn('h-px w-5', starpPilsetam ? 'bg-violet-400' : 'bg-border')} aria-hidden />
                <span>
                    {uz} <span className="text-muted-foreground">· {uzPilseta}</span>
                </span>
                {starpPilsetam && <Birka krasa="violet">starp pilsētām</Birka>}
            </span>
        );
    }

    return (
        <div className="grid grid-cols-[auto_1fr_auto] items-center gap-3">
            <Pietura nosaukums={no} pilseta={noPilseta} />
            <div className="relative flex items-center" aria-hidden>
                <span className="size-2 rounded-full bg-primary" />
                <span className={cn('h-0.5 flex-1', starpPilsetam ? 'bg-gradient-to-r from-primary to-violet-500' : 'bg-primary/40')} />
                <span className={cn('size-2 rounded-full', starpPilsetam ? 'bg-violet-500' : 'bg-primary')} />
                {starpPilsetam && (
                    <span className="absolute inset-x-0 -top-3 text-center text-[11px] font-medium text-violet-700 dark:text-violet-300">
                        starp pilsētām
                    </span>
                )}
            </div>
            <Pietura nosaukums={uz} pilseta={uzPilseta} beigas />
        </div>
    );
}

function Pietura({ nosaukums, pilseta, beigas = false }: { nosaukums: string; pilseta: string; beigas?: boolean }) {
    return (
        <div className={cn('grid min-w-0', beigas && 'text-right')}>
            <span className="truncate text-sm font-medium">{nosaukums}</span>
            <span className="truncate text-xs text-muted-foreground">{pilseta}</span>
        </div>
    );
}

export function Tukss({ ikona: Ikona, virsraksts, teksts, children }: {
    ikona: LucideIcon;
    virsraksts: string;
    teksts?: string;
    children?: ReactNode;
}) {
    return (
        <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed bg-card/50 px-6 py-10 text-center">
            <div className="grid size-12 place-items-center rounded-full bg-muted">
                <Ikona className="size-5 text-muted-foreground" />
            </div>
            <div className="grid gap-1">
                <p className="font-semibold">{virsraksts}</p>
                {teksts && <p className="text-sm text-muted-foreground">{teksts}</p>}
            </div>
            {children}
        </div>
    );
}

export function Noslodze({ aiznemts, ienak = 0, ietilpiba }: { aiznemts: number; ienak?: number; ietilpiba: number }) {
    const pct = (n: number) => `${Math.min(100, (n / ietilpiba) * 100)}%`;

    return (
        <div className="grid gap-1.5">
            <div className="flex h-2 overflow-hidden rounded-full bg-muted" role="img" aria-label={`${aiznemts} no ${ietilpiba} vietām aizņemtas`}>
                <div className="h-full bg-primary" style={{ width: pct(aiznemts) }} />
                {ienak > 0 && <div className="h-full bg-violet-500/60" style={{ width: pct(ienak) }} />}
            </div>
            <div className="flex justify-between text-xs text-muted-foreground tabular-nums">
                <span>
                    {aiznemts}/{ietilpiba} vietas
                </span>
                {ienak > 0 && <span className="text-violet-700 dark:text-violet-300">+{ienak} ceļā šurp</span>}
            </div>
        </div>
    );
}
