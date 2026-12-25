import gsap from 'gsap';
import { createContext, use, useCallback, useRef, type AnchorHTMLAttributes, type MouseEvent, type ReactNode } from 'react';
import { flushSync } from 'react-dom';
import { useLocation, useNavigate } from 'react-router';
import { movimentoReduzido } from './movimento';

type Ir = (para: string, origem?: Element | null) => void;
const Contexto = createContext<Ir>(() => {});
export const useIr = () => use(Contexto);

const espera = (ms: number) => new Promise<void>((ok) => setTimeout(ok, ms));
const doisQuadros = () => new Promise<void>((ok) => requestAnimationFrame(() => requestAnimationFrame(() => ok())));

/** Espera a página nova montar (ela pode estar sendo baixada), no máximo 1,5 s. */
async function paginaPronta() {
  for (let i = 0; i < 60; i++) {
    await doisQuadros();
    if (!document.querySelector('.espera')) return;
    await espera(25);
  }
}

/** Cobre ou descobre a tela com ladrilhos, em diagonal, como o mapa do jogo sendo montado. */
export function ladrilhos(tela: HTMLCanvasElement, cobrir: boolean, duracao: number) {
  const L = innerWidth, A = innerHeight, lado = Math.max(44, Math.round(L / 22));
  const escala = Math.min(devicePixelRatio, 2);
  tela.width = L * escala; tela.height = A * escala;
  const ctx = tela.getContext('2d')!;
  ctx.scale(escala, escala);
  const cs = getComputedStyle(document.documentElement);
  const cores = [cs.getPropertyValue('--grama'), cs.getPropertyValue('--grama-2')];
  const cols = Math.ceil(L / lado), linhas = Math.ceil(A / lado), total = cols + linhas;
  const estado = { p: 0 };
  tela.style.visibility = 'visible';
  return gsap.to(estado, {
    p: 1, duration: duracao, ease: 'none',
    onUpdate() {
      ctx.clearRect(0, 0, L, A);
      for (let y = 0; y < linhas; y++) for (let x = 0; x < cols; x++) {
        const ordem = ((x + (linhas - y)) / total) * 0.62 + ((x * 7 + y * 13) % 5) * 0.012;
        let q = gsap.utils.clamp(0, 1, (estado.p - ordem) / 0.3);
        q = 1 - (1 - q) ** 3;
        if (!cobrir) q = 1 - q;
        if (q <= 0) continue;
        const s = lado * q + (q === 1 ? 1 : 0);
        ctx.fillStyle = cores[(x + y) % 2]!;
        ctx.fillRect(x * lado + (lado - s) / 2, y * lado + (lado - s) / 2, s, s);
      }
    },
    onComplete() { if (!cobrir) tela.style.visibility = 'hidden'; },
  });
}

export function ProvedorTransicao({ children }: { children: ReactNode }) {
  const navegar = useNavigate();
  const { pathname } = useLocation();
  const tela = useRef<HTMLCanvasElement>(null);
  const ocupado = useRef(false);

  const ir = useCallback<Ir>(async (para, origem) => {
    const [caminho, ancora] = para.split('#');
    const chegar = () => {
      flushSync(() => navegar(para));
      if (!ancora) scrollTo({ top: 0, behavior: 'instant' });
    };
    if (ocupado.current) return;
    if (caminho === pathname && !ancora) { scrollTo({ top: 0, behavior: movimentoReduzido() ? 'instant' : 'smooth' }); return; }
    const focar = () => {
      const alvo = (ancora && document.getElementById(ancora)) || document.querySelector<HTMLElement>('main h1');
      if (ancora && alvo) { if (alvo.id === ancora) alvo.scrollIntoView(); else scrollTo({ top: 0, behavior: 'instant' }); }
      if (alvo) { alvo.tabIndex = -1; alvo.focus({ preventScroll: true }); }
    };
    if (movimentoReduzido()) { chegar(); await paginaPronta(); focar(); return; }

    ocupado.current = true;
    // O sprite clicado viaja por cima dos ladrilhos e pousa na página seguinte.
    const fonte = origem?.querySelector<HTMLImageElement>('img[data-voa]') ?? null;
    let voo: HTMLImageElement | null = null;
    if (fonte) {
      const r = fonte.getBoundingClientRect();
      voo = fonte.cloneNode() as HTMLImageElement;
      if (fonte.dataset.voa && fonte.dataset.voa !== 'true') voo.src = fonte.dataset.voa;
      voo.removeAttribute('data-voa');
      voo.className = 'voo';
      voo.alt = '';
      Object.assign(voo.style, { left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px`, height: `${r.height}px` });
      document.body.append(voo);
      fonte.style.visibility = 'hidden';
      gsap.to(voo, { x: innerWidth / 2 - r.left - r.width / 2, y: innerHeight / 2 - r.top - r.height / 2, scale: 180 / Math.max(r.width, r.height), duration: 0.55, ease: 'power3.inOut' });
    }
    try {
      await ladrilhos(tela.current!, true, 0.55);
      chegar();
      await paginaPronta();
      focar();
      const pouso = voo ? document.querySelector<HTMLElement>('[data-pouso]') : null;
      if (pouso) pouso.style.visibility = 'hidden';
      const saida = ladrilhos(tela.current!, false, 0.65);
      document.dispatchEvent(new Event('pagina-revelada'));
      if (voo && pouso) {
        const r = pouso.getBoundingClientRect(), o = { l: parseFloat(voo.style.left), t: parseFloat(voo.style.top), w: parseFloat(voo.style.width), h: parseFloat(voo.style.height) };
        await gsap.to(voo, { x: r.left + r.width / 2 - o.l - o.w / 2, y: r.top + r.height / 2 - o.t - o.h / 2, scale: r.width / o.w, duration: 0.7, ease: 'back.out(1.3)' });
        pouso.style.visibility = '';
      } else if (voo) await gsap.to(voo, { opacity: 0, scale: 0, duration: 0.25 });
      voo?.remove();
      await saida;
    } finally {
      voo?.remove();
      ocupado.current = false;
    }
  }, [navegar, pathname]);

  return (
    <Contexto value={ir}>
      {children}
      <canvas ref={tela} className="ladrilhos" aria-hidden="true" />
    </Contexto>
  );
}

/** Link interno: anima a troca de tela, mas mantém abrir em nova aba e tudo que um link comum faz. */
export function Elo({ para, onClick, ...resto }: { para: string } & Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href'>) {
  const ir = useIr();
  const { pathname } = useLocation();
  const clicar = (e: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e);
    if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    ir(para, e.currentTarget);
  };
  const atual = pathname === para ? 'page' : para !== '/' && pathname.startsWith(`${para}/`) ? 'true' : undefined;
  return <a href={para} aria-current={atual} onClick={clicar} {...resto} />;
}
