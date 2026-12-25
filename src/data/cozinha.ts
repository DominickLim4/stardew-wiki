import { receitas } from './dados';
import type { Receita } from './tipos';

/** Ingredientes de cozinha, do mais usado para o menos usado. */
export const INGREDIENTES: string[] = [...receitas.flatMap((r) => r.ingredientes).reduce((m, i) => m.set(i.item, (m.get(i.item) ?? 0) + 1), new Map<string, number>())]
  .sort((a, b) => b[1] - a[1]).map(([item]) => item);

export interface Prato { receita: Receita; falta: string[] }
/** Pratos que usam algo do que a pessoa tem. Os que já dão para fazer vêm primeiro. */
export function pratosCom(tenho: ReadonlySet<string>): Prato[] {
  return receitas.map((receita) => ({ receita, falta: receita.ingredientes.filter((i) => !tenho.has(i.item)).map((i) => i.item) }))
    .filter(({ receita, falta }) => falta.length < receita.ingredientes.length)
    .sort((a, b) => a.falta.length - b.falta.length || b.receita.energia - a.receita.energia);
}
