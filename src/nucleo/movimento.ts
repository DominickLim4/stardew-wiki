import { useSyncExternalStore } from 'react';

const consulta = matchMedia('(prefers-reduced-motion: reduce)');
export const movimentoReduzido = () => consulta.matches;
export const useMovimentoReduzido = () => useSyncExternalStore((avisar) => {
  consulta.addEventListener('change', avisar);
  return () => consulta.removeEventListener('change', avisar);
}, movimentoReduzido);

/** Chama `quadro(segundos)` a cada frame, só enquanto o elemento está na tela e a aba visível. Devolve a função que encerra. */
export function animarNaTela(alvo: Element, quadro: (t: number) => void): () => void {
  let id = 0, visivel = false, acumulado = 0, anterior = 0;
  const passo = (agora: number) => {
    acumulado += Math.min(0.1, (agora - anterior) / 1000);
    anterior = agora;
    quadro(acumulado);
    id = requestAnimationFrame(passo);
  };
  const observador = new IntersectionObserver(([e]) => {
    if (e!.isIntersecting === visivel) return;
    visivel = e!.isIntersecting;
    cancelAnimationFrame(id);
    if (visivel) { anterior = performance.now(); id = requestAnimationFrame(passo); }
  }, { rootMargin: '80px' });
  observador.observe(alvo);
  return () => { observador.disconnect(); cancelAnimationFrame(id); };
}
