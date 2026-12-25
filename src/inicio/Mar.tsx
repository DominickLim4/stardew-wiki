import { useMemo, useState } from 'react';
import { ouro, peixes } from '../data/dados';
import { HORA_INICIAL, mordeAgora, rotuloHora } from '../data/pesca';
import { SeletorEstacao, useEstacao } from '../nucleo/Estacao';
import { Elo } from '../nucleo/Transicao';

const LUGARES = [{ id: '', nome: 'Todas as águas' }, { id: 'Oceano', nome: 'Oceano' }, { id: 'Rio', nome: 'Rio' }, { id: 'montanha', nome: 'Lago da montanha' }];
const doDia = peixes.filter((p) => (p.categoria === 'comum' || p.categoria === 'lendario') && !p.familiaLendaria);

export function Mar() {
  const { estacao } = useEstacao();
  const [hora, setHora] = useState(10);
  const [chuva, setChuva] = useState(false);
  const [lugar, setLugar] = useState('');
  const mordendo = useMemo(() => doDia.filter((p) => mordeAgora(p, { estacao, hora, chuva }) && p.lugar.toLowerCase().includes(lugar.toLowerCase())), [estacao, hora, chuva, lugar]);
  // 0 ao meio-dia, 1 na madrugada: escurece a água.
  const noite = Math.max(0, Math.min(1, (hora - 16) / 5));
  return (
    <section className="mar" aria-labelledby="titulo-mar" style={{ '--noite': noite.toFixed(2) } as React.CSSProperties} data-cursor="vara">
      <img className="mar-cabana" src="/sprites/cena/praia.png" alt="" width="333" height="344" />
      <div className="miolo">
        <h2 id="titulo-mar">O que morde agora</h2>
        <div className="mar-controles">
          <label className="mar-hora"><output>{rotuloHora(hora)}</output><input type="range" min={HORA_INICIAL} max={25} value={hora} onChange={(e) => setHora(Number(e.target.value))} aria-label="Hora do dia" aria-valuetext={rotuloHora(hora)} /></label>
          <div className="mar-opcoes">
            <SeletorEstacao />
            <div className="estacoes" role="group" aria-label="Tempo"><button type="button" aria-pressed={!chuva} onClick={() => setChuva(false)}>Sol</button><button type="button" aria-pressed={chuva} onClick={() => setChuva(true)}>Chuva</button></div>
            <label className="escolha"><span className="so-leitor">Onde</span><select value={lugar} onChange={(e) => setLugar(e.target.value)}>{LUGARES.map((l) => <option key={l.id} value={l.id}>{l.nome}</option>)}</select></label>
          </div>
        </div>
        <p className="mar-conta" role="status">{mordendo.length === 0 ? 'Nada na água com essa combinação. Mude a hora ou o tempo.' : `${mordendo.length} ${mordendo.length === 1 ? 'peixe' : 'peixes'} na água`}</p>
        <ul className="cardume">
          {mordendo.map((p, i) => (
            <li key={p.id} style={{ '--i': i % 7 } as React.CSSProperties}>
              <Elo para={`/peixes/${p.id}`} title={`${p.lugar}, ${ouro(p.venda)}`}><img data-voa src={p.imagem} alt="" width="64" height="64" /><span>{p.nome}</span></Elo>
            </li>
          ))}
        </ul>
        <Elo para="/peixes" className="botao">Ver todos os peixes</Elo>
      </div>
      {chuva && <div className="chuva" aria-hidden="true" />}
    </section>
  );
}
