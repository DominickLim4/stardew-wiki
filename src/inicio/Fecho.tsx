import { useBusca } from '../nucleo/Busca';

const ESTRELAS = Array.from({ length: 34 }, (_, i) => ({ x: (i * 37.7) % 100, y: (i * 23.3) % 58, a: (i % 5) * 0.7 })).filter((e) => e.x > 50 || e.y < 14);

export function Fecho() {
  const { abrir } = useBusca();
  return (
    <section className="fecho" aria-labelledby="titulo-fecho">
      <div className="fecho-ceu" aria-hidden="true">{ESTRELAS.map((e, i) => <i key={i} style={{ left: `${e.x}%`, top: `${e.y}%`, animationDelay: `${-e.a}s` }} />)}</div>
      <div className="miolo">
        <h2 id="titulo-fecho">Quase 2h da manhã. Uma última dúvida?</h2>
        <p>Às 2h o personagem desmaia onde estiver. Procure rápido e vá dormir.</p>
        <button type="button" className="campo-falso" data-cursor="lupa" onClick={() => abrir()}><img src="/sprites/cena/lupa.png" alt="" width="32" height="32" /><span>Buscar na wiki</span><kbd>/</kbd></button>
      </div>
      <div className="fecho-terra" aria-hidden="true"><img src="/sprites/cena/galinheiro.png" alt="" width="192" height="218" /><img src="/sprites/cena/casa.png" alt="" width="432" height="432" /><img src="/sprites/cena/silo.png" alt="" width="144" height="384" /></div>
    </section>
  );
}
