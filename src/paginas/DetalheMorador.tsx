import { useParams } from 'react-router';
import { moradores, nomeEstacao } from '../data/dados';
import { casaDe } from '../data/locais';
import dadosGente from '../data/mundo/gente.json';
import type { Gente } from '../data/tiposMundo';
import { Elo } from '../nucleo/Transicao';
import { Rotina } from '../vila/Rotina';
import { Citados, Surpresa } from './Comuns';
import { Detalhe } from './Detalhe';
import NaoEncontrada from './NaoEncontrada';

const GENTE = dadosGente as unknown as Record<string, Gente>;

export default function DetalheMorador() {
  const { id } = useParams();
  const m = moradores.find((x) => x.id === id);
  if (!m) return <NaoEncontrada />;
  const g = GENTE[m.id]!, casa = casaDe(m.id);
  const data = m.aniversario ? `${m.aniversario.dia} ${m.aniversario.estacao === 'primavera' ? 'da' : 'do'} ${nomeEstacao(m.aniversario.estacao).toLowerCase()}` : 'Não tem';
  return (
    <Detalhe
      tema="ouro" secao={{ nome: 'Moradores', caminho: '/moradores' }} lista={moradores} atual={m.id} nome={m.nome} ingles={m.ingles} imagem={m.imagem}
      resposta={m.ama.length ? `Na dúvida, leve ${m.ama[0]!.nome.toLowerCase()}.` : 'Ainda não temos os presentes favoritos.'}
      fatos={[['Aniversário', data], ['Onde mora', casa ? <Elo para={`/vila#${casa.id}`}>{m.endereco}</Elo> : m.endereco], ['O que faz', m.ocupacao], ['Casamento', m.casavel ? 'Dá para casar' : 'Só amizade']]}
    >
      <section className="historia">
        <div><h2>Quem é {m.nome}</h2><p className="historia-abre">{g.abre}</p>{g.nota && <p className="nota">{g.nota}</p>}</div>
        <div className="historia-fundo"><Surpresa chamada="Mostrar o que você só descobre com amizade (contém spoilers)">
          <p>{g.fundo}</p>
          {g.eventos.length > 0 && <><h3>Eventos de coração</h3><ol className="coracoes">{g.eventos.map((e, i) => <li key={i}><b><i aria-hidden="true" />{e.coracoes}<span className="so-leitor"> corações</span></b><span>{e.texto}</span></li>)}</ol></>}
        </Surpresa></div>
      </section>
      <section><h2>Presentes que ama</h2>
        <ul className="presentes">
          {m.ama.map((a) => {
            const dentro = <>{a.imagem && <img data-voa src={a.imagem} alt="" />}<strong>{a.nome}</strong><small lang="en">{a.ingles}</small></>;
            return <li key={a.ingles}>{a.pagina ? <Elo para={a.pagina}>{dentro}</Elo> : <div>{dentro}</div>}</li>;
          })}
        </ul>
        <p className="nota">Até dois presentes por semana, um por dia. No aniversário, a amizade ganha vale oito vezes mais.</p>
        {(g.gosta.length > 0 || g.odeia.length > 0) && <div className="gosta-odeia">
          {g.gosta.length > 0 && <div><h3>Também gosta</h3><Citados itens={g.gosta} /></div>}
          {g.odeia.length > 0 && <div><h3>Não leve de jeito nenhum</h3><Citados itens={g.odeia} /></div>}
        </div>}
      </section>
      <Rotina key={m.id} id={m.id} nome={m.nome} gente={g} />
    </Detalhe>
  );
}
