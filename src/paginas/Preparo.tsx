import gsap from 'gsap';
import { useEffect, useRef, useState } from 'react';
import { ficha } from '../data/dados';
import type { Ingrediente } from '../data/tipos';
import { movimentoReduzido } from '../nucleo/movimento';
import { ListaItens } from './Itens';

/** Fogão e bancada são desenho nosso, em blocos; não usam arte do jogo. */
function Fogao() {
  return (
    <svg viewBox="0 0 48 40" shapeRendering="crispEdges" aria-hidden="true">
      <path fill="#0f2f4a" d="M4 16h40v24H4z" /><path fill="#dbe7f0" d="M5 17h38v22H5z" /><path fill="#ffffff" d="M5 17h38v3H5z" /><path fill="#0f2f4a" d="M10 25h28v11H10z" /><path fill="#8a2f22" d="M12 27h24v7H12z" />
      <path className="chama" fill="#ffb347" d="M15 30h3v4h-3zM22 29h4v5h-4zM30 30h3v4h-3z" /><path fill="#c4473a" d="M9 21h3v2H9zM16 21h3v2h-3zM29 21h3v2h-3zM36 21h3v2h-3z" />
      <g className="panela"><path fill="#0f2f4a" d="M11 5h26v11H11zM8 7h3v3H8zM37 7h3v3h-3z" /><path fill="#4d6b84" d="M13 7h22v7H13z" /><path fill="#7fa0b8" d="M13 7h22v2H13zM15 10h2v3h-2z" /></g>
    </svg>
  );
}
function Bancada() {
  return (
    <svg viewBox="0 0 48 40" shapeRendering="crispEdges" aria-hidden="true">
      <path fill="#5a3420" d="M2 16h44v7H2zM6 23h5v17H6zM37 23h5v17h-5z" /><path fill="#c98a4f" d="M3 17h42v3H3z" /><path fill="#a5673a" d="M3 20h42v2H3zM7 23h3v16H7zM38 23h3v16h-3z" /><path fill="#8a5230" d="M11 28h26v3H11z" />
      <g className="martelo"><path fill="#5a3420" d="M37 6h2v11h-2z" /><path fill="#7d93a5" d="M33 3h10v5H33z" /><path fill="#b9cad6" d="M33 3h10v2H33z" /></g>
    </svg>
  );
}

