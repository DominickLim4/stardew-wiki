import gsap from 'gsap';
import { useEffect, useRef } from 'react';
import { movimentoReduzido } from './movimento';

const FERRAMENTAS: Record<string, string> = {
  enxada: '/sprites/cena/enxada.png', regador: '/sprites/cena/regador.png', foice: '/sprites/cena/foice.png',
  picareta: '/sprites/cena/picareta.png', vara: '/sprites/cena/vara.png', lupa: '/sprites/cena/lupa.png',
};
const SETA = ['#', '##', '#o#', '#oo#', '#ooo#', '#oooo#', '#ooooo#', '#oooooo#', '#ooooooo#', '#ooooo###', '#oo#oo#', '#o# #oo#', '##  #oo#', '#    ##'];

function desenharSeta(cor: string) {
  const c = document.createElement('canvas');
  c.width = 9; c.height = 14;
  const ctx = c.getContext('2d')!;
  SETA.forEach((linha, y) => [...linha].forEach((p, x) => {
    if (p === ' ') return;
    ctx.fillStyle = p === '#' ? '#0f2f4a' : cor;
    ctx.fillRect(x, y, 1, 1);
  }));
  return c.toDataURL();
}

/** Cursor do site: seta em pixel art que vira a ferramenta certa. A ponta acompanha o mouse sem atraso. */
export function Cursor() {
  const corpo = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    const el = corpo.current!, img = el.querySelector('img')!;
    const seta = desenharSeta('#ffffff'), setaLink = desenharSeta('#ffd84a');
    for (const src of Object.values(FERRAMENTAS)) new Image().src = src;
    let atual = '';
    const trocar = (alvo: Element | null) => {
      const texto = alvo?.closest('input:not([type=range]):not([type=checkbox]), textarea');
      const ferramenta = alvo?.closest<HTMLElement>('[data-cursor]')?.dataset.cursor ?? '';
      const novo = texto ? 'texto' : FERRAMENTAS[ferramenta] || ferramenta.startsWith('/') ? ferramenta : alvo?.closest('a, button, label, summary, input, select') ? 'link' : 'seta';
      if (novo === atual) return;
      atual = novo;
      const ehFerramenta = !['texto', 'link', 'seta'].includes(novo);
      el.dataset.tipo = ehFerramenta ? 'ferramenta' : novo;
      img.src = novo === 'link' ? setaLink : ehFerramenta ? FERRAMENTAS[novo] ?? novo : seta;
      if (ehFerramenta && !movimentoReduzido()) gsap.fromTo(img, { scale: 0.5, rotate: -30 }, { scale: 1, rotate: 0, duration: 0.28, ease: 'back.out(2.4)', overwrite: true });
      else gsap.set(img, { scale: 1, rotate: 0, overwrite: true });
    };
    let x = 0, y = 0;
    const mover = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      x = e.clientX; y = e.clientY;
      document.documentElement.classList.add('cursor-proprio');
      el.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      trocar(e.target as Element);
    };
    const apertar = (e: PointerEvent) => {
      if (e.pointerType === 'touch' || movimentoReduzido()) return;
      gsap.fromTo(img, { rotate: atual === 'seta' || atual === 'link' ? -8 : -55, scale: 0.92 }, { rotate: 0, scale: 1, duration: 0.32, ease: 'back.out(3)', overwrite: true });
      const cs = getComputedStyle(document.documentElement);
      for (let i = 0; i < 6; i++) {
        const p = document.createElement('i');
        p.className = 'faisca';
        p.style.background = cs.getPropertyValue(i % 2 ? '--realce' : '--grama');
        p.style.left = `${x}px`; p.style.top = `${y}px`;
        document.body.append(p);
        const a = (i / 6) * Math.PI * 2 + Math.random();
        gsap.to(p, { x: Math.cos(a) * 26, y: Math.sin(a) * 22 + 14, rotate: 90, scale: 0.2, duration: 0.45, ease: 'power2.out', onComplete: () => p.remove() });
      }
    };
    // Ao rolar sem mexer o mouse, o que está embaixo dele muda.
    const rolar = () => { if (x || y) trocar(document.elementFromPoint(x, y)); };
    const sair = () => document.documentElement.classList.remove('cursor-proprio');
    addEventListener('pointermove', mover, { passive: true });
    addEventListener('pointerdown', apertar, { passive: true });
    addEventListener('scroll', rolar, { passive: true });
    document.addEventListener('cursor-reavaliar', rolar);
    document.documentElement.addEventListener('pointerleave', sair);
    return () => {
      removeEventListener('pointermove', mover); removeEventListener('pointerdown', apertar); removeEventListener('scroll', rolar);
      document.removeEventListener('cursor-reavaliar', rolar); document.documentElement.removeEventListener('pointerleave', sair); sair();
    };
  }, []);
  return <div ref={corpo} className="cursor" aria-hidden="true"><img alt="" /></div>;
}
