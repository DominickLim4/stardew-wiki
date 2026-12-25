import { plantacoes } from '../data/dados';
import { base, c } from './sprites';

export const LARGURA = 160, ALTURA = 90;
const couve = plantacoes.find((p) => p.ingles === 'Cauliflower')!;
const f = couve.fases;

export const IMAGENS = {
  enxada: c('enxada'), regador: c('regador'), picareta: c('picareta'), vara: c('vara'), cobre: c('no-cobre'), pedra: c('pedra-6'), ametistaNo: c('no-ametista'), poco: c('poco'), espantalho: c('espantalho'),
  f0: f[0]!, f1: f[1]!, f2: f[2]!, f3: f[3]!, f4: f[couve.pronta - 1]!, f5: f[couve.pronta]!, couve: couve.imagem, semente: couve.semente,
  minerio: '/sprites/minerais/minerio-de-cobre.png', peixe: '/sprites/peixes/cioba.png', ametista: '/sprites/minerais/ametista.png', abigail: '/sprites/moradores/abigail.png', casa: c('armazem'),
} as const;
export type Imagens = Record<keyof typeof IMAGENS, HTMLImageElement>;
type Ctx = CanvasRenderingContext2D;

const ret = (ctx: Ctx, cor: string, x: number, y: number, l: number, a: number) => { ctx.fillStyle = cor; ctx.fillRect(Math.round(x), Math.round(y), l, a); };
const entre = (t: number, a: number, b: number) => Math.max(0, Math.min(1, (t - a) / (b - a)));
const suave = (v: number) => v * v * (3 - 2 * v);

interface Pose { andando?: number; ferramenta?: HTMLImageElement; giro?: number; bracoAlto?: boolean; esquerda?: boolean; item?: HTMLImageElement }
/** Personagem original desenhado em blocos; não usa arte do jogo. (x, y) é o chão, no centro dos pés. */
function pessoa(ctx: Ctx, x: number, y: number, p: Pose = {}) {
  const passo = p.andando === undefined ? 0 : Math.floor(p.andando * 8) % 4, pulo = passo % 2;
  ctx.save();
  ctx.translate(Math.round(x), Math.round(y) - pulo);
  if (p.esquerda) ctx.scale(-1, 1);
  ret(ctx, 'rgb(15 47 74 / .22)', -7, -1 + pulo, 14, 2);
  const a = passo === 1 ? 2 : 0, b = passo === 3 ? 2 : 0;
  ret(ctx, '#1b3f78', -4, -7, 3, 6 - a); ret(ctx, '#1b3f78', 1, -7, 3, 6 - b);
  ret(ctx, '#5a3420', -5, -2 - a, 4, 2); ret(ctx, '#5a3420', 1, -2 - b, 4, 2);
  ret(ctx, '#ffffff', -5, -16, 10, 5); ret(ctx, '#2f6fc4', -5, -13, 10, 7); ret(ctx, '#2f6fc4', -3, -16, 2, 3); ret(ctx, '#2f6fc4', 2, -16, 2, 3); ret(ctx, '#ffd84a', 0, -12, 2, 2);
  ret(ctx, '#7a4526', -5, -25, 10, 9); ret(ctx, '#f2bd8f', -3, -23, 8, 7); ret(ctx, '#0f2f4a', 2, -21, 1, 3); ret(ctx, '#e58f7a', 3, -18, 2, 1);
  ret(ctx, '#f2d16b', -8, -26, 16, 2); ret(ctx, '#f2d16b', -5, -30, 10, 4); ret(ctx, '#c4473a', -5, -27, 10, 1); ret(ctx, '#d3a93e', -8, -25, 16, 1);
  if (p.item) { ret(ctx, '#ffffff', -6, -27, 2, 11); ret(ctx, '#ffffff', 4, -27, 2, 11); base(ctx, p.item, -8, -30, 16, 16); }
  else if (p.ferramenta?.naturalWidth) {
    ctx.save();
    ctx.translate(2, -13); ctx.rotate(p.giro ?? 0);
    ret(ctx, '#ffffff', -1, -1, 6, 3); ret(ctx, '#f2bd8f', 4, -1, 2, 3);
    ctx.drawImage(p.ferramenta, 3, -13, 16, 16);
    ctx.restore();
  } else if (p.bracoAlto) { ret(ctx, '#ffffff', 3, -17, 6, 3); ret(ctx, '#f2bd8f', 8, -17, 2, 3); } else { ret(ctx, '#ffffff', -1, -15, 3, 5); ret(ctx, '#f2bd8f', -1, -10, 3, 2); }
  ctx.restore();
}
/** Giro da ferramenta: sobe devagar, desce de uma vez. `v` de 0 a 1. */
const golpe = (v: number) => (v < 0.55 ? -1.5 * suave(v / 0.55) : v < 0.7 ? -1.5 + 2.2 * ((v - 0.55) / 0.15) : 0.7 * (1 - (v - 0.7) / 0.3));

