import gsap from 'gsap';
import { useEffect, useMemo, useRef, useState } from 'react';
import { casaDe, localDe } from '../data/locais';
import dadosVila from '../data/mundo/vila.json';
import { descrever, horaTexto, LUGARES, rotinaDoDia, type Passo } from '../data/rotina';
import type { Gente } from '../data/tiposMundo';
import { EscolheDia, useDia } from '../nucleo/Relogio';
import { movimentoReduzido } from '../nucleo/movimento';
import { Elo } from '../nucleo/Transicao';
import { MAPAS } from './Mapa';

const CASAS = dadosVila.casas as Record<string, string>;

/** Recorte do mapa em volta de onde a pessoa está, ou a fachada do prédio em que entrou. */
function Vista({ passo }: { passo: Passo }) {
  const lugar = LUGARES[passo.lugar], local = lugar?.local ? localDe(lugar.local) : undefined;
  if (local?.casa) return <span className="vista vista-casa"><img src={CASAS[local.casa]} alt="" loading="lazy" /></span>;
  const mapa = lugar?.mapa ?? local?.mapa;
  if (!mapa) return <span className="vista vista-longe" />;
  const m = MAPAS[mapa], L = 20, A = 12, [x, y] = local ? [local.area[0] + local.area[2] / 2, local.area[1] + local.area[3] / 2] : [passo.x + 0.5, passo.y + 0.5];
  const esq = Math.max(0, Math.min(m.largura - L, x - L / 2)), topo = Math.max(0, Math.min(m.altura - A, y - A / 2));
  return (
    <span className="vista" style={{ backgroundImage: `url('${m.imagem}')`, backgroundSize: `${(m.largura / L) * 100}% ${(m.altura / A) * 100}%`, backgroundPosition: `${(esq / (m.largura - L)) * 100}% ${(topo / (m.altura - A)) * 100}%` }}>
      {!local && <i style={{ left: `${((x - esq) / L) * 100}%`, top: `${((y - topo) / A) * 100}%` }} />}
    </span>
  );
}

/** Onde a pessoa vai estar no dia escolhido, passo a passo. */
export function Rotina({ id, nome, gente }: { id: string; nome: string; gente: Gente }) {
  const tempo = useDia(), lista = useRef<HTMLOListElement>(null), [mudou, setMudou] = useState(false);
  const roteiro = mudou && gente.depois ? gente.depois : gente.rotina;
  const passos = useMemo(() => {
    const todos = rotinaDoDia(roteiro, { estacao: tempo.estacao, dia: tempo.dia, chuva: tempo.chuva });
    // Passos seguidos no mesmo ponto viram um só: na tela pareceriam repetidos.
    return todos.filter((p, i) => i === 0 || descrever(p) !== descrever(todos[i - 1]!));
  }, [roteiro, tempo.estacao, tempo.dia, tempo.chuva]);
  useEffect(() => { if (!movimentoReduzido() && lista.current) gsap.from(lista.current.children, { x: -30, opacity: 0, duration: 0.4, stagger: 0.05, ease: 'power3.out', clearProps: 'transform,opacity' }); }, [passos]);
  const casa = casaDe(id);
  if (!roteiro && !gente.fixo) return null;
  return (
    <section className="rotina"><h2>Onde encontrar {nome}</h2>
      {gente.fixo ? <div className="rotina-fixa"><strong>{gente.fixo.lugar}</strong><p>{gente.fixo.texto}</p>{casa && <Elo para={`/vila#${casa.id}`} className="botao">Ver no mapa</Elo>}</div> : (
        <div className="rotina-grade">
          <div className="rotina-dia">
            {gente.depois && <div className="estacoes" role="group" aria-label="Fase da história"><button type="button" aria-pressed={!mudou} onClick={() => setMudou(false)}>Na ilha</button><button type="button" aria-pressed={mudou} onClick={() => setMudou(true)}>Depois da mudança</button></div>}
            <EscolheDia tempo={tempo} />
            <p className="nota">A hora é a de saída: a pessoa ainda caminha até lá. Vale para o começo do jogo, com pouca amizade. Em dia de festa, a rotina muda.</p>
          </div>
          <ol ref={lista} className="rotina-passos">
            {passos.length === 0 && <li><p>Fica em casa neste dia.</p></li>}
            {passos.map((p, i) => <li key={`${p.minutos}-${i}`}><Vista passo={p} /><div><b>{horaTexto(p.minutos)}</b><strong>{descrever(p)}</strong></div></li>)}
          </ol>
          <p className="rotina-mapa"><Elo para="/vila" className="botao">Ver todo mundo no mapa</Elo></p>
        </div>
      )}
    </section>
  );
}
