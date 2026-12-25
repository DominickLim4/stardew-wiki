import gsap from 'gsap';
import { useEffect, useRef, useState } from 'react';
import { moradores } from '../data/dados';
import { situacao, type Local } from '../data/locais';
import dadosVila from '../data/mundo/vila.json';
import { descrever, diaDaSemana, DIAS_SEMANA, horaTexto } from '../data/rotina';
import type { Produto } from '../data/tiposMundo';
import { SeletorEstacao, useEstacao } from '../nucleo/Estacao';
import { movimentoReduzido } from '../nucleo/movimento';
import { Elo } from '../nucleo/Transicao';
import { MAPAS, type Pessoa } from './Mapa';

const LOJAS = dadosVila.lojas as unknown as Record<string, Produto[]>, CASAS = dadosVila.casas as Record<string, string>;
const ORDEM = ['Sementes', 'Livros', 'Ingredientes', 'Adubos', 'Mudas de árvore', 'Iscas', 'Varas', 'Acessórios', 'Armas', 'Anéis', 'Botas'];

function Preco({ p }: { p: Produto }) {
  if (p.troca) return <b className="preco">{p.troca.quantidade} {p.troca.nome}</b>;
  if (p.preco === null) return null;
  return <b className="preco">{p.preco === 0 ? 'Grátis' : p.preco.toLocaleString('pt-BR')}{p.moeda ? ` ${p.moeda}` : p.preco > 0 && <img src="/sprites/cena/ouro.png" alt=" ouros" />}</b>;
}
function Mercadoria({ p }: { p: Produto }) {
  const notas = [p.quantidade && `Vem com ${p.quantidade}`, p.ano2 && `${p.ano2.toLocaleString('pt-BR')} a partir do ano 2`, p.dia && `Só ${p.dia === 'sab' || p.dia === 'dom' ? 'no' : 'na'} ${DIAS_SEMANA.find((d) => d.id === p.dia)!.nome}`, p.nota].filter(Boolean).join('. ');
  const dentro = <><span className="mercadoria-figura">{p.imagem && <img data-voa src={p.imagem} alt="" loading="lazy" />}</span><strong>{p.receita && 'Receita: '}{p.nome}</strong><Preco p={p} />{notas && <small>{notas}</small>}</>;
  return <li>{p.pagina ? <Elo para={p.pagina} className="mercadoria">{dentro}</Elo> : <div className="mercadoria">{dentro}</div>}</li>;
}

/** Vitrine de uma loja. Com itens de estação, as abas trocam o que está à venda. */
export function Vitrine({ id }: { id: string }) {
  const { estacao } = useEstacao(), tudo = LOJAS[id]!, temEstacao = tudo.some((p) => p.estacoes), raiz = useRef<HTMLDivElement>(null);
  const itens = tudo.filter((p) => !p.estacoes || p.estacoes.includes(estacao)), daEstacao = itens.filter((p) => p.estacoes), sempre = itens.filter((p) => !p.estacoes);
  const grupos = [...new Set(sempre.map((p) => p.grupo))].sort((a, b) => (ORDEM.indexOf(a) + 1 || 50) - (ORDEM.indexOf(b) + 1 || 50));
  useEffect(() => { if (!movimentoReduzido()) gsap.from(raiz.current!.querySelectorAll('.prateleira:first-of-type li'), { y: -26, opacity: 0, duration: 0.4, stagger: 0.02, ease: 'bounce.out', clearProps: 'transform,opacity' }); }, [estacao]);
  return (
    <div ref={raiz} className="vitrine">
      {temEstacao && <div className="vitrine-topo"><SeletorEstacao rotulo="O que está à venda em cada estação" /></div>}
      {temEstacao && <section className="prateleira"><h4>Só nesta estação</h4>{daEstacao.length ? <ul>{daEstacao.map((p) => <Mercadoria key={p.ingles} p={p} />)}</ul> : <p className="vitrine-vazia">No inverno não há sementes de estação. Aproveite para comprar mudas de árvore: elas crescem até na neve.</p>}</section>}
      {grupos.map((g) => <section key={g} className="prateleira"><h4>{g}</h4><ul>{sempre.filter((p) => p.grupo === g).map((p, i) => <Mercadoria key={`${p.ingles}-${i}`} p={p} />)}</ul></section>)}
    </div>
  );
}

function Retrato({ p, nota }: { p: Pessoa; nota: string }) {
  return <li><Elo para={`/moradores/${p.id}`}><img data-voa src={p.imagem} alt="" width="96" height="96" /><strong>{p.nome}</strong><small>{nota}</small></Elo></li>;
}

