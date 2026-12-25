import gsap from 'gsap';
import { movimentoReduzido } from './movimento';

/** Papel picado em blocos quando algo fica completo. */
export function festejar(el: Element) {
  if (movimentoReduzido()) return;
  const r = el.getBoundingClientRect(), cores = ['#ffd84a', '#8ee05a', '#58b1ee', '#ffffff', '#c4473a'];
  for (let i = 0; i < 26; i++) {
    const p = document.createElement('i');
    p.className = 'faisca';
    Object.assign(p.style, { left: `${r.left + r.width / 2}px`, top: `${r.top + 60}px`, background: cores[i % cores.length] });
    document.body.append(p);
    gsap.to(p, { x: (Math.random() - 0.5) * r.width * 1.1, duration: 1, ease: 'power2.out' });
    gsap.to(p, { keyframes: { y: [0, -60 - Math.random() * 90, 180] }, rotate: 360, duration: 1, ease: 'none', onComplete: () => p.remove() });
  }
}
