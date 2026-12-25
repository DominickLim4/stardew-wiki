import { DIAS_DA_ESTACAO } from './dados';
import type { Plantacao } from './tipos';

type Ciclo = Pick<Plantacao, 'id' | 'dias' | 'rebrota' | 'venda' | 'colheita' | 'sementes'>;

/** Dias de colheita dentro de uma estação de 28 dias, regando todo dia e sem fertilizante. */
export function diasDeColheita(p: Pick<Ciclo, 'id' | 'dias' | 'rebrota'>, plantio: number, replantar = true): number[] {
  const dias: number[] = [];
  const passo = p.rebrota ?? (replantar ? p.dias : Infinity);
  for (let dia = plantio + p.dias; dia <= DIAS_DA_ESTACAO; dia += passo) dias.push(dia);
  // O arbusto de chá só dá folhas na última semana da estação.
  return p.id === 'folhas-de-cha' ? dias.filter((d) => d >= 22) : dias;
}

export function rendimento(p: Ciclo, plantio: number, quantidade = 1) {
  const colheitas = diasDeColheita(p, plantio);
  const precoSemente = p.sementes.length ? Math.min(...p.sementes.map((s) => s.preco)) : null;
  const sementes = p.rebrota ? 1 : Math.max(1, colheitas.length);
  const receita = colheitas.length * p.colheita.min * p.venda * quantidade;
  const custo = precoSemente === null ? null : sementes * precoSemente * quantidade;
  return { colheitas, sementes: sementes * quantidade, receita, custo, lucro: custo === null ? null : receita - custo };
}

/** Índice da fase visível num dia, para uma planta posta na terra no dia `plantio`. */
export function faseNoDia(p: Pick<Plantacao, 'dias' | 'rebrota' | 'pronta' | 'fases'>, dia: number, plantio = 1): number {
  const idade = dia - plantio;
  if (idade < 0) return -1;
  const crescendo = (n: number) => Math.min(p.pronta - 1, Math.floor((n / p.dias) * p.pronta));
  if (idade < p.dias) return crescendo(idade);
  if (p.rebrota) return (idade - p.dias) % p.rebrota === 0 ? p.pronta : p.fases.length - 1;
  const noCiclo = idade % p.dias;
  return noCiclo === 0 ? p.pronta : crescendo(noCiclo);
}