/** O prédio aberto: quem mora, quem está lá agora e a loja. */
export function Casa({ local: l, pessoas, minutos, dia, lojaAberta, abrirLoja, voltar }: { local: Local; pessoas: Pessoa[]; minutos: number; dia: number; lojaAberta: boolean; abrirLoja: (sim: boolean) => void; voltar: () => void }) {
  const raiz = useRef<HTMLElement>(null), titulo = useRef<HTMLHeadingElement>(null), vitrine = useRef<HTMLDivElement>(null), m = MAPAS[l.mapa], [abrindo, setAbrindo] = useState(() => !movimentoReduzido());
  const donos = l.moradores.map((id) => pessoas.find((p) => p.id === id)!), visitas = pessoas.filter((p) => p.local === l.id && !l.moradores.includes(p.id)), agora = situacao(l, minutos, diaDaSemana(dia).id);
  useEffect(() => {
    titulo.current!.focus({ preventScroll: true });
    raiz.current!.scrollIntoView({ block: 'start', behavior: movimentoReduzido() ? 'auto' : 'smooth' });
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape' && !document.querySelector('dialog[open]')) voltar(); };
    addEventListener('keydown', esc);
    if (movimentoReduzido()) return () => removeEventListener('keydown', esc);
    const ctx = gsap.context(() => {
      const gente = raiz.current!.querySelectorAll('.casa-gente li'), linha = gsap.timeline({ onComplete: () => setAbrindo(false) });
      linha
        .fromTo('.porta-e', { xPercent: 0 }, { xPercent: -101, duration: 0.7, ease: 'power3.inOut' }, 0.05).fromTo('.porta-d', { xPercent: 0 }, { xPercent: 101, duration: 0.7, ease: 'power3.inOut' }, 0.05)
        .from('.casa-fachada > *', { y: 40, scaleY: 0.8, transformOrigin: '50% 100%', duration: 0.5, ease: 'back.out(1.8)' }, 0.4);
      if (gente.length) linha.from(gente, { y: 60, opacity: 0, duration: 0.5, stagger: 0.07, ease: 'back.out(1.8)', clearProps: 'transform,opacity' }, 0.5);
    }, raiz.current!);
    return () => { removeEventListener('keydown', esc); ctx.revert(); };
    // Abre uma vez por prédio: o componente é remontado quando o prédio muda.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => { if (lojaAberta) vitrine.current?.scrollIntoView({ block: 'nearest', behavior: movimentoReduzido() ? 'auto' : 'smooth' }); }, [lojaAberta]);
  const casaTodo = (p: Pessoa) => (!p.passo ? p.onde : p.local === l.id ? (p.passo.lugar === 'SebastianRoom' ? 'No porão' : 'Está em casa') : descrever(p.passo));
  return (
    <section ref={raiz} id={l.id} className="casa" aria-labelledby="titulo-casa">
      {abrindo && <><i className="porta porta-e" /><i className="porta porta-d" /></>}
      <div className="casa-topo">
        <div className="casa-fachada">{l.casa ? <img src={CASAS[l.casa]} alt="" /> : <span className="casa-recorte" style={{ aspectRatio: `${l.area[2]} / ${l.area[3]}`, backgroundImage: `url('${m.imagem}')`, backgroundSize: `${(m.largura / l.area[2]) * 100}% ${(m.altura / l.area[3]) * 100}%`, backgroundPosition: `${(l.area[0] / (m.largura - l.area[2])) * 100}% ${(l.area[1] / (m.altura - l.area[3])) * 100}%` }} />}</div>
        <div className="casa-texto">
          <button type="button" className="voltar" onClick={voltar}>Voltar ao mapa</button>
          <h2 id="titulo-casa" ref={titulo} tabIndex={-1}>{l.nome}</h2>
          <p>{l.sobre}</p>
          {l.horario && agora && <p className="casa-horario"><b data-aberto={agora.aberto || undefined}>{agora.texto}</b> Das {horaTexto(l.horario[0])} às {horaTexto(l.horario[1])}{l.fecha?.length ? `. ${l.fecha.length > 3 ? `Só ${DIAS_SEMANA.filter((d) => !l.fecha!.includes(d.id)).map((d) => d.nome).join(' e ')}` : `Fecha: ${l.fecha.map((f) => DIAS_SEMANA.find((d) => d.id === f)!.nome).join(' e ')}`}` : ', todos os dias'}</p>}
          {l.aviso && <p className="nota">{l.aviso}</p>}
          {l.link && <Elo para={l.link.para} className="botao">{l.link.nome}</Elo>}
        </div>
      </div>
      <div className="casa-dentro">
        {donos.length > 0 && <div><h3>Quem mora aqui</h3><ul className="casa-gente">{donos.map((p) => <Retrato key={p.id} p={p} nota={casaTodo(p)} />)}</ul></div>}
        {visitas.length > 0 && <div><h3>De passagem, às {horaTexto(minutos)}</h3><ul className="casa-gente casa-visitas">{visitas.map((p) => <Retrato key={p.id} p={p} nota={p.passo ? `Desde ${horaTexto(p.passo.minutos)}` : ''} />)}</ul></div>}
        {l.servicos && <div><h3>Serviços</h3><ul className="lojas">{l.servicos.map((s) => <li key={s.nome}><span>{s.nome}{s.nota && <small>{s.nota}</small>}</span><strong>{s.preco}</strong></li>)}</ul></div>}
      </div>
      {l.loja && (
        <div ref={vitrine} id={`${l.id}/loja`} className="casa-loja">
          <button type="button" className="balcao" aria-expanded={lojaAberta} onClick={() => abrirLoja(!lojaAberta)}>
            <span className="balcao-itens" aria-hidden="true">{LOJAS[l.loja]!.filter((p) => p.imagem).slice(0, 7).map((p, i) => <img key={i} src={p.imagem!} alt="" />)}</span>
            <strong>{l.nomeLoja}</strong><span>{lojaAberta ? 'Fechar a vitrine' : `Ver os ${LOJAS[l.loja]!.length} itens à venda`}</span>
          </button>
          {lojaAberta && <Vitrine id={l.loja} />}
        </div>
      )}
    </section>
  );
}
export const nomesDe = (l: Local) => l.moradores.map((id) => moradores.find((m) => m.id === id)!.nome);
