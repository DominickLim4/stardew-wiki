import type { IdEstacao, Peixe } from './tipos';

/** O dia do jogo vai das 6h às 2h; depois da meia-noite as horas seguem contando (25h = 1h). */
export const HORA_INICIAL = 6;
export const HORA_FINAL = 26;
export const rotuloHora = (h: number) => `${h % 24}h`;

export function faixas(horario: string | null): [number, number][] {
  if (!horario) return [[HORA_INICIAL, HORA_FINAL]];
  return [...horario.matchAll(/(\d+)h às (\d+)h/g)].map((m) => {
    const de = Number(m[1]), ate = Number(m[2]);
    return [de, ate <= de ? ate + 24 : ate];
  });
}

export function mordeAgora(p: Peixe, agora: { estacao: IdEstacao; hora: number; chuva: boolean }): boolean {
  if (!p.estacoes.includes(agora.estacao)) return false;
  if (p.clima === 'chuva' && !agora.chuva) return false;
  if (p.clima === 'sol' && agora.chuva) return false;
  return faixas(p.horario).some(([de, ate]) => agora.hora >= de && agora.hora < ate);
}
