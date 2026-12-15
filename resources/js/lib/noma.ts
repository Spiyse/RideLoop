export type Punkts = {
    id: number;
    nosaukums: string;
    adrese: string | null;
    ietilpiba: number;
    aktivs: boolean;
    pilseta_id: number;
    pilseta: string;
    velosipedi: number;
    pieejami: number;
    ienak: number;
};

export type Krasa = 'teal' | 'sky' | 'violet' | 'amber' | 'neutral' | 'red';

export const velosipedaStatuss: Record<string, { teksts: string; krasa: Krasa }> = {
    aktivs: { teksts: 'Pieejams', krasa: 'teal' },
    noma: { teksts: 'Nomā', krasa: 'sky' },
    transporta: { teksts: 'Ceļā', krasa: 'violet' },
    apkope: { teksts: 'Apkopē', krasa: 'amber' },
    neaktivs: { teksts: 'Neaktīvs', krasa: 'neutral' },
};

export const rezervacijasStatuss: Record<string, { teksts: string; krasa: Krasa }> = {
    rezerveta: { teksts: 'Rezervēta', krasa: 'sky' },
    aktiva: { teksts: 'Brauciens notiek', krasa: 'teal' },
    pabeigta: { teksts: 'Pabeigta', krasa: 'neutral' },
    atcelta: { teksts: 'Atcelta', krasa: 'red' },
};

const menesi = ['janv.', 'febr.', 'marts', 'apr.', 'maijs', 'jūn.', 'jūl.', 'aug.', 'sept.', 'okt.', 'nov.', 'dec.'];

export function laiks(vertiba: string | null): string {
    if (!vertiba) {
        return '-';
    }

    const d = new Date(vertiba.replace(' ', 'T'));
    const hh = String(d.getHours()).padStart(2, '0');
    const mm = String(d.getMinutes()).padStart(2, '0');

    return `${d.getDate()}. ${menesi[d.getMonth()]} ${hh}:${mm}`;
}

export function ievadesLaiks(d: Date): string {
    const p = (n: number) => String(n).padStart(2, '0');

    return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
}

export function noklusetaisLaiks(): { no: string; lidz: string } {
    const no = new Date();
    no.setMinutes(0, 0, 0);
    no.setHours(no.getHours() + 1);
    const lidz = new Date(no);
    lidz.setHours(lidz.getHours() + 2);

    return { no: ievadesLaiks(no), lidz: ievadesLaiks(lidz) };
}

export function datumaDalas(vertiba: string): { diena: string; menesis: string; laiks: string } {
    const d = new Date(vertiba.replace(' ', 'T'));

    return {
        diena: String(d.getDate()),
        menesis: menesi[d.getMonth()],
        laiks: `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`,
    };
}

export function ilgums(no: string, lidz: string): string {
    const min = Math.round((new Date(lidz.replace(' ', 'T')).getTime() - new Date(no.replace(' ', 'T')).getTime()) / 60000);

    if (!Number.isFinite(min) || min <= 0) {
        return '-';
    }

    const h = Math.floor(min / 60);
    const m = min % 60;

    return [h && `${h} h`, m && `${m} min`].filter(Boolean).join(' ');
}

export function pecPilsetam(punkti: Punkts[]): [string, Punkts[]][] {
    const grupas = new Map<string, Punkts[]>();

    for (const p of punkti) {
        grupas.set(p.pilseta, [...(grupas.get(p.pilseta) ?? []), p]);
    }

    return [...grupas.entries()];
}

export function sk(n: number, viens: string, daudzi: string): string {
    return `${n} ${n % 10 === 1 && n % 100 !== 11 ? viens : daudzi}`;
}

export function pirmaKluda(errors: Record<string, string>): string {
    return Object.values(errors)[0] ?? 'Kaut kas nogāja greizi.';
}
