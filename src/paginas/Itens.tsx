import type { ReactNode } from 'react';
import { ficha } from '../data/dados';
import type { Ingrediente } from '../data/tipos';
import { usosDe } from '../data/usos';
import { Elo } from '../nucleo/Transicao';

/** Figura e nome de um item, com link quando ele tem página. */
export function Item({ item, quantidade = 1, nota }: Partial<Ingrediente> & { item: string; nota?: ReactNode }) {
  const f = ficha(item);
  const dentro = <>
    <span className="item-figura">{f.imagem ? <img data-voa src={f.imagem} alt="" loading="lazy" /> : <span aria-hidden="true">?</span>}{quantidade > 1 && <b>{quantidade.toLocaleString('pt-BR')}</b>}</span>
    <span className="item-texto"><strong>{f.nome}</strong>{(nota ?? f.onde) && <small>{nota ?? f.onde}</small>}</span>
  </>;
  return f.pagina ? <Elo para={f.pagina} className="item">{dentro}</Elo> : <span className="item">{dentro}</span>;
}
export const ListaItens = ({ lista, vezes = 1 }: { lista: Ingrediente[]; vezes?: number }) => <ul className="lista-itens">{lista.map((i, n) => <li key={`${i.item}-${n}`}><Item item={i.item} quantidade={i.quantidade * vezes} /></li>)}</ul>;

interface Destino { id: string; nome: string; imagem: string; caminho: string }
const Destinos = ({ titulo, lista }: { titulo: string; lista: Destino[] }) => lista.length === 0 ? null : (
  <div><h3>{titulo}</h3><ul className="destinos">{lista.map((d) => <li key={d.id}><Elo para={d.caminho}><img data-voa src={d.imagem} alt="" loading="lazy" /><span>{d.nome}</span></Elo></li>)}</ul></div>
);
/** Onde o item é usado: pratos, coisas para fabricar e conjuntos do Centro Comunitário. */
export function Usos({ ingles }: { ingles: string }) {
  const u = usosDe(ingles);
  if (!u.receitas.length && !u.fabricacao.length && !u.conjuntos.length) return null;
  return (
    <section className="usos"><h2>Para que serve</h2>
      <Destinos titulo="Na cozinha" lista={u.receitas.map((r) => ({ ...r, caminho: `/receitas/${r.id}` }))} />
      <Destinos titulo="No artesanato" lista={u.fabricacao.map((f) => ({ ...f, caminho: `/artesanato/${f.id}` }))} />
      <Destinos titulo="No Centro Comunitário" lista={u.conjuntos.map((c) => ({ ...c, caminho: `/centro-comunitario#${c.sala}` }))} />
    </section>
  );
}
