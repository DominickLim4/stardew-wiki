import gsap from 'gsap';
import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { criarVale, type EstadoLote, type Lote, type Vale } from '../cena/vale';
import { listaEstacoes, ouro, plantacoes } from '../data/dados';
import type { IdEstacao, Plantacao } from '../data/tipos';
import { useBusca } from '../nucleo/Busca';
import { SeletorEstacao, useEstacao } from '../nucleo/Estacao';
import { useEntrada } from '../nucleo/revelar';
import { Elo } from '../nucleo/Transicao';

const COLUNAS = 8, LINHAS = 3;
const PREFERIDAS: Record<IdEstacao, string[]> = {
  primavera: ['Cauliflower', 'Strawberry', 'Tulip', 'Parsnip', 'Potato', 'Kale', 'Blue Jazz', 'Rhubarb'],
  verao: ['Melon', 'Blueberry', 'Sunflower', 'Tomato', 'Radish', 'Starfruit', 'Hot Pepper', 'Poppy'],
  outono: ['Pumpkin', 'Cranberries', 'Eggplant', 'Fairy Rose', 'Yam', 'Bok Choy', 'Amaranth', 'Beet'],
  inverno: ['Powdermelon'],
};
const daEstacao = (e: IdEstacao) => PREFERIDAS[e].map((n) => plantacoes.find((p) => p.ingles === n)).filter((p): p is Plantacao => !!p);

function semear(e: IdEstacao): Lote[] {
  const lista = daEstacao(e);
  return Array.from({ length: COLUNAS * LINHAS }, (_, i) => {
    const planta = lista[(i % COLUNAS) % lista.length]!, linha = Math.floor(i / COLUNAS);
    const estado: EstadoLote = linha === 0 ? 'pronta' : linha === 1 ? 'crescendo' : i % COLUNAS < 3 ? 'semente' : i % COLUNAS < 6 ? 'terra' : 'mato';
    return { estado, planta, fase: estado === 'pronta' ? planta.pronta : estado === 'crescendo' ? 1 + (i % 2) : 0, molhado: estado === 'crescendo', desde: 0 };
  });
}

const PROXIMO: Record<EstadoLote, { acao: string; cursor: string }> = {
  mato: { acao: 'arar', cursor: 'enxada' }, terra: { acao: 'plantar', cursor: 'semente' }, semente: { acao: 'regar', cursor: 'regador' },
  crescendo: { acao: 'crescendo', cursor: '' }, pronta: { acao: 'colher', cursor: 'foice' },
};

