import type { IdEstacao, Plantacao } from '../data/tipos';
import { animarNaTela, movimentoReduzido } from '../nucleo/movimento';
import { base, c, carregar, carregarTodos, NOMES_DA_CENA } from './sprites';

export type EstadoLote = 'mato' | 'terra' | 'semente' | 'crescendo' | 'pronta';
export interface Lote { estado: EstadoLote; planta: Plantacao; fase: number; molhado: boolean; desde: number }
export type Efeito = 'arar' | 'semear' | 'regar' | 'colher';

interface Paleta { ceu: [string, string]; serra: string; serra2: string; colina: string; grama: string; escura: string; clara: string; flores: string[]; ar: string[] }
const PALETAS: Record<IdEstacao, Paleta> = {
  primavera: { ceu: ['#3fa4ec', '#c4ecff'], serra: '#7fb6dd', serra2: '#5f9bc8', colina: '#4fae52', grama: '#74cc4c', escura: '#5db83f', clara: '#92de62', flores: ['#ffffff', '#ff9ec4', '#ffe066'], ar: ['#ffc4dc', '#ffffff'] },
  verao: { ceu: ['#1689e0', '#a6e4ff'], serra: '#6aa9d8', serra2: '#4a8bc0', colina: '#3a9a45', grama: '#5cbf3f', escura: '#47aa33', clara: '#80d652', flores: ['#ffe066', '#ff8a5c', '#ffffff'], ar: ['#fff4a8', '#ffffff'] },
  outono: { ceu: ['#5fa9da', '#ffe3b8'], serra: '#a7a3bd', serra2: '#8b88aa', colina: '#b98a35', grama: '#d9ae4c', escura: '#c79a3c', clara: '#eac468', flores: ['#e8633a', '#a83c5c', '#fff0c8'], ar: ['#e8633a', '#d98a2b', '#b8433c'] },
  inverno: { ceu: ['#7fc0ea', '#eef8ff'], serra: '#b9d6ea', serra2: '#9cc0dc', colina: '#cfe6f4', grama: '#eaf5fc', escura: '#d3e8f5', clara: '#ffffff', flores: ['#b9dcf2', '#ffffff'], ar: ['#ffffff'] },
};
const QUADRO: Record<IdEstacao, number> = { primavera: 0, verao: 1, outono: 2, inverno: 3 };

