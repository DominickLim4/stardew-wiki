import gsap from 'gsap';
import { useCallback, useLayoutEffect, useRef, useState } from 'react';
import { moradores } from '../data/dados';
import { LOCAIS, type Local } from '../data/locais';
import dadosVila from '../data/mundo/vila.json';
import { descrever, LUGARES, type Passo } from '../data/rotina';
import type { IdMapa, Mapa as TipoMapa } from '../data/tiposMundo';
import { movimentoReduzido } from '../nucleo/movimento';
import { Elo } from '../nucleo/Transicao';

export const MAPAS = dadosVila.mapas as Record<IdMapa, TipoMapa>;
export interface Pessoa { id: string; nome: string; imagem: string; passo: Passo | null; local: string | null; mapa: IdMapa | null; onde: string }

/** Escurece devagar a partir das 18h, como no jogo. */
const noite = (m: number) => Math.min(0.55, Math.max(0, (m - 1080) / 240) * 0.55);
const ZOOMS = [1, 1.5, 2.1, 3];

export function MapaVila({ mapa, pessoas, minutos, chuva, abrir, focar }: { mapa: IdMapa; pessoas: Pessoa[]; minutos: number; chuva: boolean; abrir: (l: Local) => void; focar: string | null }) {
  const m = MAPAS[mapa], janela = useRef<HTMLDivElement>(null), chao = useRef<HTMLDivElement>(null), arrasto = useRef<{ x: number; y: number; sx: number; sy: number } | null>(null), arrastou = useRef(false);
  const [z, setZ] = useState(0), locais = LOCAIS.filter((l) => l.mapa === mapa);

  /** Aproxima mantendo no meio da janela o ponto pedido (0 a 1 em cada eixo). */
  const camera = useCallback((escala: number, cx?: number, cy?: number, fim?: () => void) => {
    const j = janela.current!, c = chao.current!, x = cx ?? (j.scrollLeft + j.clientWidth / 2) / c.offsetWidth, y = cy ?? (j.scrollTop + j.clientHeight / 2) / c.offsetHeight;
    const estado = { e: Number(c.dataset.escala ?? 1), x: (j.scrollLeft + j.clientWidth / 2) / c.offsetWidth, y: (j.scrollTop + j.clientHeight / 2) / c.offsetHeight };
    const aplicar = () => { c.dataset.escala = String(estado.e); c.style.setProperty('--z', String(estado.e)); j.scrollLeft = estado.x * c.offsetWidth - j.clientWidth / 2; j.scrollTop = estado.y * c.offsetHeight - j.clientHeight / 2; };
    gsap.killTweensOf(estado);
    if (movimentoReduzido()) { Object.assign(estado, { e: escala, x, y }); aplicar(); fim?.(); return; }
    gsap.to(estado, { e: escala, x, y, duration: 0.65, ease: 'power3.inOut', onUpdate: aplicar, onComplete: fim });
  }, []);
  useLayoutEffect(() => {
    // Em tela estreita o mapa começa mais perto, senão as casas ficam pequenas demais para tocar.
    const c = chao.current!, largura = janela.current!.clientWidth, inicio = Math.max(0, ZOOMS.findIndex((x) => (largura * x) / m.largura >= 7));
    setZ(inicio); c.dataset.escala = String(ZOOMS[inicio]); c.style.setProperty('--z', String(ZOOMS[inicio]));
    const j = janela.current!; j.scrollLeft = (c.offsetWidth - j.clientWidth) * 0.33; j.scrollTop = (c.offsetHeight - j.clientHeight) * 0.5;
  }, [mapa, m.largura]);
  useLayoutEffect(() => { if (focar) chao.current!.querySelector<HTMLElement>(`[data-local='${focar}']`)?.focus({ preventScroll: true }); }, [focar]);
  const zoom = (passo: number) => { const n = Math.max(0, Math.min(ZOOMS.length - 1, z + passo)); setZ(n); camera(ZOOMS[n]!); };
  const entrar = (l: Local) => {
    if (arrastou.current) return;
    const [x, y, w, h] = l.area;
    camera(3, (x + w / 2) / m.largura, (y + h / 2) / m.altura, () => abrir(l));
  };

  // Quem está dentro de um prédio fica em fila na porta dele; quem está na rua, no ladrilho certo.
  const dentro = new Map<string, Pessoa[]>();
  for (const p of pessoas) if (p.local && locais.some((l) => l.id === p.local)) dentro.set(p.local, [...(dentro.get(p.local) ?? []), p]);
  const naRua = new Map<string, number>();
  const lugar = (p: Pessoa): [number, number] | null => {
    if (p.local && dentro.has(p.local)) {
      const l = locais.find((x) => x.id === p.local)!, fila = dentro.get(p.local)!, i = fila.indexOf(p), porLinha = 4, linha = Math.floor(i / porLinha), n = Math.min(porLinha, fila.length - linha * porLinha);
      return [l.area[0] + l.area[2] / 2 + ((i % porLinha) - (n - 1) / 2) * 2.8, l.area[1] + l.area[3] + 1.2 + linha * 2.8];
    }
    if (p.mapa !== mapa || !p.passo || !LUGARES[p.passo.lugar]?.mapa) return null;
    const chave = `${Math.round(p.passo.x / 2)},${Math.round(p.passo.y / 2)}`, n = naRua.get(chave) ?? 0;
    naRua.set(chave, n + 1);
    return [p.passo.x + 0.5 + n * 2.6, p.passo.y + 0.5];
  };
  return (
    <div className="mapa" data-mapa={mapa}>
      <div ref={janela} className="mapa-janela" tabIndex={0} role="region" aria-label={`Mapa: ${m.nome}. Use as setas para andar pelo mapa.`}
        onPointerDown={(e) => { arrastou.current = false; if (e.pointerType === 'mouse' && e.button === 0) arrasto.current = { x: e.clientX, y: e.clientY, sx: janela.current!.scrollLeft, sy: janela.current!.scrollTop }; }}
        onPointerMove={(e) => { const a = arrasto.current; if (!a) return; if (Math.hypot(e.clientX - a.x, e.clientY - a.y) > 5) arrastou.current = true; if (arrastou.current) { janela.current!.scrollLeft = a.sx - (e.clientX - a.x); janela.current!.scrollTop = a.sy - (e.clientY - a.y); } }}
        onPointerUp={() => { arrasto.current = null; }} onPointerLeave={() => { arrasto.current = null; }} onDragStart={(e) => e.preventDefault()} onClickCapture={(e) => { if (arrastou.current) { e.preventDefault(); e.stopPropagation(); } }}>
        <div ref={chao} className="mapa-chao" style={{ aspectRatio: `${m.largura} / ${m.altura}` }}>
          <img src={m.imagem} alt="" draggable={false} />
          <i className="mapa-noite" style={{ opacity: noite(minutos) }} />{chuva && <i className="mapa-chuva" />}
          {locais.map((l) => (
            <button key={l.id} type="button" className="mapa-local" data-local={l.id} aria-label={l.placa && l.nome} onClick={() => entrar(l)}
              style={{ left: `${(l.area[0] / m.largura) * 100}%`, top: `${(l.area[1] / m.altura) * 100}%`, width: `${(l.area[2] / m.largura) * 100}%`, height: `${(l.area[3] / m.altura) * 100}%` }}><span>{l.placa ?? l.nome}</span></button>
          ))}
          {pessoas.map((p) => {
            const onde = lugar(p);
            return onde && <Elo key={p.id} para={`/moradores/${p.id}`} className="mapa-pessoa" aria-label={`${p.nome}: ${p.passo ? descrever(p.passo) : p.onde}`} title={p.nome} style={{ left: `${(onde[0] / m.largura) * 100}%`, top: `${(onde[1] / m.altura) * 100}%` }}><img data-voa src={p.imagem} alt="" draggable={false} /></Elo>;
          })}
        </div>
      </div>
      <div className="mapa-zoom" role="group" aria-label="Zoom do mapa"><button type="button" onClick={() => zoom(1)} disabled={z === ZOOMS.length - 1} aria-label="Aproximar">+</button><button type="button" onClick={() => zoom(-1)} disabled={z === 0} aria-label="Afastar">−</button></div>
    </div>
  );
}

/** Onde cada morador está na hora escolhida. */
export function ondeEstao(passos: Map<string, Passo[]>, minutos: number, casa: (id: string) => Local | undefined): Pessoa[] {
  return moradores.map((m) => {
    const lista = passos.get(m.id) ?? [], passo = lista.findLast((p) => p.minutos <= minutos) ?? null, l = passo && LUGARES[passo.lugar], emCasa = casa(m.id);
    const local = !passo || passo.lugar === 'bed' ? (emCasa?.id ?? null) : (l?.local ?? null);
    return { id: m.id, nome: m.nome, imagem: m.imagem, passo: passo?.lugar === 'bed' ? null : passo, local, mapa: l?.mapa ?? null, onde: emCasa ? 'Em casa' : 'Fora do vale' };
  });
}