export function Abertura() {
  const { estacao } = useEstacao();
  const { abrir } = useBusca();
  const raiz = useRef<HTMLElement>(null), tela = useRef<HTMLCanvasElement>(null), canteiro = useRef<HTMLDivElement>(null);
  const vale = useRef<Vale>(null);
  const [lotes, setLotes] = useState(() => semear(estacao));
  const atuais = useRef(lotes);
  atuais.current = lotes;
  const [colhida, setColhida] = useState<Plantacao | null>(null);
  const [ativo, setAtivo] = useState(0);
  const estacaoPlantada = useRef(estacao);
  // O mouse age ao apertar (dá para arrastar); toque e teclado agem no clique, para não atrapalhar a rolagem.
  const peloMouse = useRef(false);

  useEffect(() => {
    vale.current = criarVale(tela.current!, canteiro.current!, () => atuais.current, estacaoPlantada.current);
    return () => vale.current?.destruir();
  }, []);
  useEffect(() => {
    if (estacaoPlantada.current === estacao) return;
    estacaoPlantada.current = estacao;
    vale.current?.mudarEstacao(estacao);
    setLotes(semear(estacao).map((l) => ({ ...l, desde: performance.now() + 350 })));
    setColhida(null);
  }, [estacao]);
  // O tempo passa: quem foi regado cresce uma fase por vez.
  useEffect(() => {
    const id = setInterval(() => {
      if (document.hidden) return;
      setLotes((ls) => (ls.some((l) => l.estado === 'crescendo' && l.desde > 1) ? ls.map((l) => {
        if (l.estado !== 'crescendo' || l.desde <= 1) return l;
        const fase = l.fase + 1;
        return { ...l, fase, estado: fase >= l.planta.pronta ? 'pronta' : 'crescendo', molhado: fase < l.planta.pronta, desde: performance.now() };
      }) : ls));
    }, 750);
    return () => clearInterval(id);
  }, []);
  useEffect(() => { document.dispatchEvent(new Event('cursor-reavaliar')); }, [lotes]);
  useEffect(() => {
    const soltar = () => setTimeout(() => { peloMouse.current = false; });
    addEventListener('pointerup', soltar);
    return () => removeEventListener('pointerup', soltar);
  }, []);

  useEntrada(raiz, () => {
    gsap.from('.abertura h1 span', { yPercent: 110, duration: 0.9, stagger: 0.07, ease: 'back.out(1.5)', delay: 0.25 });
    gsap.from('.abertura-texto > :not(h1), .canteiro-aviso', { y: 26, opacity: 0, duration: 0.6, stagger: 0.08, ease: 'power3.out', delay: 0.6 });
  });

  const agir = (i: number) => {
    const l = atuais.current[i]!;
    const agora = performance.now();
    let novo: Lote;
    if (l.estado === 'mato') { novo = { ...l, estado: 'terra' }; vale.current?.efeito(i, 'arar'); }
    else if (l.estado === 'terra') { novo = { ...l, estado: 'semente', fase: 0, desde: agora }; vale.current?.efeito(i, 'semear'); }
    else if (l.estado === 'semente') { novo = { ...l, estado: 'crescendo', molhado: true, desde: agora }; vale.current?.efeito(i, 'regar'); }
    else if (l.estado === 'pronta') { novo = { ...l, estado: 'terra', molhado: false, fase: 0 }; vale.current?.efeito(i, 'colher', l.planta.imagem); setColhida(l.planta); }
    // As plantas do meio começam paradas; um clique também as rega.
    else if (l.desde <= 1) { novo = { ...l, desde: agora }; vale.current?.efeito(i, 'regar'); }
    else return;
    atuais.current = atuais.current.map((x, k) => (k === i ? novo : x));
    setLotes(atuais.current);
  };
  const teclas = (e: KeyboardEvent, i: number) => {
    const passo = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: COLUNAS, ArrowUp: -COLUNAS }[e.key];
    if (!passo) return;
    e.preventDefault();
    const novo = i + passo;
    if (novo < 0 || novo >= lotes.length) return;
    setAtivo(novo);
    (canteiro.current!.children[novo] as HTMLElement).focus();
  };

  return (
    <section ref={raiz} className="abertura" aria-labelledby="titulo-inicio">
      <canvas ref={tela} className="abertura-cena" aria-hidden="true" />
      <div className="abertura-texto">
        <h1 id="titulo-inicio" aria-label="O vale inteiro na ponta da enxada">
          {['O vale inteiro', 'na ponta', 'da enxada'].map((l) => <i key={l} aria-hidden="true"><span>{l}</span></i>)}
        </h1>
        <p>O guia de Stardew Valley para descobrir o que plantar, pescar, minerar e dar de presente.</p>
        <button type="button" className="campo-falso" data-cursor="lupa" onClick={() => abrir()}>
          <img src="/sprites/cena/lupa.png" alt="" width="32" height="32" /><span>O que você procura?</span><kbd>/</kbd>
        </button>
        <SeletorEstacao rotulo="Mudar a estação do vale" />
      </div>
      <div ref={canteiro} className="canteiro" role="group" aria-label="Canteiro para experimentar. Use as setas para andar entre os lotes.">
        {lotes.map((l, i) => {
          const p = l.estado === 'crescendo' && l.desde <= 1 ? { acao: 'regar', cursor: 'regador' } : PROXIMO[l.estado];
          return (
            <button
              key={i} type="button" tabIndex={i === ativo ? 0 : -1} data-cursor={p.cursor === 'semente' ? l.planta.semente : p.cursor || undefined}
              aria-label={`Lote ${i + 1}, ${l.planta.nome}: ${p.acao}`} onFocus={() => setAtivo(i)} onKeyDown={(e) => teclas(e, i)}
              onClick={() => { if (peloMouse.current) peloMouse.current = false; else agir(i); }}
              onPointerDown={(e) => { if (e.pointerType === 'mouse' && e.button === 0) { peloMouse.current = true; agir(i); } }}
              onPointerEnter={(e) => { if (e.pointerType === 'mouse' && e.buttons === 1) agir(i); }}
            />
          );
        })}
      </div>
      <p className="canteiro-aviso" role="status">
        {colhida
          ? <Elo para={`/plantacoes/${colhida.id}`}><img data-voa src={colhida.imagem} alt="" /><span><strong>{colhida.nome}</strong> {listaEstacoes(colhida.estacoes)}, {colhida.dias} dias, {ouro(colhida.venda)}</span></Elo>
          : <span>A terra é sua: are, plante, regue e colha.</span>}
      </p>
    </section>
  );
}
