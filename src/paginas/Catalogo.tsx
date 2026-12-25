import gsap from 'gsap';
import { Flip } from 'gsap/Flip';
import { useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { normalizar } from '../data/busca';
import { movimentoReduzido } from '../nucleo/movimento';
import { useEntrada } from '../nucleo/revelar';
import { Elo } from '../nucleo/Transicao';

gsap.registerPlugin(Flip);

export interface ItemCatalogo { id: string; nome: string; ingles: string; imagem: string; caminho: string; detalhe: string; quadros?: string[]; tom?: string }

/** Sprite que, sob o mouse ou foco, passa pelas fases de crescimento. */
function Figura({ item, animando }: { item: ItemCatalogo; animando: boolean }) {
  const [q, setQ] = useState(-1);
  useLayoutEffect(() => {
    if (!animando || !item.quadros || movimentoReduzido()) { setQ(-1); return; }
    let i = 0;
    setQ(0);
    const id = setInterval(() => { i++; setQ(i >= item.quadros!.length ? -1 : i); if (i >= item.quadros!.length) clearInterval(id); }, 170);
    return () => clearInterval(id);
  }, [animando, item.quadros]);
  return <img data-voa={item.imagem} src={q >= 0 ? item.quadros![q] : item.imagem} alt="" loading="lazy" />;
}

function Ficha({ item }: { item: ItemCatalogo }) {
  const [sobre, setSobre] = useState(false);
  return (
    <li data-flip-id={item.id}>
      <Elo para={item.caminho} data-tom={item.tom} onPointerEnter={() => setSobre(true)} onPointerLeave={() => setSobre(false)} onFocus={() => setSobre(true)} onBlur={() => setSobre(false)}>
        <span className="ficha-figura"><Figura item={item} animando={sobre} /></span>
        <strong>{item.nome}</strong><span className="ficha-detalhe">{item.detalhe}</span>
      </Elo>
    </li>
  );
}

export function Catalogo({ titulo, resumo, itens, total, filtros, limpar, tema, antes: topo, depois }: { titulo: string; resumo: string; itens: ItemCatalogo[]; total: number; filtros: ReactNode; limpar: () => void; tema: string; antes?: ReactNode; depois?: ReactNode }) {
  const raiz = useRef<HTMLDivElement>(null), lista = useRef<HTMLUListElement>(null);
  const [texto, setTexto] = useState('');
  const visiveis = itens.filter((i) => !texto || normalizar(`${i.nome} ${i.ingles}`).includes(normalizar(texto)));
  const chave = visiveis.map((i) => i.id).join();
  const antes = useRef<{ chave: string; estado: Flip.FlipState } | null>(null);

  // Quem sobra desliza para o novo lugar; quem entra brota.
  useLayoutEffect(() => {
    const anterior = antes.current;
    if (anterior && anterior.chave !== chave && !movimentoReduzido()) {
      Flip.from(anterior.estado, {
        targets: lista.current!.children, duration: 0.5, ease: 'power3.inOut', scale: true,
        onEnter: (els) => gsap.fromTo(els, { scale: 0.5, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.35, ease: 'back.out(2)' }),
      });
    }
    antes.current = { chave, estado: Flip.getState(lista.current!.children) };
  }, [chave]);
  useEntrada(raiz, () => {
    gsap.from('h1', { y: 60, duration: 0.7, ease: 'back.out(1.6)', delay: 0.2 });
    gsap.from([...lista.current!.children].slice(0, 24), { y: 50, scale: 0.7, opacity: 0, duration: 0.5, stagger: 0.02, ease: 'back.out(1.8)', delay: 0.25, clearProps: 'transform,opacity' });
  });

  return (
    <div ref={raiz} className="catalogo" data-tema={tema}>
      <title>{`${titulo} | Stardew Wiki`}</title>
      <header><div className="miolo"><h1>{titulo}</h1><p>{resumo}</p></div></header>
      {topo}
      <div className="filtros"><div className="miolo">
        <input type="search" value={texto} onChange={(e) => setTexto(e.target.value)} placeholder="Filtrar por nome" aria-label={`Filtrar ${titulo.toLowerCase()} por nome`} />
        {filtros}
        <p role="status">{visiveis.length} de {total}</p>
      </div></div>
      <div className="miolo">
        <ul ref={lista} className="fichas">{visiveis.map((i) => <Ficha key={i.id} item={i} />)}</ul>
        {!visiveis.length && <div className="vazio"><img src="/sprites/cena/espantalho.png" alt="" width="72" height="144" /><p>Nada por aqui com esses filtros.</p><button type="button" className="botao" onClick={() => { setTexto(''); limpar(); }}>Limpar filtros</button></div>}
      </div>
      {depois && <section className="miolo catalogo-licao" aria-label="Veja como se faz">{depois}</section>}
    </div>
  );
}

export function Opcoes<T extends string>({ rotulo, valor, mudar, opcoes }: { rotulo: string; valor: T; mudar: (v: T) => void; opcoes: { id: T; nome: string }[] }) {
  return <label className="escolha"><span>{rotulo}</span><select value={valor} onChange={(e) => mudar(e.target.value as T)}>{opcoes.map((o) => <option key={o.id} value={o.id}>{o.nome}</option>)}</select></label>;
}
