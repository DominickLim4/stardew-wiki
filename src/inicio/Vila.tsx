import gsap from 'gsap';
import { useEffect, useRef, useState } from 'react';
import { moradores, nomeEstacao } from '../data/dados';
import { movimentoReduzido } from '../nucleo/movimento';
import { Elo } from '../nucleo/Transicao';

export function Vila() {
  const [id, setId] = useState('abigail');
  const caixa = useRef<HTMLDivElement>(null);
  const m = moradores.find((x) => x.id === id) ?? moradores[0]!;
  useEffect(() => {
    if (movimentoReduzido()) return;
    const ctx = gsap.context(() => {
      gsap.fromTo('.fala-retrato img', { y: 14, scaleY: 0.9 }, { y: 0, scaleY: 1, duration: 0.4, ease: 'back.out(3)', transformOrigin: '50% 100%' });
      gsap.fromTo('.fala-presentes li', { y: -22, opacity: 0 }, { y: 0, opacity: 1, duration: 0.45, stagger: 0.035, ease: 'bounce.out' });
    }, caixa.current!);
    return () => ctx.revert();
  }, [id]);
  return (
    <section className="vila" aria-labelledby="titulo-vila">
      <div className="vila-casas" aria-hidden="true">
        <img src="/sprites/cena/saloon.png" alt="" data-brota width="264" height="290" /><img src="/sprites/cena/armazem.png" alt="" data-brota width="322" height="320" />
        <img src="/sprites/cena/centro.png" alt="" data-brota width="384" height="320" /><img src="/sprites/cena/ferraria.png" alt="" data-brota width="384" height="272" />
      </div>
      <div className="vila-chao">
        <div className="miolo">
          <h2 id="titulo-vila">Todo mundo tem um presente favorito</h2>
          <div className="vila-grade">
            <div ref={caixa} className="fala" aria-live="polite">
              <div className="fala-retrato"><img data-voa src={m.imagem} alt="" width="192" height="192" /></div>
              <div className="fala-texto">
                <h3>{m.nome}</h3>
                <p>{m.aniversario ? `Aniversário: ${m.aniversario.dia} ${m.aniversario.estacao === 'primavera' ? 'da' : 'do'} ${nomeEstacao(m.aniversario.estacao).toLowerCase()}. ` : ''}{m.endereco}.</p>
                <h4>Ama receber</h4>
                <ul className="fala-presentes">{m.ama.slice(0, 8).map((a) => <li key={a.ingles}>{a.imagem && <img src={a.imagem} alt="" />}<span>{a.nome}</span></li>)}</ul>
                <p className="vila-acoes"><Elo para={`/moradores/${m.id}`} className="botao">Conhecer {m.nome}</Elo><Elo para="/vila" className="botao">Abrir o mapa da vila</Elo></p>
              </div>
            </div>
            <ul className="retratos" aria-label="Moradores">
              {moradores.map((x) => (
                <li key={x.id}><button type="button" aria-pressed={x.id === id} aria-label={x.nome} onClick={() => setId(x.id)} onPointerEnter={(e) => { if (e.pointerType === 'mouse') setId(x.id); }}><img src={x.imagem} alt="" loading="lazy" width="64" height="64" /></button></li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