function campo(ctx: Ctx, noite = 0) {
  ret(ctx, '#7cc9f5', 0, 0, LARGURA, 34); ret(ctx, '#a8dcfa', 0, 20, LARGURA, 18);
  for (let x = 0; x < LARGURA; x += 2) { const t = 30 - Math.round((Math.sin(x * 0.06) * 4 + Math.sin(x * 0.13) * 2) / 2) * 2; ret(ctx, '#4fae52', x, t, 2, 40 - t); }
  ret(ctx, '#74cc4c', 0, 38, LARGURA, 52);
  for (let i = 0; i < 34; i++) ret(ctx, i % 3 ? '#5db83f' : '#92de62', (i * 47) % LARGURA, 42 + ((i * 29) % 46), 2, 2);
  if (noite) { ctx.globalAlpha = noite; ret(ctx, '#0f2f4a', 0, 0, LARGURA, ALTURA); ctx.globalAlpha = 1; }
}
function terra(ctx: Ctx, x: number, y: number, arada: number, molhada: boolean) {
  if (arada <= 0) return;
  ret(ctx, molhada ? '#6b3f27' : '#a5673a', x, y, 18, 18);
  for (let k = 3; k < 18; k += 4) ret(ctx, molhada ? '#57311d' : '#8a5230', x + 1, y + k, 16, 1);
}
function planta(ctx: Ctx, img: HTMLImageElement, x: number, y: number, estica = 0) {
  if (!img.naturalWidth) return;
  const l = Math.round(img.naturalWidth / 3), a = Math.round((img.naturalHeight / 3) * (1 + estica));
  base(ctx, img, x + 9 - l / 2, y + 16, l, a);
}
const estouro = (ctx: Ctx, x: number, y: number, v: number, cores: string[], n = 9) => {
  if (v <= 0 || v >= 1) return;
  for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2 + i, d = 4 + v * (12 + (i % 3) * 4); ret(ctx, cores[i % cores.length]!, x + Math.cos(a) * d, y + Math.sin(a) * d * 0.7 + v * v * 14 - v * 10, 2, 2); }
};

const LOTES = [62, 84, 106], CHAO = 62;

/** Animação desenhada, usada enquanto não existe gravação da lição de mesmo id. Os textos ficam em src/data/gravacoes.ts. */
export interface Animacao { duracao: number; /** Segundo em que cada passo começa. */ em: number[]; pintar: (ctx: Ctx, s: Imagens, t: number) => void }

