import type { Noz, RegiaoIlha } from './tiposMundo';

export type Terreno = 'mar' | 'rio' | 'areia' | 'grama' | 'mata' | 'terra' | 'pedra' | 'escuro' | 'lava' | 'ponte' | 'caminho';
type Ponto = [number, number];
export interface Regiao { id: RegiaoIlha; nome: string; largura: number; altura: number; base: Terreno; formas: [Terreno, Ponto[]][]; marcos: [string, number, number][]; chegar: string }

const bolha = (x: number, y: number, rx: number, ry: number): Ponto[] => Array.from({ length: 16 }, (_, i) => [x + Math.cos((i / 8) * Math.PI) * rx, y + Math.sin((i / 8) * Math.PI) * ry]);
const caixa = (x: number, y: number, l: number, a: number): Ponto[] => [[x, y], [x + l, y], [x + l, y + a], [x, y + a]];

/**
 * Desenho esquemático da Ilha Gengibre, em ladrilhos do jogo. Só o contorno é aproximado:
 * as nozes usam a posição que o próprio jogo dá no nome de cada uma.
 */
export const REGIOES: Regiao[] = [
  { id: 'sul', nome: 'Cais e praia', largura: 43, altura: 45, base: 'mar', chegar: 'É onde o barco do Willy para.', formas: [
    ['areia', [[0, 8], [43, 8], [43, 34], [34, 38], [24, 36], [12, 38], [0, 36]]], ['mata', [[0, 0], [43, 0], [43, 7], [24, 9], [0, 10]]], ['grama', caixa(13, 0, 9, 12)], ['caminho', caixa(16, 0, 3, 34)], ['ponte', caixa(17, 34, 4, 11)], ['ponte', caixa(9, 16, 6, 7)]],
    marcos: [['Barco do Willy', 19, 42], ['Resort', 12, 19], ['Para o norte', 17.5, 2]] },
  { id: 'leste', nome: 'Selva leste', largura: 35, altura: 50, base: 'mata', chegar: 'Saindo da praia, siga para a direita.', formas: [
    ['grama', [[0, 40], [8, 36], [8, 26], [12, 12], [18, 5], [28, 5], [31, 14], [28, 24], [35, 26], [35, 34], [26, 38], [22, 46], [10, 48], [0, 47]]], ['caminho', [[0, 42], [13, 39], [15, 28], [20, 13], [23, 13], [18, 29], [34, 28], [34, 31], [18, 32], [16, 42], [0, 45]]], ['ponte', caixa(18, 4.5, 8, 6)]],
    marcos: [['Cabana do Leo', 22, 5], ['Santuário do gorila', 16, 23], ['Para o santuário', 30, 33]] },
  { id: 'santuario', nome: 'Santuário', largura: 48, altura: 40, base: 'mata', chegar: 'Fica a leste da selva do Leo.', formas: [
    ['grama', [[0, 22], [10, 16], [18, 11], [32, 11], [39, 22], [35, 34], [20, 37], [8, 34], [0, 30]]], ['caminho', [[0, 25], [16, 24], [16, 27], [0, 28]]], ['pedra', bolha(24, 25, 9, 6)], ['rio', bolha(24, 24, 2.6, 2)]],
    marcos: [['Santuário das gemas', 24, 19]] },
  { id: 'sudeste', nome: 'Enseada dos piratas', largura: 35, altura: 35, base: 'mar', chegar: 'Precisa do resort. Entre pelo lado direito da praia.', formas: [
    ['areia', [[0, 6], [10, 4], [30, 6], [34, 14], [30, 24], [20, 27], [8, 26], [0, 20]]], ['mata', [[0, 0], [35, 0], [35, 6], [0, 7]]], ['pedra', [[24, 2], [35, 2], [35, 13], [30, 15], [25, 12]]], ['escuro', caixa(27.5, 8, 3, 4)], ['rio', bolha(18, 22, 3, 2.4)], ['pedra', bolha(32, 19, 2, 1.6)]],
    marcos: [['Esconderijo dos piratas', 27, 5], ['Pedra da sereia', 30, 21.5]] },
  { id: 'oeste', nome: 'Oeste e fazenda', largura: 110, altura: 90, base: 'mar', chegar: 'Dê 10 nozes ao papagaio para tirar a tartaruga do caminho.', formas: [
    ['areia', [[14, 0], [110, 0], [110, 84], [92, 86], [70, 88], [58, 87], [50, 88], [30, 86], [18, 84], [14, 76], [16, 64], [11, 56], [14, 44], [10, 34], [13, 18], [11, 6]]],
    ['grama', [[24, 0], [110, 0], [110, 72], [96, 78], [80, 75], [66, 71], [52, 67], [40, 63], [34, 56], [28, 46], [30, 34], [24, 24], [22, 8]]],
    ['mata', [[26, 0], [58, 0], [57, 9], [50, 15], [48, 27], [30, 28], [28, 14]]], ['mata', [[74, 0], [110, 0], [110, 2], [100, 6], [74, 9]]], ['mata', [[104, 14], [110, 14], [110, 66], [105, 66]]],
    ['pedra', [[57, 0], [66, 0], [66, 7], [57, 6]]], ['pedra', caixa(91, 27, 11, 6)], ['pedra', caixa(16, 19, 8, 4)], ['rio', [[68, 0], [72, 0], [72, 34], [69, 46], [62, 50], [59, 45], [66, 40], [68, 30]]], ['rio', bolha(43.5, 54, 4, 2.6)],
    ['caminho', [[48, 20], [110, 20], [110, 23], [48, 23]]], ['ponte', caixa(66, 19.5, 8, 4)], ['terra', caixa(75, 43, 26, 24)], ['caminho', caixa(82, 22, 3, 22)], ['ponte', caixa(75, 36, 6, 6)],
    ['rio', bolha(36, 71, 3.4, 2)], ['rio', bolha(49, 77, 3.4, 2.2)], ['rio', bolha(37, 79, 2.6, 1.6)], ['ponte', [[56, 83], [69, 81], [71, 86], [58, 89]]], ['ponte', caixa(15.5, 51, 5, 4)]],
    marcos: [['Fazenda da ilha', 90, 58], ['Casa', 78, 38], ['Sala do Qi', 20, 20], ['Cabana da Passarinha', 20, 51.5], ['Navio naufragado', 66, 88], ['Caverna dos cristais', 58, 2], ['Caverna do Sapo Glutão', 96, 28.5], ['Bosque das gosmas-tigre', 40, 16], ['Poças da maré', 40, 69]] },
  { id: 'norte', nome: 'Norte e escavação', largura: 70, altura: 90, base: 'mata', chegar: 'A primeira noz, dada ao papagaio do Leo, abre este caminho.', formas: [
    ['grama', [[2, 26], [6, 14], [18, 9], [28, 5], [50, 5], [60, 14], [66, 26], [66, 60], [62, 84], [40, 89], [30, 89], [6, 88], [4, 78], [14, 68], [20, 60], [24, 56], [6, 56], [2, 46]]],
    ['pedra', [[24, 0], [54, 0], [52, 14], [47, 24], [33, 24], [26, 14]]], ['escuro', caixa(38, 19, 4, 5)], ['lava', bolha(40, 4, 5, 2.6)], ['terra', [[2, 45], [14, 43], [18, 47], [18, 55], [3, 55]]],
    ['rio', [[7, 14], [11, 14], [11, 36], [24, 46], [26, 58], [23, 70], [23, 90], [18, 90], [18, 70], [22, 58], [21, 49], [8, 39]]], ['ponte', caixa(17, 49, 10, 3)], ['caminho', [[33, 90], [37, 90], [38, 60], [27, 53], [27, 50], [39, 56], [42, 24], [38, 24], [35, 56]]], ['ponte', caixa(42, 43, 8, 4)], ['caminho', [[37, 58], [62, 50], [62, 53], [37, 61]]]],
    marcos: [['Vulcão', 40, 13], ['Escritório Local', 48, 49], ['Local de Escavação', 10, 52], ['Comerciante da Ilha', 36, 71], ['Para o cais', 35, 88]] },
  { id: 'caldeira', nome: 'Topo do vulcão', largura: 40, altura: 42, base: 'escuro', chegar: 'Depois do décimo andar do vulcão.', formas: [
    ['pedra', [[4, 10], [20, 4], [36, 10], [37, 36], [30, 40], [8, 39], [3, 34]]], ['lava', bolha(20, 20, 13, 10)], ['pedra', bolha(21, 19, 5, 3.6)], ['ponte', caixa(19.5, 22, 3, 9)]],
    marcos: [['Forja', 21, 17]] },
];
export const OUTRAS: { id: RegiaoIlha; nome: string; chegar: string }[] = [
  { id: 'vulcao', nome: 'Dentro do vulcão', chegar: 'Os andares mudam a cada visita, por isso não há lugar fixo: as nozes caem conforme você explora.' },
  { id: 'qualquer', nome: 'Em qualquer lugar', chegar: 'Estas não têm lugar fixo.' },
];