/** Ingredientes saltam para o fogão ou para a bancada e o item pronto aparece. */
export function Preparo({ modo, ingredientes, nome, imagem, rende = 1, quantos }: { modo: 'fogao' | 'bancada'; ingredientes: Ingrediente[]; nome: string; imagem: string; rende?: number; quantos?: { valor: number; mudar: (n: number) => void } }) {
  const raiz = useRef<HTMLDivElement>(null), linha = useRef<gsap.core.Timeline | null>(null);
  const [pronto, setPronto] = useState(() => movimentoReduzido());
  const vezes = quantos?.valor ?? 1;
  const preparar = () => {
    if (movimentoReduzido() || !raiz.current || linha.current?.isActive()) { setPronto(true); return; }
    const alvo = raiz.current.querySelector('.preparo-voo')!.getBoundingClientRect();
    const figuras = [...raiz.current.querySelectorAll<HTMLImageElement>('.preparo-itens .item-figura img')], copias: HTMLElement[] = [];
    setPronto(false);
    const t = gsap.timeline({ onComplete: () => { copias.forEach((c) => c.remove()); } });
    linha.current = t;
    const palco = raiz.current.querySelector<HTMLElement>('.preparo-palco')!;
    figuras.forEach((f, i) => {
      const r = f.getBoundingClientRect(), p = raiz.current!.getBoundingClientRect(), c = f.cloneNode() as HTMLImageElement;
      c.className = 'preparo-copia'; c.removeAttribute('data-voa');
      Object.assign(c.style, { left: `${r.left - p.left}px`, top: `${r.top - p.top}px`, width: `${r.width}px`, height: `${r.height}px`, visibility: 'hidden' });
      raiz.current!.append(c); copias.push(c);
      const em = i * 0.16, dx = alvo.left + alvo.width / 2 - r.left - r.width / 2, dy = alvo.top + alvo.height / 2 - r.top - r.height / 2;
      t.set(c, { visibility: 'visible' }, em)
        .to(c, { x: dx, duration: 0.55, ease: 'none' }, em)
        .to(c, { y: Math.min(dy, 0) - 90, duration: 0.27, ease: 'power2.out' }, em).to(c, { y: dy, duration: 0.28, ease: 'power2.in' }, em + 0.27)
        .to(c, { scale: 0.5, rotate: i % 2 ? 160 : -160, duration: 0.55, ease: 'none' }, em).set(c, { visibility: 'hidden' }, em + 0.55)
        .fromTo(palco, { y: 0 }, { y: 5, duration: 0.06, yoyo: true, repeat: 1 }, em + 0.55);
    });
    const depois = figuras.length * 0.16 + 0.45;
    if (modo === 'fogao') t.to(palco.querySelector('.panela'), { keyframes: { rotate: [0, -5, 5, -4, 4, 0] }, transformOrigin: '50% 100%', duration: 0.8 }, depois);
    else t.to(palco.querySelector('.martelo'), { keyframes: { rotate: [0, -50, 12, -50, 12, 0], y: [0, -3, 6, -3, 6, 0] }, transformOrigin: '50% 100%', duration: 0.8 }, depois);
    t.call(() => setPronto(true), undefined, depois + 0.8);
  };
  useEffect(() => {
    if (movimentoReduzido()) return;
    // Prepara sozinho na primeira vez que aparece inteiro na tela.
    let espera = 0;
    const o = new IntersectionObserver(([e]) => { if (e!.isIntersecting) { o.disconnect(); espera = window.setTimeout(preparar, 900); } }, { threshold: 0.6 });
    o.observe(raiz.current!);
    return () => { o.disconnect(); clearTimeout(espera); linha.current?.kill(); raiz.current?.querySelectorAll('.preparo-copia').forEach((c) => c.remove()); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const total = rende * vezes, tipos = new Set(ingredientes.map((i) => ficha(i.item).nome)).size;
  return (
    <section ref={raiz} className="preparo" data-modo={modo}>
      <div className="preparo-itens">
        <h2>{modo === 'fogao' ? 'O que vai na panela' : 'O que você precisa'}</h2>
        {quantos && (
          <div className="passos-numero" role="group" aria-label="Quantas vezes fabricar">
            <button type="button" aria-label="Menos um" disabled={vezes <= 1} onClick={() => quantos.mudar(vezes - 1)}>−</button>
            <label><span className="so-leitor">Quantas vezes</span><input type="number" min={1} max={999} value={vezes} onChange={(e) => quantos.mudar(Math.max(1, Math.min(999, Math.trunc(Number(e.target.value)) || 1)))} /></label>
            <button type="button" aria-label="Mais um" disabled={vezes >= 999} onClick={() => quantos.mudar(vezes + 1)}>+</button>
          </div>
        )}
        <ListaItens lista={ingredientes} vezes={vezes} />
        <p className="so-leitor" role="status">{quantos ? `Materiais para ${total} de ${nome}: ${tipos} tipos` : ''}</p>
      </div>
      <div className="preparo-cena">
        <div className="preparo-palco"><i className="preparo-voo" />{modo === 'fogao' ? <Fogao /> : <Bancada />}
          {pronto && <span className="preparo-pronto"><img src={imagem} alt={`${nome}, pronto`} />{total > 1 && <b>{total.toLocaleString('pt-BR')}</b>}</span>}
        </div>
        <button type="button" className="botao" onClick={preparar}>{modo === 'fogao' ? 'Cozinhar' : 'Fabricar'}</button>
      </div>
    </section>
  );
}
