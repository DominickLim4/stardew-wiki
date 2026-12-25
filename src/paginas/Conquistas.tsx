import { useState } from 'react';
import dados from '../data/mundo/conquistas.json';
import type { Conquista } from '../data/tiposMundo';
import { useAlvo } from '../nucleo/alvo';
import { useMarcados } from '../nucleo/marcados';
import { Folha, Progresso, Recomecar } from './Comuns';

const CONQUISTAS = dados.conquistas as Conquista[], GRUPOS = Object.entries(dados.grupos), FRUTAS = dados.frutas, VALIDAS: ReadonlySet<string> = new Set(CONQUISTAS.map((c) => c.id)), FRUTAS_VALIDAS: ReadonlySet<string> = new Set(FRUTAS.map((f) => f.id));

export default function Conquistas() {
  useAlvo();
  const { marcados, alternar, limpar } = useMarcados('conquistas', VALIDAS), frutas = useMarcados('frutas-estrela', FRUTAS_VALIDAS), [so, setSo] = useState(false);
  return (
    <Folha titulo="Conquistas" tema="ouro" classe="conquistas" resumo="Como conseguir cada uma e que chapéu ela libera na loja do rato." topo={<Progresso feito={marcados.size} total={CONQUISTAS.length} nome="conquistas" />}>
      <label className="marca-filtro"><input type="checkbox" checked={so} onChange={(e) => setSo(e.target.checked)} />Mostrar só o que falta</label>
      <div className="conquistas-grupos">{GRUPOS.map(([id, nome]) => {
        const todas = CONQUISTAS.filter((c) => c.grupo === id), lista = so ? todas.filter((c) => !marcados.has(c.id)) : todas;
        return lista.length > 0 && <section key={id}><h2>{nome} <small>{todas.filter((c) => marcados.has(c.id)).length}/{todas.length}</small></h2><ul>{lista.map((c) => (
          <li key={c.id} id={`conquista-${c.id}`} data-feito={marcados.has(c.id) || undefined}><label><img src={c.imagem} alt="" width="64" height="64" loading="lazy" /><span><strong>{c.nome}</strong><small lang="en">{c.ingles}</small><b>{c.condicao}</b><span>{c.dica}</span>{c.premio && <em>Libera: {c.premio}</em>}</span><input type="checkbox" className="caixinha" checked={marcados.has(c.id)} onChange={() => alternar(c.id)} aria-label={`${c.nome}, já consegui`} /></label></li>))}</ul></section>;
      })}</div>
      {so && marcados.size === CONQUISTAS.length && <p className="chamada">Você conseguiu todas. Parabéns!</p>}
      <section className="estrelas"><h2>As 7 frutas-estrela</h2><p className="chamada">Cada uma aumenta sua energia máxima para sempre, em 34 pontos.</p>
        <ul>{FRUTAS.map((f) => <li key={f.id} data-feito={frutas.marcados.has(f.id) || undefined}><label><img src="/sprites/mundo/fruta-estrela.png" alt="" /><strong>{f.nome}</strong><span>{f.como}</span><input type="checkbox" className="caixinha" checked={frutas.marcados.has(f.id)} onChange={() => frutas.alternar(f.id)} aria-label={`${f.nome}, já peguei`} /></label></li>)}</ul></section>
      <Recomecar vazio={!marcados.size && !frutas.marcados.size} limpar={() => { limpar(); frutas.limpar(); }} />
    </Folha>
  );
}