function dentro(x: number, y: number, p: Ponto[]) {
  let sim = false;
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
    const [xi, yi] = p[i]!, [xj, yj] = p[j]!;
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) sim = !sim;
  }
  return sim;
}
const RETOS = new Set<Terreno>(['ponte', 'terra', 'escuro']);
/** Terreno num ponto. A borda ondula de leve para não parecer régua; construções ficam retas. */
export function terreno(r: Regiao, x: number, y: number): Terreno {
  const limite = (v: number, max: number) => Math.max(0.05, Math.min(max - 0.05, v));
  const ox = limite(x + Math.sin(y * 0.9) * 0.45 + Math.sin(y * 0.31 + 2) * 0.5, r.largura), oy = limite(y + Math.sin(x * 0.8 + 1) * 0.45 + Math.sin(x * 0.27) * 0.5, r.altura);
  for (let i = r.formas.length - 1; i >= 0; i--) { const [t, p] = r.formas[i]!; if (RETOS.has(t) ? dentro(x, y, p) : dentro(ox, oy, p)) return t; }
  return r.base;
}

export interface Pino { id: string; x: number; y: number; nozes: Noz[] }
/** Nozes no mesmo ponto dividem um pino. */
export function pinos(nozes: Noz[]): Pino[] {
  const mapa = new Map<string, Pino>();
  for (const n of nozes) {
    if (n.x === null || n.y === null) continue;
    const id = `${n.x}-${n.y}`, p = mapa.get(id);
    if (p) p.nozes.push(n); else mapa.set(id, { id, x: n.x, y: n.y, nozes: [n] });
  }
  return [...mapa.values()];
}
export const somar = (nozes: Noz[], marcadas?: ReadonlySet<string>) => nozes.reduce((s, n) => s + (!marcadas || marcadas.has(n.id) ? n.quantidade : 0), 0);
