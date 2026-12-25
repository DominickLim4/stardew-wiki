import gsap from 'gsap';
import { useEffect, useRef, useState } from 'react';
import { minerais } from '../data/dados';
import { movimentoReduzido } from '../nucleo/movimento';
import { Elo } from '../nucleo/Transicao';

interface Pedra { id: string; no: string }
interface Faixa { id: string; nome: string; de: number; ate: number; pedras: Pedra[] }
const no = (id: string, imagem = 'pedra-5'): Pedra => ({ id, no: `/sprites/cena/${imagem}.png` });
const FAIXAS: Faixa[] = [
  { id: 'terra', nome: 'Terra e cobre', de: 1, ate: 39, pedras: [no('minerio-de-cobre', 'no-cobre'), no('quartzo'), no('ametista', 'no-ametista'), no('geodo', 'pedra-1'), no('cristal-de-terra', 'pedra-6'), no('topazio', 'pedra-1'), no('carvao', 'pedra-6')] },
  { id: 'gelo', nome: 'Gelo e ferro', de: 40, ate: 79, pedras: [no('minerio-de-ferro', 'no-ferro'), no('lagrima-congelada'), no('diamante', 'no-diamante'), no('geodo-congelado', 'pedra-6'), no('agua-marinha', 'pedra-1'), no('jade', 'pedra-5'), no('carvao', 'pedra-6')] },
  { id: 'lava', nome: 'Lava e ouro', de: 80, ate: 120, pedras: [no('minerio-de-ouro', 'no-ouro'), no('quartzo-de-fogo', 'pedra-1'), no('diamante', 'no-diamante'), no('geodo-de-magma', 'pedra-5'), no('rubi', 'pedra-6'), no('esmeralda', 'pedra-1'), no('carvao', 'pedra-6')] },
];
const POSICOES = [[8, 26], [27, 58], [43, 18], [58, 62], [72, 24], [88, 56], [12, 72]] as const;

export function Mina() {
  const [nivel, setNivel] = useState(5);
  const faixa = FAIXAS.find((f) => nivel <= f.ate)!;
  const [golpes, setGolpes] = useState<Record<string, number>>({});
  const palco = useRef<HTMLDivElement>(null);
  useEffect(() => {
    setGolpes({});
    if (movimentoReduzido()) return;
    const ctx = gsap.context(() => {
      gsap.fromTo('.mina-pedra', { y: -60, opacity: 0 }, { y: 0, opacity: 1, duration: 0.55, stagger: 0.05, ease: 'bounce.out', clearProps: 'transform,opacity' });
    }, palco.current!);
    return () => ctx.revert();
  }, [faixa.id]);
  const bater = (id: string, el: HTMLElement) => {
    setGolpes((g) => ({ ...g, [id]: (g[id] ?? 0) + 1 }));
    if (movimentoReduzido()) return;
    gsap.fromTo(el.querySelector('img'), { x: -5 }, { x: 0, duration: 0.35, ease: 'elastic.out(1.4,.25)' });
    const r = el.getBoundingClientRect();
    for (let i = 0; i < 8; i++) {
      const p = document.createElement('i');
      p.className = 'faisca';
      Object.assign(p.style, { left: `${r.left + r.width / 2}px`, top: `${r.top + r.height / 2}px`, background: i % 2 ? '#ffd84a' : '#8f7f8c' });
      document.body.append(p);
      gsap.to(p, { x: (Math.random() - 0.5) * 120, y: 40 + Math.random() * 40, rotate: 180, duration: 0.55, ease: 'power1.in', onComplete: () => p.remove() });
    }
  };
  const quebradas = faixa.pedras.filter((p) => (golpes[p.id] ?? 0) >= 2).length;
  return (
    <section className="mina" data-faixa={faixa.id} aria-labelledby="titulo-mina">
      <div className="miolo">
        <div className="mina-topo">
          <div><h2 id="titulo-mina">Desça até onde está o que você precisa</h2><p className="chamada">Escolha o nível e quebre as pedras para ver o que sai delas.</p></div>
          <p className="mina-nivel"><span>Nível</span><strong>{nivel}</strong><em>{faixa.nome}</em></p>
        </div>
        <label className="mina-elevador"><span className="so-leitor">Nível da mina</span>
          <input type="range" min={1} max={120} value={nivel} onChange={(e) => setNivel(Number(e.target.value))} />
          <span aria-hidden="true"><i>1</i><i>40</i><i>80</i><i>120</i></span>
        </label>
        <div ref={palco} className="mina-palco">
          {faixa.pedras.map((p, i) => {
            const m = minerais.find((x) => x.id === p.id)!, aberta = (golpes[p.id] ?? 0) >= 2, [x, y] = POSICOES[i]!;
            return (
              <div key={`${faixa.id}-${p.id}`} className="mina-pedra" style={{ '--x': x, '--y': y } as React.CSSProperties}>
                {aberta
                  ? <Elo para={`/minerais/${m.id}`} className="mina-achado"><img data-voa src={m.imagem} alt="" /><span>{m.nome}</span></Elo>
                  : <button type="button" data-cursor="picareta" aria-label={`Pedra ${i + 1}: bater com a picareta`} onClick={(e) => bater(p.id, e.currentTarget)}><img src={p.no} alt="" data-rachada={golpes[p.id] ? '' : undefined} /></button>}
              </div>
            );
          })}
        </div>
        <div className="mina-fim">
          <p role="status">{quebradas === faixa.pedras.length ? 'Nível limpo. Mude de nível para achar outros.' : `${quebradas} de ${faixa.pedras.length} pedras quebradas. São dois golpes em cada.`}</p>
          <Elo para="/minerais" className="botao">Ver todos os minerais</Elo>
        </div>
      </div>
    </section>
  );
}