function sorteio(semente: number) {
  let s = semente;
  return () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const camada = (l: number, a: number) => {
  const tela = document.createElement('canvas');
  tela.width = l; tela.height = a;
  const ctx = tela.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;
  return [tela, ctx] as const;
};
const misturar = (a: string, b: string, t: number) => {
  const n = (h: string, i: number) => parseInt(h.slice(i, i + 2), 16);
  return `rgb(${[1, 3, 5].map((i) => Math.round(n(a, i) + (n(b, i) - n(a, i)) * t)).join(' ')})`;
};

const NUVENS = [[[6, 0, 14, 4], [2, 4, 26, 4], [0, 8, 34, 4]], [[10, 0, 12, 4], [4, 4, 30, 5], [0, 9, 44, 4], [26, 1, 10, 4]], [[4, 0, 12, 3], [0, 3, 22, 4]]];

type Sprites = Record<(typeof NOMES_DA_CENA)[number], HTMLImageElement>;
interface Fundo { ceu: HTMLCanvasElement; tela: HTMLCanvasElement; casaX: number; casaY: number }
interface Medidas { L: number; A: number; S: number; campo: { x: number; y: number; lado: number; cols: number; linhas: number }; horizonte: number; estreito: boolean }

function pintarCeu(p: Paleta, m: Medidas) {
  const [tela, ctx] = camada(m.L, m.A);
  const h = m.horizonte + 14, faixas = 8;
  for (let i = 0; i < faixas; i++) {
    const y = Math.round((i / faixas) * h), cor = misturar(p.ceu[0], p.ceu[1], i / (faixas - 1));
    ctx.fillStyle = cor;
    ctx.fillRect(0, y, m.L, h - y);
    if (i) for (let x = 0; x < m.L; x += 4) ctx.fillRect(x + (i % 2) * 2, y - 2, 2, 2);
  }
  const serra = (cor: string, alt: number, fase: number, neve: boolean) => {
    for (let x = 0; x < m.L; x += 2) {
      const n = Math.abs(Math.sin(x * 0.021 + fase)) * 0.6 + Math.abs(Math.sin(x * 0.047 + fase * 2.1)) * 0.3 + Math.sin(x * 0.19 + fase) * 0.05;
      const topo = Math.round((m.horizonte - alt * n) / 2) * 2;
      ctx.fillStyle = cor;
      ctx.fillRect(x, topo, 2, h - topo);
      if (neve && n > 0.6) { ctx.fillStyle = '#ffffff'; ctx.fillRect(x, topo, 2, Math.round((n - 0.6) * alt * 0.7) + ((x / 2) % 2) * 2); }
    }
  };
  serra(p.serra, m.horizonte * 0.55, 1.2, true);
  serra(p.serra2, m.horizonte * 0.3, 3.7, false);
  return tela;
}

function pintarTerra(e: IdEstacao, p: Paleta, m: Medidas, s: Sprites) {
  const [tela, ctx] = camada(m.L, m.A);
  const r = sorteio(7), { L, A, horizonte: hz, campo } = m;
  for (let x = 0; x < L; x += 2) {
    const topo = hz - 5 + Math.round((Math.sin(x * 0.018 + 0.6) * 5 + Math.sin(x * 0.05) * 2) / 2) * 2;
    ctx.fillStyle = p.colina; ctx.fillRect(x, topo, 2, 30);
    const frente = hz + 4 + Math.round(Math.sin(x * 0.026 + 2) * 1.5) * 2;
    ctx.fillStyle = p.clara; ctx.fillRect(x, frente, 2, 2);
    ctx.fillStyle = p.grama; ctx.fillRect(x, frente + 2, 2, A - frente);
  }
  const arvore = (qual: 'carvalho' | 'bordo' | 'pinheiro', x: number, y: number, escala = 1) => {
    const img = s[qual];
    if (!img.naturalWidth) return;
    const lw = img.naturalWidth / 4, l = Math.round((lw / 2) * escala), a = Math.round((img.naturalHeight / 2) * escala);
    ctx.fillStyle = p.escura; ctx.fillRect(Math.round(x - l * 0.3), y - 2, Math.round(l * 0.6), 3);
    ctx.drawImage(img, QUADRO[e] * lw, 0, lw, img.naturalHeight, Math.round(x - l / 2), y - a, l, a);
  };
  // tufos, mais ralos perto de quem lê
  for (let i = 0; i < (L * A) / 420; i++) {
    const x = Math.round(r() * L), y = Math.round(hz + 14 + r() * (A - hz - 16));
    ctx.fillStyle = r() > 0.4 ? p.escura : p.clara;
    ctx.fillRect(x, y, 1, 2); ctx.fillRect(x + 2, y - 1, 1, 3); ctx.fillRect(x + 4, y, 1, 2);
  }
  const casaX = m.estreito ? Math.round(L - 118) : Math.round(Math.min(L - 158, campo.x + campo.cols * campo.lado - 78)), casaY = campo.y - 12;
  const passos = Math.ceil(L / 30);
  for (let i = 0; i <= passos; i++) {
    const x = i * 30 + r() * 14 - 6;
    if (x > casaX - 8 && x < casaX + 140 && casaY - 100 < hz) { if (r() > 0.5) arvore('pinheiro', x, hz + 8, 0.8); continue; }
    arvore((['pinheiro', 'carvalho', 'pinheiro', 'bordo'] as const)[Math.floor(r() * 4)]!, x, hz + 9 + Math.round(r() * 5), 0.72 + r() * 0.28);
  }
  // caminho da porta até o canteiro
  const terra = e === 'inverno' ? '#d9c3a8' : '#dba968', borda = e === 'inverno' ? '#bfa88e' : '#bd8648';
  const porta = casaX + 88;
  for (let y = casaY - 4; y < campo.y + 3; y += 2) { const o = Math.round(Math.sin(y * 0.4)) * 2; ctx.fillStyle = borda; ctx.fillRect(porta - 12 + o, y, 26, 2); ctx.fillStyle = terra; ctx.fillRect(porta - 10 + o, y, 22, 2); }
  if (!m.estreito) {
    base(ctx, s.poco, casaX - 66, casaY - 14, 48, 75);
  }
  base(ctx, s.casa, casaX, casaY, 144, 144);
  base(ctx, s.correio, casaX + 118, casaY + 9, 16, 32);
  if (!m.estreito) base(ctx, s.caixa, casaX - 6, casaY + 10, 30, 28);
  for (let i = 0; i < L / 9; i++) {
    const x = Math.round(r() * L), y = Math.round(hz + 24 + r() * (A - hz - 30));
    if (y > casaY - 30 && x > campo.x - 14 && x < campo.x + campo.cols * campo.lado + 14 && y < campo.y + campo.linhas * campo.lado + 10) continue;
    ctx.fillStyle = p.flores[i % p.flores.length]!;
    ctx.fillRect(x - 1, y, 3, 1); ctx.fillRect(x, y - 1, 1, 3);
  }
  return { tela, casaX, casaY };
}

export interface Vale { mudarEstacao(e: IdEstacao): void; efeito(i: number, tipo: Efeito, imagem?: string): void; destruir(): void }

export function criarVale(tela: HTMLCanvasElement, canteiro: HTMLElement, lotes: () => Lote[], estacaoInicial: IdEstacao): Vale {
  const ctx = tela.getContext('2d')!;
  let estacao = estacaoInicial, sprites: Sprites | null = null, m: Medidas | null = null;
  let fundo: Fundo | null = null, antigo: Fundo | null = null;
  let troca = 1, agora = 0, vivo = true;
  const plantas = new Map<string, HTMLImageElement>();
  const fagulhas: { x: number; y: number; vx: number; vy: number; g: number; vida: number; cor: string; t: number }[] = [];
  const colhidos: { x: number; y: number; img: HTMLImageElement; t: number }[] = [];
  const r = sorteio(21);
  const ar = Array.from({ length: 46 }, () => ({ x: r(), y: r(), v: 0.5 + r(), f: r() * 6, k: Math.floor(r() * 9) }));

  const planta = (src: string) => {
    const img = plantas.get(src);
    if (!img) { void carregar(src).then((i) => plantas.set(src, i)); return undefined; }
    return img;
  };
  const montar = (): Fundo | null => {
    if (!sprites || !m) return null;
    const p = PALETAS[estacao];
    return { ceu: pintarCeu(p, m), ...pintarTerra(estacao, p, m, sprites) };
  };
  const medir = () => {
    const area = tela.parentElement!.getBoundingClientRect(), campo = canteiro.getBoundingClientRect();
    if (!area.width || !campo.width) return;
    const cs = getComputedStyle(canteiro), cols = Number(cs.getPropertyValue('--colunas')), linhas = Number(cs.getPropertyValue('--linhas'));
    const S = campo.width / cols / 16;
    const L = Math.ceil(area.width / S), A = Math.ceil(area.height / S);
    const y = Math.round((campo.top - area.top) / S), estreito = area.width < 760;
    tela.width = L; tela.height = A;
    tela.style.width = `${L * S}px`; tela.style.height = `${A * S}px`;
    ctx.imageSmoothingEnabled = false;
    m = { L, A, S, campo: { x: Math.round((campo.left - area.left) / S), y, lado: 16, cols, linhas }, horizonte: Math.max(46, estreito ? y - 62 : Math.min(y - 82, Math.round((tela.parentElement!.querySelector('h1')!.getBoundingClientRect().top - area.top) / S) - 20)), estreito };
    antigo = null; troca = 1;
    fundo = montar();
    if (movimentoReduzido()) desenhar(0);
  };

  function desenharLote(l: Lote, i: number, M: Medidas) {
    const x = M.campo.x + (i % M.campo.cols) * 16, y = M.campo.y + Math.floor(i / M.campo.cols) * 16;
    if (l.estado === 'mato') return;
    ctx.fillStyle = l.molhado ? '#6b3f27' : '#a5673a'; ctx.fillRect(x + 1, y + 1, 14, 14);
    ctx.fillStyle = l.molhado ? '#57311d' : '#8a5230';
    for (let k = 3; k < 14; k += 4) ctx.fillRect(x + 2, y + k, 12, 1);
    ctx.fillStyle = l.molhado ? '#835234' : '#bf7f4c'; ctx.fillRect(x + 1, y + 1, 14, 1);
    if (l.estado === 'terra') return;
    const img = planta(l.planta.fases[l.fase]!);
    if (!img?.naturalWidth) return;
    const idade = (performance.now() - l.desde) / 1000, k = movimentoReduzido() || idade > 0.5 ? 0 : Math.sin(idade * 13) * (0.5 - idade) * 0.8;
    const brisa = movimentoReduzido() ? 0 : Math.round(Math.sin(agora * 1.6 + x * 0.12) * 0.55);
    const w = Math.round((img.naturalWidth / 3) * (1 - k * 0.6)), a = Math.round((img.naturalHeight / 3) * (1 + k));
    base(ctx, img, x + 8 - w / 2 + (a > 14 ? brisa : 0), y + 14, w, a);
  }

  function desenhar(t: number) {
    const dt = Math.min(0.1, t - agora);
    agora = t;
    if (!m || !fundo || !sprites) return;
    const M = m, p = PALETAS[estacao], parado = movimentoReduzido();
    const desce = parado ? 0 : Math.round(Math.min(30, (scrollY / M.S) * 0.22));
    // Na troca de estação, cada ladrilho mostra o vale antigo até chegar a vez dele.
    const camadas = (qual: (f: Fundo) => HTMLCanvasElement, dy: number) => {
      if (troca >= 1 || !antigo) { ctx.drawImage(qual(fundo!), 0, dy); return; }
      const q = 20, total = M.L / q + M.A / q;
      for (let y = 0; y * q < M.A; y++) for (let x = 0; x * q < M.L; x++) {
        const chegou = troca * 1.25 >= (x + (M.A / q - y)) / total + ((x * 7 + y * 13) % 5) * 0.02;
        ctx.drawImage(qual(chegou ? fundo! : antigo), x * q, y * q, q, q, x * q, y * q + dy, q, q);
      }
    };
    if (troca < 1) troca = Math.min(1, troca + dt / 0.9);
    ctx.clearRect(0, 0, M.L, M.A);
    camadas((f) => f.ceu, desce);
    // sol
    ctx.fillStyle = estacao === 'inverno' ? '#ffffff' : '#fff3b0';
    const sx = Math.round(M.L * (M.estreito ? 0.2 : 0.4)), sy = Math.round(M.horizonte * 0.34) + desce;
    for (const [dx, dy, w, h] of [[-5, -9, 10, 18], [-9, -5, 18, 10], [-7, -7, 14, 14]] as const) ctx.fillRect(sx + dx, sy + dy, w, h);
    // nuvens
    ctx.fillStyle = '#ffffff';
    for (let i = 0; i < (M.estreito ? 4 : 7); i++) {
      const forma = NUVENS[i % 3]!, larg = M.L + 100;
      const x = Math.round(((i * 0.29 * larg + (parado ? 0 : t * (1.6 + (i % 3) * 0.9))) % larg) - 60), y = Math.round(4 + ((i * 37) % 100) / 100 * M.horizonte * 0.42) + desce;
      for (const [a, b, w, h] of forma) ctx.fillRect(x + a!, y + b!, w!, h!);
    }
    camadas((f) => f.tela, 0);
    // fumaça da chaminé
    if (!parado) for (let i = 0; i < 4; i++) {
      const v = (t * 0.22 + i / 4) % 1, s = 2 + Math.round(v * 5);
      ctx.fillStyle = `rgb(255 255 255 / ${(0.7 * (1 - v)).toFixed(2)})`;
      ctx.fillRect(fundo.casaX + 108 + Math.round(Math.sin(v * 5 + i) * 3 + v * 9), fundo.casaY - 142 - Math.round(v * 30), s, s);
    }
    // canteiro
    const f = M.campo, lw = f.cols * 16, la = f.linhas * 16, seca = estacao === 'inverno' ? '#d9c3a8' : '#dba968';
    ctx.fillStyle = estacao === 'inverno' ? '#bfa88e' : '#bd8648';
    ctx.fillRect(f.x - 4, f.y - 2, lw + 8, la + 4); ctx.fillRect(f.x - 2, f.y - 4, lw + 4, la + 8);
    ctx.fillStyle = seca; ctx.fillRect(f.x - 2, f.y - 2, lw + 4, la + 4);
    const lista = lotes();
    lista.forEach((l, i) => desenharLote(l, i, M));
    // bichos
    const bicho = (img: HTMLImageElement, cx: number, y: number, amp: number, vel: number, fase: number, w: number, a: number) => {
      const k = parado ? fase : t * vel + fase, anda = Math.max(-1, Math.min(1, Math.sin(k) * 1.6)), indo = Math.cos(k) > 0, parou = Math.abs(Math.sin(k) * 1.6) >= 1;
      const pulo = parado || parou ? 0 : Math.abs(Math.round(Math.sin(t * 9 + fase)));
      base(ctx, img, cx + anda * amp, y - pulo, w, a, !indo);
    };
    if (M.estreito) {
      bicho(sprites.galinha, f.x - 24, f.y + 6, 10, 0.5, 1, 16, 16);
    } else {
      bicho(sprites.vaca, f.x - 84, f.y + la + 10, 14, 0.23, 0.4, 30, 23);
      bicho(sprites.galinha, f.x - 44, f.y + 16, 14, 0.5, 1, 16, 16);
      bicho(sprites['galinha-marrom'], f.x - 30, f.y + 42, 10, 0.42, 3.4, 16, 16);
      base(ctx, sprites.espantalho, f.x + lw + 6, f.y + 22, 16, 32);
    }
    // efeitos
    for (let i = fagulhas.length - 1; i >= 0; i--) {
      const k = fagulhas[i]!;
      k.x += k.vx * dt; k.y += k.vy * dt; k.vy += k.g * dt; k.vida -= dt;
      if (k.vida <= 0) { fagulhas.splice(i, 1); continue; }
      ctx.fillStyle = k.cor; ctx.fillRect(Math.round(k.x), Math.round(k.y), k.t, k.t);
    }
    for (let i = colhidos.length - 1; i >= 0; i--) {
      const k = colhidos[i]!;
      k.t += dt;
      if (k.t > 0.9) { colhidos.splice(i, 1); continue; }
      ctx.globalAlpha = k.t > 0.65 ? (0.9 - k.t) / 0.25 : 1;
      base(ctx, k.img, k.x, k.y - Math.sin(Math.min(1, k.t / 0.6) * Math.PI * 0.6) * 26, 16, 16);
      ctx.globalAlpha = 1;
    }
    // o que voa no ar da estação
    if (!parado) for (const g of ar.slice(0, estacao === 'inverno' ? 46 : estacao === 'outono' ? 26 : 16)) {
      const queda = estacao === 'verao' ? -4 : 9;
      const x = (((g.x * M.L + Math.sin(t * g.v + g.f) * 9 + t * 5 * g.v) % M.L) + M.L) % M.L, y = (((g.y * M.A + t * queda * g.v) % M.A) + M.A) % M.A;
      ctx.fillStyle = p.ar[g.k % p.ar.length]!;
      ctx.fillRect(Math.round(x), Math.round(y), estacao === 'verao' ? 1 : 2, estacao === 'inverno' || estacao === 'verao' ? (estacao === 'verao' ? 1 : 2) : 1);
    }
  }

  let parar = () => {};
  void carregarTodos(Object.fromEntries(NOMES_DA_CENA.map((n) => [n, c(n)])) as Record<(typeof NOMES_DA_CENA)[number], string>).then((s) => {
    if (!vivo) return;
    sprites = s;
    medir();
    parar = animarNaTela(tela, desenhar);
  });
  const observador = new ResizeObserver(medir);
  observador.observe(tela.parentElement!); observador.observe(canteiro);

  return {
    mudarEstacao(e) {
      if (e === estacao) return;
      estacao = e; antigo = fundo; troca = movimentoReduzido() ? 1 : 0; fundo = montar();
    },
    efeito(i, tipo, imagem) {
      if (!m || movimentoReduzido()) return;
      const x = m.campo.x + (i % m.campo.cols) * 16 + 8, y = m.campo.y + Math.floor(i / m.campo.cols) * 16 + 8;
      const cores = { arar: ['#bd8648', '#8a5230', '#e8c08a'], semear: ['#e8d08a', '#c79a4c'], regar: ['#7fd0ff', '#ffffff', '#3f9fe8'], colher: ['#ffd84a', '#ffffff', '#8ee05a'] }[tipo];
      for (let k = 0; k < 14; k++) {
        const a = Math.random() * Math.PI * 2, v = 14 + Math.random() * 34;
        fagulhas.push({ x, y: tipo === 'regar' ? y - 16 : y, vx: Math.cos(a) * v * (tipo === 'regar' ? 0.35 : 1), vy: tipo === 'regar' ? Math.random() * 30 : Math.sin(a) * v - 30, g: 170, vida: 0.35 + Math.random() * 0.3, cor: cores[k % cores.length]!, t: k % 3 ? 1 : 2 });
      }
      if (imagem) void carregar(imagem).then((img) => colhidos.push({ x: x - 8, y: y + 4, img, t: 0 }));
    },
    destruir() { vivo = false; parar(); observador.disconnect(); },
  };
}
