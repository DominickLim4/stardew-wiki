import { useEffect, useState } from 'react';
import { calendario } from '../data/dados';
import { diaDaSemana, DIAS_SEMANA, horaTexto } from '../data/rotina';
import { SeletorEstacao, useEstacao } from './Estacao';

export const INICIO = 360, FIM = 1560;
const CHAVE = 'stardew-wiki:dia';
const lerDia = () => { try { const d = Number(localStorage.getItem(CHAVE)); return d >= 1 && d <= 28 ? d : 1; } catch { return 1; } };

/** Dia do mês e clima, para simular a rotina da vila. A estação vale para o site todo. */
export function useDia() {
  const { estacao } = useEstacao(), [dia, mudarDia] = useState(lerDia), [chuva, mudarChuva] = useState(false);
  useEffect(() => { try { localStorage.setItem(CHAVE, String(dia)); } catch { /* vale só nesta visita */ } }, [dia]);
  return { estacao, dia, mudarDia, chuva: chuva && estacao !== 'inverno', mudarChuva };
}
export type Tempo = ReturnType<typeof useDia>;

export function EscolheDia({ tempo }: { tempo: Tempo }) {
  const festas = calendario[tempo.estacao];
  return (
    <div className="escolhe-dia">
      <SeletorEstacao />
      <div className="mes-dias" role="group" aria-label="Dia do mês">
        {DIAS_SEMANA.map((d) => <span key={d.id} aria-hidden="true">{d.curto}</span>)}
        {Array.from({ length: 28 }, (_, i) => {
          const dia = i + 1, festa = festas.find((f) => dia >= f.inicio && dia <= f.fim);
          return <button key={dia} type="button" aria-pressed={tempo.dia === dia} data-festa={festa ? '' : undefined} aria-label={`Dia ${dia}, ${diaDaSemana(dia).nome}${festa ? `, ${festa.nome}` : ''}`} title={festa?.nome} onClick={() => tempo.mudarDia(dia)}>{dia}</button>;
        })}
      </div>
      <div className="clima" role="group" aria-label="Clima">
        <button type="button" aria-pressed={!tempo.chuva} onClick={() => tempo.mudarChuva(false)}><img src="/sprites/mundo/sol.png" alt="" />{tempo.estacao === 'inverno' ? 'Sol ou neve' : 'Sem chuva'}</button>
        <button type="button" aria-pressed={tempo.chuva} disabled={tempo.estacao === 'inverno'} onClick={() => tempo.mudarChuva(true)}><img src="/sprites/mundo/chuva.png" alt="" />Chuva</button>
      </div>
    </div>
  );
}

/** Linha do dia, das 6h às 2h, com botão para deixar o tempo correr. */
export function LinhaDoDia({ minutos, mudar, dia }: { minutos: number; mudar: (f: (m: number) => number) => void; dia: number }) {
  const [correndo, correr] = useState(false);
  useEffect(() => {
    if (!correndo) return;
    const id = setInterval(() => mudar((m) => Math.min(FIM, m + 10)), 260);
    return () => clearInterval(id);
  }, [correndo, mudar]);
  useEffect(() => { if (minutos >= FIM) correr(false); }, [minutos]);
  const texto = `${horaTexto(minutos)}, ${diaDaSemana(dia).nome}`;
  return (
    <div className="linha-dia">
      <button type="button" className="botao" aria-pressed={correndo} onClick={() => { if (!correndo && minutos >= FIM) mudar(() => INICIO); correr(!correndo); }}>{correndo ? 'Pausar' : 'Passar o dia'}</button>
      <output><strong>{horaTexto(minutos)}</strong><span>{diaDaSemana(dia).nome}, dia {dia}</span></output>
      <input type="range" min={INICIO} max={FIM} step={10} value={minutos} aria-label="Hora do dia" aria-valuetext={texto} onChange={(e) => { const v = Number(e.target.value); correr(false); mudar(() => v); }} />
    </div>
  );
}
