import { useRef } from 'react';
import { GRAVACOES, NOME_GRUPO, type GrupoLicao } from '../data/gravacoes';
import { Licao } from '../nucleo/Licao';
import { useBrotar } from '../nucleo/revelar';
import { Elo } from '../nucleo/Transicao';

const PRIMEIROS = [
  { dia: 'Dia 1', texto: 'Limpe um pedaço pequeno perto de casa, plante as 15 sementes de chirívia que o prefeito deixou e regue.' },
  { dia: 'Dia 2', texto: 'Leia a carta na caixa de correio e passe na praia: Willy te dá uma vara de pescar.' },
  { dia: 'Dia 5', texto: 'As chirívias ficam prontas e a mina abre, ao norte da vila.' },
  { dia: 'Dia 13', texto: 'Vá ao Festival do Ovo na praça: é a chance de comprar semente de morango.' },
];

const GRUPOS = Object.keys(NOME_GRUPO) as GrupoLicao[];

export default function Aprender() {
  const raiz = useRef<HTMLDivElement>(null);
  useBrotar(raiz);
  return (
    <div ref={raiz} className="aprender catalogo" data-tema="verde">
      <title>Aprender | Stardew Wiki</title>
      <header><div className="miolo"><h1>Aprenda vendo</h1><p>O básico do jogo em lições curtas, da primeira semente ao fundo da mina.</p></div></header>
      <nav className="filtros" aria-label="Lições"><div className="miolo">{GRUPOS.map((g) => <a key={g} href={`#${g}`}>{NOME_GRUPO[g]}</a>)}</div></nav>
      <div className="miolo">
        <section className="primeiros"><h2>Sua primeira primavera</h2><ol>{PRIMEIROS.map((p) => <li key={p.dia} data-brota><strong>{p.dia}</strong>{p.texto}</li>)}</ol><Elo para="/plantacoes/chirivia" className="botao">Ver a chirívia</Elo></section>
        {GRUPOS.map((g) => (
          <section key={g} id={g} className="aprender-grupo"><h2>{NOME_GRUPO[g]}</h2>
            <div className="licoes-lista">{GRAVACOES.filter((l) => l.grupo === g).map((l) => <div key={l.id} id={l.id} className="aprender-licao"><Licao licao={l} /></div>)}</div>
          </section>
        ))}
      </div>
    </div>
  );
}
