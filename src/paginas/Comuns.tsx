import gsap from 'gsap';
import { useRef, useState, type ReactNode } from 'react';
import type { ItemMundo } from '../data/tiposMundo';
import { useEntrada } from '../nucleo/revelar';
import { Elo } from '../nucleo/Transicao';

/** Moldura das páginas que não são catálogo: faixa colorida com título e o miolo embaixo. */
export function Folha({ titulo, resumo, tema, figura, topo, children, classe = '' }: { titulo: string; resumo: string; tema: string; figura?: ReactNode; topo?: ReactNode; children: ReactNode; classe?: string }) {
  const raiz = useRef<HTMLDivElement>(null);
  useEntrada(raiz, () => {
    gsap.from('h1', { y: 60, duration: 0.7, ease: 'back.out(1.6)', delay: 0.2 });
    gsap.from('.folha-corpo > *', { y: 44, opacity: 0, duration: 0.55, stagger: 0.07, ease: 'power3.out', delay: 0.35, clearProps: 'transform,opacity' });
  });
  return (
    <div ref={raiz} className={`folha catalogo ${classe}`} data-tema={tema}>
      <title>{`${titulo} | Stardew Wiki`}</title>
      <header><div className="miolo folha-topo"><div><h1>{titulo}</h1><p>{resumo}</p>{topo}</div>{figura && <div className="folha-figura" aria-hidden="true">{figura}</div>}</div></header>
      <div className="miolo folha-corpo">{children}</div>
    </div>
  );
}

export function Guias<T extends string>({ rotulo, valor, mudar, opcoes }: { rotulo: string; valor: T; mudar: (v: T) => void; opcoes: { id: T; nome: string; nota?: ReactNode }[] }) {
  return <div className="guias" role="group" aria-label={rotulo}>{opcoes.map((o) => <button key={o.id} type="button" aria-pressed={o.id === valor} onClick={() => mudar(o.id)}>{o.nome}{o.nota !== undefined && <small>{o.nota}</small>}</button>)}</div>;
}

export function Peca({ item, nota, quantidade }: { item: ItemMundo; nota?: ReactNode; quantidade?: number | null }) {
  const dentro = <>
    <span className="item-figura">{item.imagem ? <img data-voa src={item.imagem} alt="" loading="lazy" /> : <span aria-hidden="true">?</span>}{quantidade && quantidade > 1 ? <b>{quantidade}</b> : null}</span>
    <span className="item-texto"><strong>{item.nome}</strong>{nota && <small>{nota}</small>}</span>
  </>;
  return item.pagina ? <Elo para={item.pagina} className="item">{dentro}</Elo> : <span className="item">{dentro}</span>;
}
/** Itens citados num texto, pequenos e clicáveis. */
export const Citados = ({ itens }: { itens: ItemMundo[] }) => itens.length === 0 ? null : (
  <ul className="citados">{itens.map((i) => { const d = <>{i.imagem && <img data-voa src={i.imagem} alt="" loading="lazy" />}<span>{i.nome}</span></>; return <li key={i.ingles}>{i.pagina ? <Elo para={i.pagina}>{d}</Elo> : <span>{d}</span>}</li>; })}</ul>
);

/** Texto que estraga surpresa: fica fechado até a pessoa pedir. */
export function Surpresa({ chamada, children }: { chamada: string; children: ReactNode }) {
  const [aberta, abrir] = useState(false);
  return aberta ? <div className="surpresa">{children}</div> : <button type="button" className="surpresa-abrir" onClick={() => abrir(true)}>{chamada}</button>;
}
/** Barra de progresso com a conta escrita. */
export const Progresso = ({ feito, total, nome }: { feito: number; total: number; nome: string }) => <>
  <div className="centro-barra" role="img" aria-label={`${feito} de ${total} ${nome}`}><i style={{ width: `${(feito / total) * 100}%` }} /></div>
  <p className="centro-conta"><strong>{feito}</strong> de {total} {nome}</p>
</>;
export function Recomecar({ vazio, limpar }: { vazio: boolean; limpar: () => void }) {
  const [pedindo, pedir] = useState(false);
  if (vazio) return null;
  return <p className="centro-limpar">{pedindo ? <><span>Apagar tudo que você marcou?</span><button type="button" className="botao" onClick={() => { limpar(); pedir(false); }}>Sim, apagar</button><button type="button" onClick={() => pedir(false)}>Cancelar</button></> : <button type="button" onClick={() => pedir(true)}>Começar de novo</button>}</p>;
}
