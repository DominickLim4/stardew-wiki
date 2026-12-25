import { DIAS_DA_ESTACAO } from './dados';
import type { Animal } from './tipos';

/** Quanto um grupo de animais adultos rende numa estação, com o produto comum. */
export function rendeNaEstacao(a: Animal, quantos: number, naMaquina: boolean) {
  if (!a.produto || !a.intervalo) return null;
  const coletas = Math.floor(DIAS_DA_ESTACAO / a.intervalo), unidade = naMaquina && a.produto.vira ? a.produto.vira.venda : a.produto.venda;
  const total = coletas * quantos * unidade;
  return { coletas, unidades: coletas * quantos, unidade, total, diasParaPagar: a.preco ? Math.ceil(a.preco / unidade) * a.intervalo + (a.cresce ?? 0) : null };
}