export const ANIMACOES: Record<string, Animacao> = {
  plantar: {
    duracao: 9, em: [0, 4.5],
    pintar(ctx, s, t) {
      campo(ctx);
      base(ctx, s.espantalho, 136, 66, 16, 32);
      const arando = t < 4.5, k = Math.min(2, Math.floor((arando ? t : t - 4.5) / 1.5)), v = ((arando ? t : t - 4.5) % 1.5) / 1.5;
      LOTES.forEach((x, i) => {
        terra(ctx, x, CHAO, arando ? (i < k || (i === k && v > 0.7) ? 1 : 0) : 1, false);
        if (!arando && (i < k || (i === k && v > 0.65))) planta(ctx, s.f0, x, CHAO, i === k ? Math.max(0, 0.9 - v) * 1.4 : 0);
      });
      const de = k === 0 ? LOTES[0]! - 26 : LOTES[k - 1]! - 11, x = de + (LOTES[k]! - 11 - de) * suave(entre(v, 0, 0.25)), anda = v < 0.25;
      const g = entre(v, 0.28, 1);
      if (arando) {
        pessoa(ctx, x, CHAO + 14, { ferramenta: s.enxada, giro: anda ? -0.2 : golpe(g), ...(anda ? { andando: t } : {}) });
        estouro(ctx, LOTES[k]! + 9, CHAO + 8, entre(v, 0.7, 1), ['#bd8648', '#8a5230', '#74cc4c']);
      } else {
        pessoa(ctx, x, CHAO + 14, { bracoAlto: !anda, ...(anda ? { andando: t } : {}) });
        if (!anda && v < 0.66) { const q = entre(v, 0.35, 0.66); base(ctx, s.semente, x + 6 + q * 12, CHAO + 4 + q * 12 - Math.sin(q * Math.PI) * 16, 10, 10); }
      }
    },
  },
  regar: {
    duracao: 11, em: [0, 2.6, 7.1],
    pintar(ctx, s, t) {
      const cresc = entre(t, 7.1, 10.4), dias = cresc * 4, noite = cresc > 0 && cresc < 1 ? Math.max(0, Math.sin(dias * Math.PI * 2 - Math.PI / 2)) * 0.55 : 0;
      campo(ctx);
      base(ctx, s.poco, 6, 64, 38, 59);
      const fases = [s.f1, s.f2, s.f3, s.f4, s.f5];
      const regando = t >= 2.6 && t < 7.1, k = regando ? Math.min(2, Math.floor((t - 2.6) / 1.5)) : 0, v = regando ? ((t - 2.6) % 1.5) / 1.5 : 0;
      LOTES.forEach((x, i) => {
        terra(ctx, x, CHAO, 1, t >= 7.1 || (regando && (i < k || (i === k && v > 0.55))));
        const fase = Math.min(4, Math.floor(dias)), troca = dias - Math.floor(dias);
        planta(ctx, fases[cresc >= 1 ? 4 : fase]!, x, CHAO, cresc > 0 && cresc < 1 && fase > 0 ? Math.max(0, 0.25 - troca) * 0.9 : 0);
      });
      if (t < 2.6) {
        const volta = entre(t, 1.8, 2.6);
        pessoa(ctx, 50, CHAO + 14, { esquerda: volta < 0.5, ferramenta: s.regador, giro: 0.35 * Math.sin(entre(t, 0.3, 1.6) * Math.PI) });
        if (t > 0.5 && t < 1.6) for (let i = 0; i < 5; i++) ret(ctx, i % 2 ? '#7fd0ff' : '#ffffff', 26 + i * 4, 36 + ((t * 40 + i * 9) % 14), 2, 2);
      } else {
        const de = k === 0 ? 50 : LOTES[k - 1]! - 11, x = regando ? de + (LOTES[k]! - 11 - de) * suave(entre(v, 0, 0.25)) : LOTES[2]! - 11 + 40 * entre(t, 7.1, 8), anda = regando ? v < 0.25 : t < 8 && t >= 7.1;
        const joga = regando ? Math.sin(entre(v, 0.28, 0.95) * Math.PI) : 0;
        pessoa(ctx, x, CHAO + 14, { ferramenta: s.regador, giro: 0.5 * joga, ...(anda ? { andando: t } : {}) });
        if (joga > 0.4) for (let i = 0; i < 9; i++) ret(ctx, i % 3 ? '#7fd0ff' : '#ffffff', LOTES[k]! + 2 + (i * 5) % 14, CHAO - 6 + ((t * 60 + i * 7) % 20), 1, 3);
      }
      if (noite) { ctx.globalAlpha = noite; ret(ctx, '#0f2f4a', 0, 0, LARGURA, ALTURA); ctx.globalAlpha = 1; }
      if (cresc >= 1) LOTES.forEach((x, i) => estouro(ctx, x + 9, CHAO, entre(t, 10.4, 10.95 + i * 0.01), ['#ffd84a', '#ffffff']));
    },
  },
  minerar: {
    duracao: 8, em: [0, 1.6, 5.4],
    pintar(ctx, s, t) {
      ret(ctx, '#3b2c3a', 0, 0, LARGURA, ALTURA); ret(ctx, '#251b2b', 0, 0, LARGURA, 30);
      for (let x = 0; x < LARGURA; x += 16) { ret(ctx, '#54404f', x, 8 + (x % 3) * 3, 14, 20); ret(ctx, '#6b5363', x + 1, 8 + (x % 3) * 3, 12, 2); }
      ret(ctx, '#6d5344', 0, 34, LARGURA, 56); for (let i = 0; i < 40; i++) ret(ctx, i % 2 ? '#5d4538' : '#7e6251', (i * 53) % LARGURA, 38 + ((i * 31) % 50), 3, 2);
      for (const x of [22, 138]) { const b = Math.floor(t * 8 + x) % 3; ret(ctx, '#7a4526', x, 18, 2, 8); ret(ctx, '#ff9d2e', x - 1, 13 - b, 4, 5 + b); ret(ctx, '#ffe066', x, 15 - b, 2, 3); }
      base(ctx, s.pedra, 30, 60, 16, 16); base(ctx, s.pedra, 126, 82, 16, 16); base(ctx, s.ametistaNo, 132, 56, 16, 16);
      const quebrou = t >= 5, px = 92, x = 34 + 44 * suave(entre(t, 0.2, 1.5)), golpeN = Math.floor((t - 1.6) / 1.13), v = t >= 1.6 && !quebrou ? ((t - 1.6) % 1.13) / 1.13 : 0;
      if (!quebrou) base(ctx, s.cobre, px + (v > 0.68 && v < 0.85 ? (Math.floor(t * 40) % 2) * 2 - 1 : 0), 76, 16, 16);
      if (quebrou) {
        estouro(ctx, px + 8, 66, entre(t, 5, 5.6), ['#8a5a4a', '#d9753c', '#54404f'], 14);
        const e = entre(t, 6.2, 6.6); if (e > 0) { ret(ctx, '#17101c', px - 1, 62, 18, 14); ctx.globalAlpha = e; for (let k = 0; k < 4; k++) ret(ctx, '#c98b4c', px + 3, 63 + k * 3, 12, 1); ret(ctx, '#c98b4c', px + 3, 60, 2, 15); ret(ctx, '#c98b4c', px + 13, 60, 2, 15); ctx.globalAlpha = 1; }
      }
      const pegou = entre(t, 5.7, 6.1);
      pessoa(ctx, x, 78, quebrou ? (pegou >= 1 ? { item: s.minerio } : {}) : { ferramenta: s.picareta, giro: t < 1.6 ? -0.2 : golpe(v), ...(t < 1.5 && t > 0.2 ? { andando: t } : {}) });
      if (quebrou && pegou < 1) base(ctx, s.minerio, px - pegou * 18, 74 - Math.sin(entre(t, 5, 5.6) * Math.PI) * 18 - pegou * 26, 16, 16);
      if (v > 0) estouro(ctx, px + 4, 66, entre(v, 0.68, 1), ['#ffe066', '#d9753c'], 5 + golpeN);
    },
  },
  pescar: {
    duracao: 10, em: [0, 2.2, 4.4],
    pintar(ctx, s, t) {
      campo(ctx);
      ret(ctx, '#2f8fdc', 62, 44, 98, 46); ret(ctx, '#8fd6ff', 60, 44, 100, 2);
      for (let i = 0; i < 18; i++) ret(ctx, i % 2 ? '#58b1ee' : '#2179c2', 64 + ((i * 41 + Math.floor(t * 4) * 2) % 92), 50 + ((i * 17) % 38), 7, 1);
      ret(ctx, '#b27a45', 30, 60, 44, 8); ret(ctx, '#8a5a32', 30, 68, 44, 2); for (let x = 34; x < 74; x += 8) ret(ctx, '#8a5a32', x, 60, 1, 8); ret(ctx, '#7a4c2a', 68, 68, 4, 12);
      const carga = entre(t, 0.3, 1.3), lanca = entre(t, 1.4, 2.1), fisgou = t >= 3.7, jogo = entre(t, 4.4, 8.6), fim = entre(t, 8.6, 9);
      const bx = 74 + 42 * lanca, by = 62 - Math.sin(lanca * Math.PI) * 26 + (lanca >= 1 ? Math.sin(t * 5) * 1 + (fisgou ? 2 : 0) : 0);
      pessoa(ctx, 58, 64, fim > 0.4 ? { item: s.peixe } : { ferramenta: s.vara, giro: t < 1.3 ? -0.9 * carga : t < 1.6 ? -0.9 + 1.3 * entre(t, 1.3, 1.6) : 0.1 + (jogo > 0 ? Math.sin(t * 14) * 0.05 : 0) });
      if (t < 1.4) { ret(ctx, '#0f2f4a', 46, 26, 26, 5); ret(ctx, '#8ee05a', 47, 27, Math.round(24 * carga), 3); }
      if (lanca > 0 && fim < 0.4) {
        ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(77, 42); ctx.quadraticCurveTo((77 + bx) / 2, by - 4, bx + 1, by); ctx.stroke();
        ret(ctx, '#e23d3d', bx, by, 3, 2); ret(ctx, '#ffffff', bx, by + 2, 3, 1);
      }
      if (fisgou && t < 4.4) { const q = Math.min(1, (t - 3.7) * 6); ret(ctx, '#ffffff', 52, 18 - q * 3, 12, 15); ret(ctx, '#e23d3d', 57, 20 - q * 3, 3, 7); ret(ctx, '#e23d3d', 57, 28 - q * 3, 3, 3); }
      if (jogo > 0 && jogo < 1) {
        ret(ctx, '#0f2f4a', 124, 5, 28, 80); ret(ctx, '#8fd6ff', 127, 8, 13, 74); ret(ctx, '#58b1ee', 127, 46, 13, 36);
        const alvo = 40 + Math.sin(t * 2.1) * 22, barra = 40 + Math.sin(t * 2.1 - 0.35) * 21;
        ret(ctx, '#3fae3a', 128, barra - 11, 11, 24); ret(ctx, '#8ee05a', 129, barra - 10, 9, 22);
        ctx.drawImage(s.peixe, 127, Math.round(alvo - 6), 13, 13);
        const pr = 0.3 + jogo * 0.7; ret(ctx, '#4a3a2a', 143, 8, 5, 74); ret(ctx, pr > 0.66 ? '#8ee05a' : '#ffd84a', 143, 82 - Math.round(74 * pr), 5, Math.round(74 * pr));
      }
      if (fim > 0.4) estouro(ctx, 58, 28, entre(t, 8.8, 9.6), ['#ffd84a', '#ffffff', '#8fd6ff'], 12);
    },
  },
  presentear: {
    duracao: 8, em: [0, 2.4, 3.8],
    pintar(ctx, s, t) {
      campo(ctx);
      if (s.casa.naturalWidth) base(ctx, s.casa, -34, 58, 161, 160);
      ret(ctx, '#e3cfa6', 0, 62, LARGURA, 20); for (let i = 0; i < 26; i++) ret(ctx, '#cdb585', (i * 37) % LARGURA, 64 + ((i * 11) % 16), 5, 1);
      const x = 18 + 46 * suave(entre(t, 0.2, 2.1)), dado = entre(t, 2.5, 3.2), feliz = entre(t, 3.6, 4);
      ret(ctx, '#0f2f4a', 98, 14, 56, 60); ret(ctx, '#ffffff', 100, 16, 52, 56); ret(ctx, '#bfe6ff', 102, 18, 48, 52);
      if (s.abigail.naturalWidth) { const p = feliz > 0 && t < 5 ? Math.abs(Math.sin(t * 9)) * 3 : 0; ctx.save(); ctx.beginPath(); ctx.rect(102, 18, 48, 52); ctx.clip(); ctx.drawImage(s.abigail, 8, 6, 48, 52, 102, Math.round(18 - p), 48, 52); ctx.restore(); }
      pessoa(ctx, x, 78, { ...(dado <= 0 ? { item: s.ametista } : { bracoAlto: dado < 1 }), ...(t > 0.2 && t < 2.1 ? { andando: t } : {}) });
      if (dado > 0 && dado < 1) base(ctx, s.ametista, x + 4 + dado * 48, 52 - Math.sin(dado * Math.PI) * 22, 16, 16);
      if (feliz > 0) for (let i = 0; i < 6; i++) {
        const v = ((t - 3.6) * 0.55 + i / 6) % 1; if (t - 3.6 < i * 0.15) continue;
        const hx = Math.round(104 + ((i * 17) % 42) + Math.sin(v * 6 + i) * 2), hy = Math.round(56 - v * 50);
        ctx.globalAlpha = Math.min(1, (1 - v) * 2);
        for (const [a, b, w, h] of [[0, 1, 7, 2], [1, 0, 2, 4], [4, 0, 2, 4], [1, 3, 5, 1], [2, 4, 3, 1], [3, 5, 1, 1]] as const) ret(ctx, '#e8365d', hx + a, hy + b, w, h);
        ctx.globalAlpha = 1;
      }
    },
  },
};
