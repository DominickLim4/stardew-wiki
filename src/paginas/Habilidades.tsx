import { useState } from 'react';
import dados from '../data/mundo/habilidades.json';
import type { Habilidade, Profissao } from '../data/tiposMundo';
import { alvoInicial, useAlvo } from '../nucleo/alvo';
import { Folha, Peca } from './Comuns';

const HABILIDADES = dados as unknown as Habilidade[];

export default function Habilidades() {
  const [atual, setAtual] = useState(() => HABILIDADES.find((h) => h.id === alvoInicial())?.id ?? 'cultivo'), [nivel, setNivel] = useState(1), h = HABILIDADES.find((x) => x.id === atual)!, n = h.niveis[nivel - 1]!;
  useAlvo((id) => { if (HABILIDADES.some((x) => x.id === id)) setAtual(id); });
  const carta = (p: Profissao, tag: 5 | 10) => <div className="oficio" data-escolha={h.conselho.escolha.includes(p.id) || undefined}><small>Nível {tag}{h.conselho.escolha.includes(p.id) && <b> Nossa escolha</b>}</small><strong>{p.nome}</strong><em lang="en">{p.ingles}</em><p>{p.faz}</p></div>;
  return (
    <Folha titulo="Habilidades" tema="verde" classe="habilidades" resumo="O que cada nível libera e qual profissão escolher nos níveis 5 e 10.">
      <div className="habil-abas" role="group" aria-label="Habilidade">{HABILIDADES.map((x) => <button key={x.id} type="button" aria-pressed={x.id === atual} onClick={() => setAtual(x.id)}><img src={x.imagem} alt="" /><span>{x.nome}</span></button>)}</div>
      <div className="habil-como"><p><b>Como sobe</b>{h.sobe}</p><p><b>A cada nível</b>{h.nivel}</p></div>
      <section aria-labelledby="titulo-niveis"><h2 id="titulo-niveis">O que cada nível libera</h2>
        <div className="habil-trilha" role="group" aria-label="Nível">{h.niveis.map((x) => <button key={x.nivel} type="button" aria-pressed={x.nivel === nivel} data-passou={x.nivel < nivel || undefined} data-oficio={x.nivel % 5 === 0 || undefined} onClick={() => setNivel(x.nivel)}><span className="so-leitor">Nível </span>{x.nivel}</button>)}</div>
        <div className="habil-nivel" key={`${atual}-${nivel}`} aria-live="polite">
          <p><strong>{n.total.toLocaleString('pt-BR')}</strong> de experiência no total{nivel > 1 && `, ${n.falta.toLocaleString('pt-BR')} a mais que no nível ${nivel - 1}`}</p>
          {nivel % 5 === 0 && <p>Você escolhe uma profissão. Ela só muda pagando 10.000 ouros na estátua dos esgotos.</p>}
          {n.itens.length > 0 && <><h3>Receitas novas</h3><ul className="lista-itens">{n.itens.map((i) => <li key={i.ingles}><Peca item={i} /></li>)}</ul></>}
          {n.extras.length > 0 && <ul className="habil-extras">{n.extras.map((e) => <li key={e}>{e}</li>)}</ul>}
        </div>
      </section>
      <section aria-labelledby="titulo-oficios"><h2 id="titulo-oficios">Qual profissão escolher</h2><p className="chamada">{h.conselho.motivo}</p>
        <div className="oficios" key={atual}>{h.profissoes.map((p) => <div key={p.id} className="oficio-ramo">{carta(p, 5)}<div>{p.depois.map((d) => <div key={d.id}>{carta(d, 10)}</div>)}</div></div>)}</div>
      </section>
      <section className="maestria"><img src="/sprites/mundo/maestria.png" alt="" /><div><h2>Depois do nível 10</h2><p>Com as cinco habilidades no nível 10, a caverna no sul da floresta se abre. A experiência passa a contar pontos de maestria: 10.000 para o primeiro, depois 25.000, 45.000, 70.000 e 100.000 no total. Cada ponto libera uma maestria.</p>
        <h3>Maestria de {h.nome}</h3><ul>{h.maestria.map((m) => <li key={m}>{m}</li>)}</ul></div></section>
    </Folha>
  );
}
