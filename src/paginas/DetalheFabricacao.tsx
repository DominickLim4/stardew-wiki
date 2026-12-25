import { useState } from 'react';
import { useParams } from 'react-router';
import { fabricacao, minerais, NOME_FABRICACAO, ouro, tempoDeJogo } from '../data/dados';
import type { Fabricacao, Ingrediente } from '../data/tipos';
import { chaveDe } from '../data/usos';
import { Detalhe, QuemAma } from './Detalhe';
import { Item, Usos } from './Itens';
import NaoEncontrada from './NaoEncontrada';
import { Preparo } from './Preparo';

interface Linha { chave: string; entra: Ingrediente[]; alternativas: boolean; item: string; tempo: string; vale: string }
/** O que a máquina transforma. A Fornalha vem dos minerais; as outras, dos produtos artesanais. */
function linhasDe(f: Fabricacao): Linha[] {
  const barras = f.ingles === 'Furnace' ? minerais.filter((m) => m.forja && m.forja.minerio).map((m) => {
    const minerio = minerais.find((x) => x.nome === m.forja!.minerio)!;
    return { chave: m.id, item: chaveDe(m.ingles), alternativas: false, entra: [{ item: chaveDe(minerio.ingles), quantidade: m.forja!.quantidade }, { item: 'coal', quantidade: m.forja!.carvao }], tempo: tempoDeJogo(m.forja!.minutos), vale: m.venda ? ouro(m.venda) : '' };
  }) : [];
  return [...barras, ...f.produz.map((p) => ({ chave: p.item, item: p.item, entra: p.entra, alternativas: p.entra.length > 1, tempo: p.minutos === null ? 'De 1h a 2 dias, conforme o que entra' : tempoDeJogo(p.minutos), vale: p.venda ? ouro(p.venda) : (p.formula ?? '') }))];
}

export default function DetalheFabricacao() {
  const { id } = useParams();
  const f = fabricacao.find((x) => x.id === id);
  const [vezes, setVezes] = useState(1);
  if (!f) return <NaoEncontrada />;
  const linhas = linhasDe(f);
  return (
    <Detalhe
      tema="madeira" secao={{ nome: 'Artesanato', caminho: '/artesanato' }} lista={fabricacao} atual={f.id} nome={f.nome} ingles={f.ingles} imagem={f.imagem} resposta={`${f.fonte}.`}
      fatos={[['Tipo', NOME_FABRICACAO[f.categoria]], ['Materiais', `${f.ingredientes.length} ${f.ingredientes.length === 1 ? 'tipo' : 'tipos'}`], ...(f.quantidade > 1 ? [['Cada vez rende', `${f.quantidade} unidades`] as [string, string]] : [])]}
    >
      <Preparo key={f.id} modo="bancada" ingredientes={f.ingredientes} nome={f.nome} imagem={f.imagem} rende={f.quantidade} quantos={{ valor: vezes, mudar: setVezes }} />
      {linhas.length > 0 && (
        <section><h2>O que ela faz</h2>
          <ul className="transforma">{linhas.map((l) => (
            <li key={l.chave}>
              <div className="transforma-entra" data-ou={l.alternativas || undefined}>{l.entra.map((e) => <Item key={e.item} item={e.item} quantidade={e.quantidade} nota="" />)}</div>
              <div className="transforma-tempo"><img src={f.imagem} alt="" /><span>{l.tempo}</span></div>
              <Item item={l.item} nota={l.vale && `Vende por ${l.vale}`} />
            </li>
          ))}</ul>
          {linhas.some((l) => l.alternativas) && <p className="nota">Quando aparece mais de uma entrada na mesma linha, basta uma delas.</p>}
        </section>
      )}
      {f.adega.length > 0 && (
        <section><h2>Quanto tempo no {f.nome.toLowerCase()}</h2>
          <div className="rolavel"><table className="adega"><thead><tr><th scope="col">Bebida ou queijo</th><th scope="col">Prata</th><th scope="col">Ouro</th><th scope="col">Irídio</th></tr></thead>
            <tbody>{f.adega.map((a) => <tr key={a.item}><th scope="row"><Item item={a.item} nota="" /></th><td>{a.prata} dias</td><td>{a.ouro} dias</td><td>{a.iridio} dias</td></tr>)}</tbody></table></div>
          <p className="nota">Com qualidade irídio, o preço dobra. Funciona só no porão da casa.</p>
        </section>
      )}
      <Usos ingles={f.ingles} />
      <QuemAma caminho={`/artesanato/${f.id}`} />
    </Detalhe>
  );
}
