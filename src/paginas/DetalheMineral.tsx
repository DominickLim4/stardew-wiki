import { useParams } from 'react-router';
import { minerais, NOME_TIPO, ouro } from '../data/dados';
import { Detalhe, QuemAma } from './Detalhe';
import { Usos } from './Itens';
import NaoEncontrada from './NaoEncontrada';

export default function DetalheMineral() {
  const { id } = useParams();
  const m = minerais.find((x) => x.id === id);
  if (!m) return <NaoEncontrada />;
  const minerio = m.forja && minerais.find((x) => x.nome === m.forja!.minerio || x.id === m.forja!.minerio || x.ingles === m.forja!.minerio);
  return (
    <Detalhe
      tema="pedra" secao={{ nome: 'Minerais', caminho: '/minerais' }} lista={minerais} atual={m.id} nome={m.nome} ingles={m.ingles} imagem={m.imagem}
      resposta={m.fontes[0] ? `${m.fontes[0]}.` : m.forja ? 'Sai da fornalha.' : 'A fonte dos dados não informa onde encontrar.'}
      fatos={[['Tipo', NOME_TIPO[m.tipo]], ...(m.venda ? [['Vende por', ouro(m.venda)] as [string, string]] : [])]}
    >
      {m.fontes.length > 0 && <section><h2>Onde encontrar</h2><ul className="fontes">{m.fontes.map((f) => <li key={f} data-cursor="picareta">{f}</li>)}</ul></section>}
      {m.forja && (
        <section className="forja"><h2>Na fornalha</h2>
          <p className="forja-conta">
            {minerio && <span><img src={minerio.imagem} alt="" /><b>{m.forja.quantidade}</b>{minerio.nome}</span>}
            <span><img src="/sprites/minerais/carvao.png" alt="" /><b>{m.forja.carvao}</b>carvão</span>
            <span><img src={m.imagem} alt="" /><b>{m.forja.minutos >= 60 ? `${Math.floor(m.forja.minutos / 60)}h${m.forja.minutos % 60 ? String(m.forja.minutos % 60).padStart(2, '0') : ''}` : `${m.forja.minutos} min`}</b>no relógio do jogo</span>
          </p>
        </section>
      )}
      <Usos ingles={m.ingles} />
      <QuemAma caminho={`/minerais/${m.id}`} />
    </Detalhe>
  );
}
