import gsap from 'gsap';
import { useRef, useState, type KeyboardEvent } from 'react';
import { GRAVACOES } from '../data/gravacoes';
import { Licao } from '../nucleo/Licao';
import { movimentoReduzido } from '../nucleo/movimento';
import { Elo } from '../nucleo/Transicao';

const LICOES = ['plantar', 'regar', 'minerar', 'pescar', 'presentear'].map((id) => GRAVACOES.find((g) => g.id === id)!);
const ICONES: Record<string, string> = { plantar: 'enxada', regar: 'regador', minerar: 'picareta', pescar: 'vara' };

export function ComoSeFaz() {
  const [atual, setAtual] = useState(0);
  const painel = useRef<HTMLDivElement>(null);
  const trocar = (i: number) => {
    if (i === atual) return;
    setAtual(i);
    if (!movimentoReduzido()) gsap.fromTo(painel.current, { x: i > atual ? 46 : -46, opacity: 0 }, { x: 0, opacity: 1, duration: 0.45, ease: 'power3.out', clearProps: 'transform,opacity' });
  };
  const teclas = (e: KeyboardEvent) => {
    const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (!d) return;
    e.preventDefault();
    const i = (atual + d + LICOES.length) % LICOES.length;
    trocar(i);
    document.getElementById(`aba-${LICOES[i]!.id}`)?.focus();
  };
  const licao = LICOES[atual]!;
  return (
    <section className="como" aria-labelledby="titulo-como">
      <div className="miolo">
        <h2 id="titulo-como">Veja como se faz</h2>
        <p className="chamada">Cinco cenas curtas, em laço. Clique num passo para voltar a ele.</p>
        <div className="abas" role="tablist" aria-label="Escolha uma tarefa" onKeyDown={teclas}>
          {LICOES.map((l, i) => (
            <button key={l.id} id={`aba-${l.id}`} type="button" role="tab" aria-selected={i === atual} aria-controls="painel-como" tabIndex={i === atual ? 0 : -1} data-cursor={ICONES[l.id] ?? '/sprites/minerais/ametista.png'} onClick={() => trocar(i)}>
              <img src={ICONES[l.id] ? `/sprites/cena/${ICONES[l.id]}.png` : '/sprites/minerais/ametista.png'} alt="" />{l.nome}
            </button>
          ))}
        </div>
        <div id="painel-como" ref={painel} role="tabpanel" aria-labelledby={`aba-${licao.id}`}><Licao key={licao.id} licao={licao} /></div>
        <p className="como-mais"><Elo para="/aprender" className="botao">Ver todas as lições</Elo></p>
      </div>
    </section>
  );
}
