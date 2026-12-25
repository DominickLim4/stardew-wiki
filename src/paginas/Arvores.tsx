import gsap from 'gsap';
import { useEffect, useRef, useState } from 'react';
import { listaEstacoes, ouro } from '../data/dados';
import dados from '../data/mundo/arvores.json';
import type { Arvore } from '../data/tiposMundo';
import { useAlvo } from '../nucleo/alvo';
import { SeletorEstacao, useEstacao } from '../nucleo/Estacao';
import { movimentoReduzido } from '../nucleo/movimento';
import { Folha, Peca } from './Comuns';

const ARVORES = dados as unknown as Arvore[], FRUTIFERAS = ARVORES.filter((a) => a.frutifera), SILVESTRES = ARVORES.filter((a) => !a.frutifera);
const DIAS = 28;
/** O desenho da árvore pronta traz as quatro estações lado a lado. */
const QUADRO = { primavera: 0, verao: 1, outono: 2, inverno: 3 };

/** Pomar em que o dia faz todas as árvores crescerem juntas. */
function Pomar() {
  const { estacao } = useEstacao(), [dia, setDia] = useState(DIAS), [correndo, correr] = useState(false), cena = useRef<HTMLUListElement>(null), pronta = dia >= DIAS, fase = Math.min(4, Math.floor(dia / 7));
  useEffect(() => {
    if (!correndo) return;
    const id = setInterval(() => setDia((d) => { if (d >= DIAS) { correr(false); return d; } return d + 1; }), 130);
    return () => clearInterval(id);
  }, [correndo]);
  useEffect(() => { if (!movimentoReduzido() && cena.current) gsap.fromTo(cena.current.querySelectorAll('.pomar-arvore'), { scaleY: 0.86, scaleX: 1.08 }, { scaleY: 1, scaleX: 1, duration: 0.5, stagger: 0.03, ease: 'back.out(3)', transformOrigin: '50% 100%' }); }, [fase]);
  return (
    <section className="pomar" aria-labelledby="titulo-pomar">
      <div className="pomar-topo"><h2 id="titulo-pomar">Toda frutífera leva 28 dias</h2><SeletorEstacao /></div>
      <ul ref={cena} className="pomar-cena">{FRUTIFERAS.map((a) => { const da = pronta && a.estacoes!.includes(estacao); return <li key={a.id} data-da={da || undefined}><a href={`#${a.id}`} aria-label={`${a.nome}${da ? ', com fruta agora' : ''}`} onClick={(e) => { e.preventDefault(); document.getElementById(a.id)?.scrollIntoView({ block: 'center', behavior: movimentoReduzido() ? 'auto' : 'smooth' }); }}><span className="pomar-arvore"><img src={a.fases[fase] ?? a.imagem} alt="" style={{ objectPosition: `${pronta ? (QUADRO[estacao] * 100) / 3 : 0}% 0` }} />{da && a.produto?.imagem && [0, 1, 2].map((i) => <img key={i} className="pomar-fruta" src={a.produto!.imagem!} alt="" style={{ '--i': i } as React.CSSProperties} />)}</span></a></li>; })}</ul>
      <div className="pomar-controle"><button type="button" className="botao" onClick={() => { if (!correndo) setDia(0); correr(!correndo); }}>{correndo ? 'Parar' : 'Ver crescer'}</button><label><span>{dia === 0 ? 'Muda recém-plantada' : pronta ? 'Dia 28: árvore pronta' : `Dia ${dia}`}</span><input type="range" min={0} max={DIAS} value={dia} onChange={(e) => { correr(false); setDia(Number(e.target.value)); }} /></label></div>
      <p>Depois de pronta, dá uma fruta por dia na estação dela, e guarda até três. Na estufa e na Ilha Gengibre, dá o ano todo.</p>
    </section>
  );
}

export default function Arvores() {
  useAlvo();
  const { estacao } = useEstacao();
  return (
    <Folha titulo="Árvores" tema="pasto" classe="arvores" resumo="Frutíferas para plantar uma vez e colher sempre, e silvestres para tirar madeira e seiva.">
      <Pomar />
      <section><h2>Frutíferas</h2>
        <ul className="arvores-lista">{FRUTIFERAS.map((a) => (
          <li key={a.id} id={a.id} data-agora={a.estacoes!.includes(estacao) || undefined}><img src={a.imagem} alt="" loading="lazy" /><div><h3>{a.nome}</h3><p className="ingles" lang="en">{a.ingles}</p><p className="arvore-quando">{listaEstacoes(a.estacoes!)}</p>{a.produto && <Peca item={a.produto} nota={`${ouro(a.produto.venda)} cada`} />}
            <p>{a.dica}</p>{a.precos.length > 0 && <ul className="lojas">{a.precos.map((p) => <li key={p.lugar}><span>Muda: {p.lugar}</span><strong>{ouro(p.preco)}</strong></li>)}</ul>}</div></li>))}</ul></section>
      <section><h2>Como plantar uma frutífera</h2><ul className="arvores-regras"><li><strong>Espaço livre em volta</strong>Deixe os 8 ladrilhos ao redor vazios até ela ficar pronta. Com algo no caminho, ela para de crescer.</li><li><strong>Não precisa regar</strong>Ela cresce em qualquer estação, até no inverno.</li><li><strong>Fica melhor com os anos</strong>A cada ano depois de pronta, a fruta sobe de qualidade: prata, ouro e, no terceiro ano, irídio.</li></ul></section>
      <section><h2>Silvestres</h2><p className="chamada">Coloque um extrator no tronco para tirar a seiva. O machado dá madeira.</p>
        <ul className="arvores-lista">{SILVESTRES.map((a) => <li key={a.id} id={a.id}><img src={a.imagem} alt="" loading="lazy" /><div><h3>{a.nome}</h3><p className="ingles" lang="en">{a.ingles}</p>{a.muda && <p className="arvore-quando arvore-muda"><img src={a.muda.imagem} alt="" />Nasce de {a.muda.nome}</p>}{a.produto && <Peca item={a.produto} nota={`${ouro(a.produto.venda)} cada`} />}<p>{a.dica}</p></div></li>)}</ul></section>
    </Folha>
  );
}
