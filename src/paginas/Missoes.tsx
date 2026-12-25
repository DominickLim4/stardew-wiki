import { useState, type ReactNode } from 'react';
import { moradores } from '../data/dados';
import dados from '../data/mundo/missoes.json';
import type { ItemMundo, Missao, Pedido } from '../data/tiposMundo';
import { alvoInicial, useAlvo } from '../nucleo/alvo';
import { useMarcados } from '../nucleo/marcados';
import { Citados, Folha, Guias, Progresso, Recomecar, Surpresa } from './Comuns';

const MISSOES = dados.missoes as Missao[], PEDIDOS = dados.pedidos as Pedido[], VALIDAS: ReadonlySet<string> = new Set([...MISSOES, ...PEDIDOS].map((m) => m.id));
const GRUPOS = [...dados.grupos.map((g) => ({ ...g, ids: MISSOES.filter((m) => m.grupo === g.id).map((m) => m.id) })),
  { id: 'pedidos', nome: 'Pedidos especiais', resumo: 'Ficam no quadro ao lado da casa do prefeito a partir do dia 2 do outono do primeiro ano. Toda segunda entram dois novos, e você escolhe um.', ids: PEDIDOS.filter((p) => !p.qi).map((p) => p.id) },
  { id: 'qi', nome: 'Desafios do Sr. Qi', resumo: 'Ficam na Sala das Nozes do Sr. Qi, na Ilha Gengibre, e pagam em gemas Qi.', ids: PEDIDOS.filter((p) => p.qi).map((p) => p.id) }];
const grupoDe = (id: string) => GRUPOS.find((g) => g.ids.includes(id))?.id;

function Ficha({ id, nome, ingles, feita, marcar, quando, faca, premio, itens, segredo, imagem }: { id: string; nome: string; ingles: string; feita: boolean; marcar: () => void; quando: string; faca: string; premio: string; itens: ItemMundo[]; segredo?: boolean; imagem?: string | null }) {
  const corpo: ReactNode = <><p>{faca}.</p><Citados itens={itens} /><p className="missao-premio"><b>Prêmio</b> {premio}</p></>;
  return (
    <li id={id} className="missao" data-feito={feita || undefined}>
      <label><input type="checkbox" className="caixinha" checked={feita} onChange={marcar} /><span><strong>{nome}</strong><small lang="en">{ingles}</small></span>{imagem && <img src={imagem} alt="" width="56" height="56" loading="lazy" />}</label>
      <p className="missao-quando">{quando}</p>
      {segredo ? <Surpresa chamada="Mostrar o que fazer">{corpo}</Surpresa> : corpo}
    </li>
  );
}

export default function Missoes() {
  const { marcados, alternar, limpar } = useMarcados('missoes', VALIDAS), [atual, setAtual] = useState(() => grupoDe(alvoInicial()) ?? 'comeco'), g = GRUPOS.find((x) => x.id === atual)!;
  useAlvo((id) => { const x = grupoDe(id); if (x) setAtual(x); });
  return (
    <Folha titulo="Missões" tema="madeira" resumo="O que cada pessoa pede, onde achar o que falta e o que você ganha." topo={<Progresso feito={marcados.size} total={VALIDAS.size} nome="missões feitas" />}>
      <Guias rotulo="Tipo de missão" valor={atual} mudar={setAtual} opcoes={GRUPOS.map((x) => ({ id: x.id, nome: x.nome, nota: `${x.ids.filter((i) => marcados.has(i)).length}/${x.ids.length}` }))} />
      <p className="chamada">{g.resumo}</p>
      <ul className="missoes" key={atual}>
        {atual === 'pedidos' || atual === 'qi'
          ? PEDIDOS.filter((p) => p.qi === (atual === 'qi')).map((p) => <Ficha key={p.id} {...p} feita={marcados.has(p.id)} marcar={() => alternar(p.id)} quando={`${p.qi ? '' : `${moradores.find((m) => m.id === p.quem)?.nome ?? p.quem}, `}${p.dias} dias${p.repete ? '. Pode aparecer de novo' : ''}`} />)
          : MISSOES.filter((m) => m.grupo === atual).map((m) => <Ficha key={m.id} {...m} feita={marcados.has(m.id)} marcar={() => alternar(m.id)} quando={m.comeca} segredo={atual === 'segredo'} />)}
      </ul>
      <p className="nota">Além dessas, o quadro na frente do armazém traz pedidos diários de moradores: entregar um item, pescar, minerar ou caçar monstros. Valem ouro e amizade, e somem em dois dias.</p>
      <Recomecar vazio={!marcados.size} limpar={limpar} />
    </Folha>
  );
}
