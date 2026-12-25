import { useEffect } from 'react';
import { useLocation } from 'react-router';

/** Item pedido pelo endereço (#id), para abrir a aba certa já na primeira pintura. */
export const alvoInicial = () => decodeURIComponent(location.hash.slice(1));
/** Leva até o item pedido pelo endereço, avisando antes para a página abrir a aba em que ele está. */
export function useAlvo(abrir?: (id: string) => void) {
  const { hash } = useLocation();
  useEffect(() => {
    if (!hash) return;
    const id = decodeURIComponent(hash.slice(1));
    abrir?.(id);
    const quadro = requestAnimationFrame(() => {
      const el = document.getElementById(id);
      if (!el) return;
      el.tabIndex = -1; el.scrollIntoView({ block: 'start', behavior: 'instant' }); el.focus({ preventScroll: true });
    });
    return () => cancelAnimationFrame(quadro);
    // Só o endereço importa: a função muda a cada desenho da página.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hash]);
}
