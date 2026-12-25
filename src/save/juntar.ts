import { salas } from '../data/dados';
import type { EstadoCentro } from '../data/centro';

/** Somar guarda o que a pessoa já tinha marcado. Trocar deixa só o que o save diz. */
export type ModoJuntar = 'somar' | 'trocar';
export const juntar = (atual: Iterable<string>, doSave: string[], modo: ModoJuntar) => [...new Set(modo === 'somar' ? [...atual, ...doSave] : doSave)];

/** O tipo de conjunto (padrão ou sorteado) é sempre o do save, porque é um fato do jogo da pessoa. */
export function juntarCentro(atual: EstadoCentro, doSave: EstadoCentro, modo: ModoJuntar): EstadoCentro {
  if (modo === 'trocar') return doSave;
  const entregues: EstadoCentro['entregues'] = { ...atual.entregues };
  for (const c of salas.flatMap((s) => s.conjuntos)) { const novos = doSave.entregues[c.id]; if (novos) entregues[c.id] = [...new Set([...novos, ...(atual.entregues[c.id] ?? [])])].slice(0, c.precisa); }
  return { ...doSave, entregues };
}
