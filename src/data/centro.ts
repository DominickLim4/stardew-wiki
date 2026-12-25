import { ficha, salas } from './dados';
import type { Conjunto, IdEstacao, Sala } from './tipos';

export type Modo = 'padrao' | 'sorteado';
export interface EstadoCentro {
  modo: Modo;
  /** Posições já entregues de cada conjunto. No Cofre, a posição 0 é o pagamento. */
  entregues: Record<string, number[]>;
  /** Só no modo sorteado: quais conjuntos saíram em cada sala. */
  escolhidos: Record<string, string[]>;
}
export const VAZIO: EstadoCentro = { modo: 'padrao', entregues: {}, escolhidos: {} };
/** O Mercado Joja só abre depois das outras salas, então não entra na conta. */
export const SALA_EXTRA = 'joja';
/** Nestas salas o jogo sorteia conjuntos à vontade; nas outras, sorteia um por vaga. */
const LIVRES: Record<string, number> = { caldeira: 3, mural: 5 };

/** Conjuntos que podem aparecer na sala no modo sorteado. Quando há duas versões do mesmo, vale a sorteada. */
export const candidatos = (sala: Sala) => sala.conjuntos.filter((c) => c.sorteado || !sala.conjuntos.some((o) => o.sorteado && o.ingles === c.ingles));
export const limite = (sala: Sala) => LIVRES[sala.id] ?? new Set(candidatos(sala).map((c) => c.vaga)).size;
/** Os que a pessoa precisa conferir no jogo, porque podem não ter saído. */
export const opcionais = (sala: Sala) => { const c = candidatos(sala); return sala.id in LIVRES ? c : c.filter((x) => c.some((o) => o !== x && o.vaga === x.vaga)); };

function escolhidosDe(sala: Sala, estado: EstadoCentro): string[] {
  const salvo = estado.escolhidos[sala.id];
  if (salvo) return salvo;
  const c = candidatos(sala);
  return (sala.id in LIVRES ? c.slice(0, LIVRES[sala.id]) : c.filter((x) => c.find((o) => o.vaga === x.vaga) === x)).map((x) => x.id);
}
export function ativos(sala: Sala, estado: EstadoCentro): Conjunto[] {
  if (estado.modo === 'padrao') return sala.conjuntos.filter((c) => !c.sorteado);
  const ids = escolhidosDe(sala, estado);
  return candidatos(sala).filter((c) => ids.includes(c.id));
}
export function escolher(estado: EstadoCentro, sala: Sala, id: string): EstadoCentro {
  const c = candidatos(sala), novo = c.find((x) => x.id === id)!, antes = escolhidosDe(sala, estado);
  let ids: string[];
  if (sala.id in LIVRES) ids = antes.includes(id) ? antes.filter((x) => x !== id) : antes.length < LIVRES[sala.id]! ? [...antes, id] : antes;
  else ids = [...antes.filter((x) => c.find((o) => o.id === x)!.vaga !== novo.vaga), id];
  return { ...estado, escolhidos: { ...estado.escolhidos, [sala.id]: ids } };
}
export const entreguesDe = (estado: EstadoCentro, c: Conjunto) => estado.entregues[c.id] ?? [];
export const completo = (estado: EstadoCentro, c: Conjunto) => entreguesDe(estado, c).length >= c.precisa;
/** Marca ou desmarca um item. Conjunto completo não aceita mais itens, como no jogo. */
export function alternar(estado: EstadoCentro, c: Conjunto, posicao: number): EstadoCentro {
  const antes = entreguesDe(estado, c), tem = antes.includes(posicao);
  if (!tem && antes.length >= c.precisa) return estado;
  return { ...estado, entregues: { ...estado.entregues, [c.id]: tem ? antes.filter((x) => x !== posicao) : [...antes, posicao] } };
}
export function progresso(estado: EstadoCentro, lista: Sala[] = salas.filter((s) => s.id !== SALA_EXTRA)) {
  const todos = lista.flatMap((s) => ativos(s, estado));
  return { prontos: todos.filter((c) => completo(estado, c)).length, total: todos.length };
}

export interface Falta { chave: string; quantidade: number; qualidade: 'ouro' | 'prata' | null; conjunto: Conjunto; soAgora: boolean }
/** O que ainda falta entregar e dá para conseguir nesta estação, mas não o ano todo. O que só dá agora vem primeiro. */
export function faltaNaEstacao(estado: EstadoCentro, estacao: IdEstacao): Falta[] {
  const lista: Falta[] = [];
  for (const sala of salas) if (sala.id !== SALA_EXTRA) for (const c of ativos(sala, estado)) {
    if (completo(estado, c)) continue;
    c.itens.forEach((i, posicao) => {
      const quando = ficha(i.item).estacoes;
      if (entreguesDe(estado, c).includes(posicao) || !quando?.includes(estacao)) return;
      lista.push({ chave: i.item, quantidade: i.quantidade, qualidade: i.qualidade, conjunto: c, soAgora: quando.length === 1 });
    });
  }
  return lista.sort((a, b) => Number(b.soAgora) - Number(a.soAgora) || ficha(a.chave).nome.localeCompare(ficha(b.chave).nome, 'pt-BR'));
}

/** Lê o que ficou guardado no navegador e descarta o que não reconhece. */
export function lerEstado(texto: string | null): EstadoCentro {
  if (!texto) return VAZIO;
  try {
    const x = JSON.parse(texto) as Partial<EstadoCentro> | null;
    if (!x || typeof x !== 'object') return VAZIO;
    const entregues: EstadoCentro['entregues'] = {}, escolhidos: EstadoCentro['escolhidos'] = {};
    for (const sala of salas) {
      for (const c of sala.conjuntos) {
        const v = x.entregues?.[c.id];
        if (Array.isArray(v)) entregues[c.id] = [...new Set(v)].filter((n) => Number.isInteger(n) && n >= 0 && n < Math.max(1, c.itens.length)).slice(0, c.precisa);
      }
      const e = x.escolhidos?.[sala.id];
      if (Array.isArray(e)) escolhidos[sala.id] = e.filter((id) => candidatos(sala).some((c) => c.id === id)).slice(0, limite(sala));
    }
    return { modo: x.modo === 'sorteado' ? 'sorteado' : 'padrao', entregues, escolhidos };
  } catch { return VAZIO; }
}
