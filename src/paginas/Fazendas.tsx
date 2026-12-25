import { useState } from 'react';
import { FAZENDAS, type Fazenda, type IdFazenda } from '../data/fazendas';
import { alvoInicial, useAlvo } from '../nucleo/alvo';
import { Folha, Guias } from './Comuns';
import { ChaoDaFazenda } from '../fazenda/Chao';
import { Planejador } from '../fazenda/Planejador';

const MAIOR = Math.max(...FAZENDAS.map((f) => f.terra)), existe = (id: string): id is IdFazenda => FAZENDAS.some((f) => f.id === id);

export default function Fazendas() {
  const [id, setId] = useState<IdFazenda>(() => { const [f] = alvoInicial().split('/'); return existe(f!) ? f : 'padrao'; }), [modo, setModo] = useState<'conhecer' | 'planejar'>(() => (alvoInicial().endsWith('/planejar') ? 'planejar' : 'conhecer')), f = FAZENDAS.find((x) => x.id === id)!;
  useAlvo((alvo) => { const [x, m] = alvo.split('/'); if (existe(x!)) setId(x); if (m === 'planejar') setModo('planejar'); });
  return (
    <Folha titulo="Fazendas" tema="pasto" classe="fazendas" resumo="Compare os oito mapas e monte a sua fazenda antes de gastar no jogo." figura={<img src="/sprites/obras/barn.png" alt="" />}>
      <div className="fz-escolhe" role="group" aria-label="Mapa da fazenda">{FAZENDAS.map((x) => <button key={x.id} id={x.id} type="button" aria-pressed={x.id === id} onClick={() => setId(x.id)}><img src={x.icone} alt="" /><span>{x.nome.replace(/^Fazenda (da |dos |entre |na )?/, (_, p: string | undefined) => (p ? p.charAt(0).toUpperCase() + p.slice(1) : ''))}</span></button>)}</div>
      <div className="fz-nome"><div><h2>{f.nome}</h2><p>{f.frase} <span lang="en">{f.ingles}</span></p></div><Guias rotulo="O que fazer" valor={modo} mudar={setModo} opcoes={[{ id: 'conhecer', nome: 'Conhecer' }, { id: 'planejar', nome: 'Planejar' }]} /></div>
      {modo === 'conhecer' ? <Conhecer key={id} f={f} planejar={() => setModo('planejar')} /> : <Planejador key={id} f={f} />}
      <section><h2>Qual escolher?</h2><p className="chamada">O mapa é escolhido ao criar o jogo e não muda depois. A barra mostra quanto chão dá para plantar.</p>
        <ul className="fz-compara">{FAZENDAS.toSorted((a, b) => b.terra - a.terra).map((x) => <li key={x.id} data-atual={x.id === id || undefined}><button type="button" onClick={() => { setId(x.id); setModo('conhecer'); document.querySelector('.fz-nome')?.scrollIntoView({ block: 'start' }); }}><img src={x.icone} alt="" loading="lazy" /><span className="fz-compara-nome"><strong>{x.nome}</strong><small>{x.para}</small></span><span className="fz-terra"><i><b style={{ width: `${(x.terra / MAIOR) * 100}%` }} /></i><small><b>{x.terra.toLocaleString('pt-BR')}</b> quadrados{x.id === 'praia' && ', só 202 com aspersor'}</small></span></button></li>)}</ul></section>
    </Folha>
  );
}

function Conhecer({ f, planejar }: { f: Fazenda; planejar: () => void }) {
  const [foco, setFoco] = useState<number | null>(null);
  return (
    <div className="fz-conhecer">
      <ChaoDaFazenda f={f}>{f.zonas.map((z, i) => { const [x, y, w, h] = z.area; return <button key={z.nome} type="button" className="fz-zona" data-tipo={z.tipo} data-foco={foco === i || undefined} aria-label={`${i + 1}, ${z.nome}: ${z.motivo}`} onClick={() => setFoco(foco === i ? null : i)} onPointerEnter={() => setFoco(i)} style={{ left: `${(x / f.largura) * 100}%`, top: `${(y / f.altura) * 100}%`, width: `${(w / f.largura) * 100}%`, height: `${(h / f.altura) * 100}%` }}><b>{i + 1}</b></button>; })}</ChaoDaFazenda>
      <div className="fz-lado">
        <h3>Onde pôr cada coisa</h3>
        <ol className="fz-zonas">{f.zonas.map((z, i) => <li key={z.nome} data-tipo={z.tipo} data-foco={foco === i || undefined} onPointerEnter={() => setFoco(i)} onPointerLeave={() => setFoco(null)}><b>{i + 1}</b><div><strong>{z.nome}</strong><p>{z.motivo}</p></div></li>)}</ol>
        <button type="button" className="botao" onClick={planejar}>Planejar nesta fazenda</button>
      </div>
      <dl className="fz-fatos"><div><dt>Boa para</dt><dd>{f.para}</dd></div><div><dt>O que só ela tem</dt><dd><ul>{f.ganha.map((g) => <li key={g}>{g}</li>)}</ul></dd></div><div><dt>Cuidado</dt><dd>{f.cuidado}</dd></div></dl>
    </div>
  );
}
