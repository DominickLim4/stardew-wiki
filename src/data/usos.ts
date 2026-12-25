import { fabricacao, receitas, salas } from './dados';
import type { Conjunto, Fabricacao, Receita } from './tipos';

export const chaveDe = (ingles: string) => ingles.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

const OVOS = ['egg', 'large-egg', 'brown-egg', 'large-brown-egg', 'duck-egg', 'void-egg', 'golden-egg', 'ostrich-egg', 'dinosaur-egg'], LEITES = ['milk', 'large-milk', 'goat-milk', 'large-goat-milk'];
/** O próprio item e o grupo que o aceita no lugar ("Qualquer Ovo"). */
const chavesAceitas = (chave: string) => [chave, ...(OVOS.includes(chave) ? ['any-egg'] : []), ...(LEITES.includes(chave) ? ['any-milk'] : [])];

export interface Usos { receitas: Receita[]; fabricacao: Fabricacao[]; conjuntos: Conjunto[] }
export function usosDe(ingles: string): Usos {
  const chaves = chavesAceitas(chaveDe(ingles)), leva = (x: { ingredientes: { item: string }[] }) => x.ingredientes.some((i) => chaves.includes(i.item));
  return {
    receitas: receitas.filter(leva), fabricacao: fabricacao.filter(leva),
    // Os conjuntos pedem o item exato, e os sorteados não aparecem em todo jogo.
    conjuntos: salas.flatMap((s) => s.conjuntos).filter((c) => !c.sorteado && c.itens.some((i) => i.item === chaves[0])),
  };
}
