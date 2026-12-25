import { useEffect, useRef } from 'react';
import { terreno, type Regiao, type Terreno as Tipo } from '../data/ilha';

const CORES: Record<Tipo, [string, string, string]> = {
  mar: ['#2b8ade', '#3695e6', '#2480d2'], rio: ['#4aa9ee', '#5ab5f4', '#3f9de3'], areia: ['#f4d990', '#f0d183', '#f8e2a4'], grama: ['#5db83f', '#54ad38', '#6ac64a'], mata: ['#2f7d38', '#2a7233', '#378a40'],
  terra: ['#b9824f', '#ad7745', '#c48d59'], pedra: ['#8b7d86', '#80727b', '#978992'], escuro: ['#3b3142', '#352b3b', '#43384b'], lava: ['#ef5a2a', '#f47a34', '#ffb347'], ponte: ['#a5673a', '#985d33', '#b17345'], caminho: ['#dcb46c', '#d3aa61', '#e4bf7c'],
};
const AGUA = new Set<Tipo>(['mar', 'rio']);
const acaso = (x: number, y: number) => { const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return n - Math.floor(n); };
const P = 8;

/** Desenha a região em pixels, meio ladrilho por vez. */
export function Terreno({ regiao: r, livres }: { regiao: Regiao; livres: [number, number][] }) {
  const tela = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = tela.current!, ctx = c.getContext('2d')!, L = r.largura * 2, A = r.altura * 2;
    c.width = L * P; c.height = A * P;
    const grade = Array.from({ length: A }, (_, y) => Array.from({ length: L }, (_, x) => terreno(r, x / 2 + 0.25, y / 2 + 0.25)));
    for (let y = 0; y < A; y++) for (let x = 0; x < L; x++) {
      const t = grade[y]![x]!, cores = CORES[t], a = acaso(x, y), px = x * P, py = y * P, q = P / 4;
      ctx.fillStyle = t === 'ponte' ? cores[y % 2]! : cores[0]; ctx.fillRect(px, py, P, P);
      if (a > 0.55 && t !== 'ponte') { ctx.fillStyle = cores[a > 0.8 ? 1 : 2]; const s = AGUA.has(t) ? [P, q] : [q * 2, q]; ctx.fillRect(px + (AGUA.has(t) ? 0 : Math.floor(a * 40) % 3 * q), py + Math.floor(a * 90) % 3 * q, s[0]!, s[1]!); }
      const cima = grade[y - 1]?.[x], lado = grade[y]![x - 1], dir = grade[y]![x + 1];
      if (AGUA.has(t)) { // espuma na beira
        ctx.fillStyle = '#d5f1ff';
        if (cima && !AGUA.has(cima)) ctx.fillRect(px, py, P, q);
        if (lado && !AGUA.has(lado)) ctx.fillRect(px, py, q, P);
        if (dir && !AGUA.has(dir)) ctx.fillRect(px + P - q, py, q, P);
      } else if (cima && cima !== t && (t === 'pedra' || t === 'escuro' || t === 'ponte')) { ctx.fillStyle = '#0f2f4a55'; ctx.fillRect(px, py, P, q); } else if (cima && AGUA.has(cima)) { ctx.fillStyle = '#0f2f4a30'; ctx.fillRect(px, py + P - q, P, q); }
    }
    let vivo = true;
    const plantar = (src: string, tipo: Tipo, chance: number, tamanho: number) => {
      const img = new Image();
      img.onload = () => {
        if (!vivo) return;
        ctx.imageSmoothingEnabled = false;
        for (let y = 2; y < r.altura; y += 2) for (let x = 0; x < r.largura; x += 2) {
          const px = x + acaso(x, y) * 1.4, py = y + acaso(y, x) * 1.2;
          if (acaso(x * 3 + 7, y * 5) > chance || terreno(r, px, py) !== tipo || livres.some(([a, b]) => Math.abs(a - px) < 3 && b - py < 1.5 && py - b < 4.5)) continue;
          const w = tamanho * P * 2, h = (w * img.height) / img.width;
          ctx.drawImage(img, px * P * 2 - w / 2, py * P * 2 - h, w, h);
        }
      };
      img.src = src;
    };
    plantar('/sprites/mundo/arvores/palmeira.png', 'mata', 0.34, 2.8); plantar('/sprites/mundo/arvores/palmeira.png', 'areia', 0.035, 3); plantar('/sprites/mundo/arvores/mogno.png', 'mata', 0.12, 3);
    return () => { vivo = false; };
  }, [r, livres]);
  return <canvas ref={tela} aria-hidden="true" />;
}
