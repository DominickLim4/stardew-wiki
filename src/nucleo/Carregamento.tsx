import gsap from 'gsap';
import { useEffect, useRef, useState } from 'react';
import { plantacoes } from '../data/dados';
import { imagensDaCena, carregar } from '../cena/sprites';
import { movimentoReduzido } from './movimento';
import { ladrilhos } from './Transicao';

const muda = plantacoes.find((p) => p.ingles === 'Cauliflower')!;

/** Uma couve-flor cresce conforme a cena carrega de verdade; depois a tela se abre em ladrilhos. */
export function Carregamento() {
  const [fase, setFase] = useState(0);
  const [pronto, setPronto] = useState(false);
  const raiz = useRef<HTMLDivElement>(null);
  const tela = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    let vivo = true;
    const inicio = performance.now();
    const fases = Promise.all(muda.fases.map((f) => carregar(f)));
    const tarefas: Promise<unknown>[] = [document.fonts.ready, ...(location.pathname === import.meta.env.BASE_URL ? imagensDaCena : []).map((s) => carregar(s))];
    let feitas = 0;
    for (const t of tarefas) void t.then(() => { feitas++; if (vivo) setFase((a) => Math.max(a, Math.floor((feitas / tarefas.length) * muda.pronta))); });
    const limite = new Promise((ok) => setTimeout(ok, 6000));
    void Promise.race([Promise.all([fases, ...tarefas]), limite]).then(async () => {
      const reduzido = movimentoReduzido();
      if (!reduzido) await new Promise((ok) => setTimeout(ok, Math.max(0, 900 - (performance.now() - inicio))));
      if (!vivo) return;
      setFase(muda.pronta);
      if (!reduzido) {
        await gsap.fromTo('.carregamento img', { scaleY: 0.8, scaleX: 1.15 }, { scaleY: 1, scaleX: 1, duration: 0.4, ease: 'elastic.out(1,.45)' });
        if (!vivo) return;
        raiz.current!.classList.add('abrindo');
        document.dispatchEvent(new Event('pagina-revelada'));
        await ladrilhos(tela.current!, false, 0.8);
      }
      if (vivo) { document.documentElement.dataset.aberto = ''; setPronto(true); }
    });
    return () => { vivo = false; };
  }, []);

  if (pronto) return null;
  return (
    <div ref={raiz} className="carregamento" role="status">
      <canvas ref={tela} className="ladrilhos" aria-hidden="true" />
      <div className="carregamento-canteiro">
        <img src={muda.fases[Math.min(fase, muda.pronta)]} alt="" width="48" height="48" />
        <p>Preparando a terra</p>
      </div>
    </div>
  );
}
