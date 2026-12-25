import { useParams } from 'react-router';
import { ESTACOES, listaEstacoes, NOME_CATEGORIA, ouro, peixes } from '../data/dados';
import { faixas, HORA_FINAL, HORA_INICIAL, rotuloHora } from '../data/pesca';
import { Detalhe, QuemAma } from './Detalhe';
import { Usos } from './Itens';
import NaoEncontrada from './NaoEncontrada';

const HORAS = Array.from({ length: HORA_FINAL - HORA_INICIAL }, (_, i) => HORA_INICIAL + i);
const TEMPO = { qualquer: 'Sol ou chuva', chuva: 'Só com chuva', sol: 'Só com sol' };

export default function DetalhePeixe() {
  const { id } = useParams();
  const p = peixes.find((x) => x.id === id);
  if (!p) return <NaoEncontrada />;
  const janelas = faixas(p.horario), vara = p.categoria === 'comum' || p.categoria === 'lendario';
  const nivel = p.dificuldade === null ? null : p.dificuldade < 35 ? 'tranquilo' : p.dificuldade < 65 ? 'médio' : p.dificuldade < 90 ? 'difícil' : 'muito difícil';
  return (
    <Detalhe
      tema="azul" secao={{ nome: 'Peixes', caminho: '/peixes' }} lista={peixes} atual={p.id} nome={p.nome} ingles={p.ingles} imagem={p.imagem}
      resposta={`${p.lugar}.`}
      fatos={[['Estação', listaEstacoes(p.estacoes)], ...(p.clima ? [['Tempo', TEMPO[p.clima]] as [string, string]] : []), ['Vende por', ouro(p.venda)], ['Tipo', NOME_CATEGORIA[p.categoria]]]}
    >
      {vara && (
        <section className="horario"><h2>{p.horario ? `Morde das ${p.horario}` : 'Morde a qualquer hora'}</h2>
          <div className="horario-faixa" role="img" aria-label={p.horario ?? 'O dia todo'}>{HORAS.map((h) => <i key={h} data-morde={janelas.some(([a, b]) => h >= a && h < b) || undefined} style={{ '--i': h - HORA_INICIAL } as React.CSSProperties}>{h % 4 === 2 && <span>{rotuloHora(h)}</span>}</i>)}</div>
          <ul className="horario-estacoes">{ESTACOES.map((e) => <li key={e.id} data-sim={p.estacoes.includes(e.id) || undefined}>{e.nome}<span className="so-leitor">{p.estacoes.includes(e.id) ? ': sim' : ': não'}</span></li>)}</ul>
        </section>
      )}
      {nivel && p.dificuldade !== null && (
        <section className="luta"><div><h2>Na linha, é {nivel}</h2><p>Dificuldade {p.dificuldade}. Quanto maior o número, mais o peixe pula dentro da barra.</p></div>
          <div className="luta-barra" aria-hidden="true" style={{ '--t': `${(5.2 - Math.min(110, p.dificuldade) * 0.038).toFixed(2)}s` } as React.CSSProperties}><i /><img src={p.imagem} alt="" /></div>
        </section>
      )}
      {p.categoria === 'covo' && <section><h2>Como pegar</h2><p>Coloque um covo na água com isca e volte no dia seguinte. Não precisa de vara.</p></section>}
      <Usos ingles={p.ingles} />
      <QuemAma caminho={`/peixes/${p.id}`} />
    </Detalhe>
  );
}
