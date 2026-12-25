import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useLayoutEffect, type RefObject } from 'react';
import { movimentoReduzido } from './movimento';

gsap.registerPlugin(ScrollTrigger);

/** Roda a entrada quando os ladrilhos começam a abrir. Sem animação (ou sem evento), o conteúdo já está visível. */
export function useEntrada(raiz: RefObject<HTMLElement | null>, animar: (raiz: HTMLElement) => void) {
  useLayoutEffect(() => {
    if (movimentoReduzido() || !raiz.current) return;
    let ctx: gsap.Context | undefined;
    const comecar = () => { ctx = gsap.context(() => animar(raiz.current!), raiz.current!); };
    document.addEventListener('pagina-revelada', comecar, { once: true });
    return () => { document.removeEventListener('pagina-revelada', comecar); ctx?.revert(); };
    // A entrada acontece uma vez por montagem.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}

/** Faz os elementos `[data-brota]` brotarem do chão quando aparecem na rolagem. */
export function useBrotar(raiz: RefObject<HTMLElement | null>) {
  useLayoutEffect(() => {
    if (movimentoReduzido() || !raiz.current) return;
    const ctx = gsap.context(() => {
      const alvos = gsap.utils.toArray<HTMLElement>('[data-brota]').filter((el) => el.getBoundingClientRect().top > innerHeight);
      if (!alvos.length) return;
      gsap.set(alvos, { y: 42, scaleY: 0.7, opacity: 0, transformOrigin: '50% 100%' });
      ScrollTrigger.batch(alvos, { start: 'top 90%', once: true, onEnter: (lote) => gsap.to(lote, { y: 0, scaleY: 1, opacity: 1, duration: 0.75, stagger: 0.07, ease: 'back.out(1.7)', clearProps: 'transform,opacity' }) });
    }, raiz.current);
    return () => ctx.revert();
  }, [raiz]);
}
