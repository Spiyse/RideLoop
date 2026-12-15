import {
    Select,
    SelectContent,
    SelectGroup,
    SelectItem,
    SelectLabel,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import type { Punkts } from '@/lib/noma';
import { pecPilsetam, sk } from '@/lib/noma';

export function PunktaIzvele({
    punkti,
    vertiba,
    mainit,
    id,
    izslegt,
}: {
    punkti: Punkts[];
    vertiba: string;
    mainit: (v: string) => void;
    id?: string;
    izslegt?: number | null;
}) {
    return (
        <Select value={vertiba} onValueChange={mainit}>
            <SelectTrigger id={id} className="w-full">
                <SelectValue placeholder="Izvēlies punktu" />
            </SelectTrigger>
            <SelectContent>
                {pecPilsetam(punkti.filter((p) => p.aktivs)).map(([pilseta, saraksts]) => (
                    <SelectGroup key={pilseta}>
                        <SelectLabel>{pilseta}</SelectLabel>
                        {saraksts.map((p) => {
                            const brivs = p.ietilpiba - p.velosipedi - p.ienak;

                            return (
                                <SelectItem key={p.id} value={String(p.id)} disabled={p.id === izslegt}>
                                    {p.nosaukums}
                                    <span className="text-xs text-muted-foreground">
                                        {sk(brivs, 'brīva vieta', 'brīvas vietas')}
                                    </span>
                                </SelectItem>
                            );
                        })}
                    </SelectGroup>
                ))}
            </SelectContent>
        </Select>
    );
}
