import { minerais } from './dados';
import dados from './mundo/museu.json';
import type { Artefato, PremioMuseu } from './tiposMundo';

export type Prateleira = 'artefatos' | 'gemas' | 'minerais';
export interface Peca { id: string; nome: string; ingles: string; imagem: string; onde: string; pagina: string | null; prateleira: Prateleira }

const maiuscula = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);
const doacao = new Set(dados.minerais);
/** Tudo que o Gunther aceita: 42 artefatos e 53 gemas e minerais. */
export const PECAS: Peca[] = [
  ...(dados.artefatos as Artefato[]).map((a): Peca => ({ id: a.id, nome: a.nome, ingles: a.ingles, imagem: a.imagem!, onde: maiuscula(a.onde.slice(0, 3).join(', ')), pagina: a.pagina, prateleira: 'artefatos' })),
  ...minerais.filter((m) => doacao.has(m.ingles)).map((m): Peca => ({ id: m.id, nome: m.nome, ingles: m.ingles, imagem: m.imagem, onde: maiuscula(m.fontes.slice(0, 2).join(', ')), pagina: `/minerais/${m.id}`, prateleira: m.tipo === 'gema' ? 'gemas' : 'minerais' })),
];
const ARTEFATOS = new Set(PECAS.filter((p) => p.prateleira === 'artefatos').map((p) => p.id));

/** Quantas doações ainda faltam para um prêmio. */
export function faltaPara(p: PremioMuseu, doados: ReadonlySet<string>): number {
  const artefatos = [...doados].filter((d) => ARTEFATOS.has(d)).length;
  if (p.tipo === 'total') return Math.max(0, p.n! - doados.size);
  if (p.tipo === 'artefatos') return Math.max(0, p.n! - artefatos);
  if (p.tipo === 'minerais') return Math.max(0, p.n! - (doados.size - artefatos));
  const semEles = p.ids!.filter((i) => !doados.has(i)).length;
  // Alguns prêmios pedem uma peça certa e mais um tanto de artefatos: vale o que faltar mais.
  return Math.max(semEles, (p.artefatos ?? 0) - artefatos);
}
export const premioPronto = (p: PremioMuseu, doados: ReadonlySet<string>) => faltaPara(p, doados) === 0;
