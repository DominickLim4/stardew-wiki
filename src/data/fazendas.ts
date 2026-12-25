import { fabricacao, ficha } from './dados';
import bruto from './mundo/fazendas.json';

export type IdFazenda = 'padrao' | 'rios' | 'floresta' | 'colina' | 'remota' | 'quatro-cantos' | 'praia' | 'prados';
interface MapaBruto { id: IdFazenda; ingles: string; terra: number; largura: number; altura: number; imagem: string; icone: string }
export interface Obra { id: string; nome: string; ingles: string; largura: number; altura: number; preco: number; dias: number; materiais: { nome: string; quantidade: number }[]; imagem: string }
export type TipoZona = 'plantar' | 'animais' | 'maquinas' | 'agua' | 'especial';
/** Área em ladrilhos: coluna, linha, largura e altura. */
export interface Zona { tipo: TipoZona; nome: string; area: [number, number, number, number]; motivo: string }
export interface Fazenda extends MapaBruto { nome: string; frase: string; para: string; ganha: string[]; cuidado: string; zonas: Zona[] }

const TEXTOS: Record<IdFazenda, Omit<Fazenda, keyof MapaBruto>> = {
  padrao: { nome: 'Fazenda Padrão', frase: 'Espaço de sobra para tudo.', para: 'Quem está começando ou quer viver de plantação', ganha: ['A maior área aberta de todas: um campo de 63 por 31', 'Sem surpresas: tudo cabe em qualquer lugar'], cuidado: 'Não tem bônus nenhum. Pesca, minério e lenha você busca fora.', zonas: [
    { tipo: 'plantar', nome: 'Primeira horta', area: [44, 17, 24, 8], motivo: 'Fica entre a casa e o caminho da vila. Menos passos nas manhãs do começo.' },
    { tipo: 'plantar', nome: 'Campo grande', area: [5, 30, 60, 19], motivo: 'O maior espaço livre do jogo. Limpe aos poucos e cresça com aspersores de irídio.' },
    { tipo: 'animais', nome: 'Celeiros e galinheiros', area: [4, 9, 20, 18], motivo: 'Longe da horta, com espaço para capim. Os bichos ficam no canto deles.' },
    { tipo: 'maquinas', nome: 'Galpões', area: [47, 50, 20, 9], motivo: 'Perto da saída para a floresta. Bom para barris, que você visita de vez em quando.' }] },
  rios: { nome: 'Fazenda entre Rios', frase: 'Peixe na porta de casa.', para: 'Quem gosta de pescar e não quer uma plantação gigante', ganha: ['Peixes da vila e da floresta sem sair da fazenda', 'Você começa com um Defumador de Peixe'], cuidado: 'A terra é dividida em ilhas. Aspersores grandes sobram pelas bordas.', zonas: [
    { tipo: 'plantar', nome: 'Primeira horta', area: [58, 18, 20, 9], motivo: 'O chão firme mais perto da casa.' },
    { tipo: 'plantar', nome: 'Ilha do meio', area: [28, 37, 29, 12], motivo: 'A maior das ilhas. Cabe um bom bloco de aspersores de irídio.' },
    { tipo: 'animais', nome: 'Ilha do oeste', area: [1, 34, 18, 15], motivo: 'O rio faz a cerca por você.' },
    { tipo: 'agua', nome: 'Melhor margem para pescar', area: [58, 28, 18, 6], motivo: 'Água larga e perto da casa. Dá para cercar de covos.' }] },
  floresta: { nome: 'Fazenda na Floresta', frase: 'Madeira de lei todo dia.', para: 'Quem gosta de coletar e quer construir cedo', ganha: ['8 tocos de madeira de lei que voltam todo dia', 'Coletas da estação e frutas nos arbustos', 'O peixe-madeira aparece no lago'], cuidado: 'Boa parte do chão é grama fixa, onde não dá para plantar.', zonas: [
    { tipo: 'plantar', nome: 'Faixa central', area: [21, 18, 18, 40], motivo: 'O maior trecho de terra. É comprido, então faça a horta em colunas.' },
    { tipo: 'especial', nome: 'Clareiras do oeste', area: [3, 21, 16, 17], motivo: 'Os tocos de madeira de lei nascem aqui. Deixe livre.' },
    { tipo: 'especial', nome: 'Clareira de baixo', area: [3, 46, 16, 13], motivo: 'Mais tocos e coletas. Também deixe livre.' },
    { tipo: 'animais', nome: 'Pasto do leste', area: [54, 18, 16, 14], motivo: 'Perto da casa. Construções podem ficar sobre a grama.' }] },
  colina: { nome: 'Fazenda na Colina', frase: 'Uma pedreira só sua.', para: 'Quem quer minério sem depender das Minas', ganha: ['Pedreira com pedras, minérios e geodos novos', 'O minério melhora junto com a sua mineração'], cuidado: 'Barrancos e um riacho cortam o terreno. Tem muita escada no caminho.', zonas: [
    { tipo: 'especial', nome: 'Pedreira', area: [4, 36, 24, 9], motivo: 'As pedras voltam sozinhas. Não construa em cima.' },
    { tipo: 'plantar', nome: 'Primeira horta', area: [36, 9, 22, 10], motivo: 'No mesmo degrau da casa, sem escadas.' },
    { tipo: 'plantar', nome: 'Terraço do meio', area: [48, 25, 28, 10], motivo: 'A segunda melhor área, logo depois da escada.' },
    { tipo: 'animais', nome: 'Campo do sul', area: [28, 34, 16, 26], motivo: 'Espaço para celeiros e capim, longe da horta.' }] },
  remota: { nome: 'Fazenda Remota', frase: 'À noite, os monstros vêm.', para: 'Quem gosta de lutar e quer um desafio', ganha: ['Monstros à noite, mais fortes conforme o seu combate', 'Golens de irídio a partir do nível 9 de combate'], cuidado: 'Volte para casa antes de escurecer se estiver sem arma. Dá para ligar e desligar os monstros na cabana da Bruxa.', zonas: [
    { tipo: 'plantar', nome: 'Primeira horta', area: [42, 9, 14, 12], motivo: 'Perto da porta de casa, para não ser pego na volta.' },
    { tipo: 'plantar', nome: 'Campo do meio', area: [28, 34, 16, 20], motivo: 'A maior área contínua, entre os dois lagos.' },
    { tipo: 'animais', nome: 'Campo do leste', area: [48, 40, 20, 12], motivo: 'Feche as portas à noite, e os monstros não alcançam os bichos.' },
    { tipo: 'agua', nome: 'Lago grande', area: [40, 25, 17, 14], motivo: 'Dá peixes do lago da montanha, mas vem bastante lixo.' }] },
  'quatro-cantos': { nome: 'Fazenda dos Quatro Cantos', frase: 'Um pedaço de cada fazenda.', para: 'Quem joga em grupo ou gosta de separar tudo', ganha: ['Um toco de madeira de lei no canto da floresta', 'Um lago com peixes da floresta', 'Uma pedreira pequena'], cuidado: 'Os barrancos separam os cantos. Aprenda as passagens do meio.', zonas: [
    { tipo: 'plantar', nome: 'Canto da casa', area: [44, 9, 32, 20], motivo: 'Aberto e perto da porta. A melhor terra para a horta.' },
    { tipo: 'especial', nome: 'Canto da floresta', area: [3, 9, 32, 20], motivo: 'O toco e as coletas ficam aqui. O resto serve para árvores frutíferas.' },
    { tipo: 'animais', nome: 'Canto do lago', area: [3, 43, 30, 22], motivo: 'Espaço para capim, com o lago embaixo.' },
    { tipo: 'maquinas', nome: 'Canto da pedreira', area: [46, 43, 30, 20], motivo: 'Galpões e fornalhas ao lado do minério.' }] },
  praia: { nome: 'Fazenda da Praia', frase: 'Linda e difícil.', para: 'Quem já conhece o jogo e quer mudar tudo', ganha: ['Caixas com itens chegam pelo mar', 'Peixes do oceano e coletas de praia na fazenda'], cuidado: 'Aspersores não funcionam na areia. Só 202 quadrados de terra aceitam.', zonas: [
    { tipo: 'plantar', nome: 'Terra que aceita aspersor', area: [24, 50, 21, 10], motivo: 'O único lugar com terra de verdade. Guarde para as plantas que você não quer regar.' },
    { tipo: 'plantar', nome: 'Areia perto da casa', area: [40, 18, 34, 14], motivo: 'Dá para plantar, mas a rega é na mão. Árvores e arroz ajudam.' },
    { tipo: 'animais', nome: 'Areia do sul', area: [54, 58, 34, 20], motivo: 'Espaço de sobra para celeiros. Os bichos não ligam para a areia.' },
    { tipo: 'especial', nome: 'Beira do mar', area: [78, 36, 14, 10], motivo: 'As caixas chegam pela praia. Não feche a passagem com construções.' }] },
  prados: { nome: 'Fazenda dos Prados', frase: 'Animais desde o primeiro dia.', para: 'Quem quer viver de leite, ovos e queijo', ganha: ['Um galinheiro pronto e 2 galinhas', 'Grama azul, que os animais adoram', '15 fenos para começar'], cuidado: 'Você não ganha sementes de chirívia, então o dinheiro do começo vem dos ovos.', zonas: [
    { tipo: 'animais', nome: 'Campos de grama azul', area: [11, 33, 44, 33], motivo: 'A grama azul dá mais carinho que a comum. Cerque um pedaço para ela não acabar.' },
    { tipo: 'plantar', nome: 'Primeira horta', area: [70, 22, 22, 13], motivo: 'O maior trecho de terra limpa, logo abaixo da casa.' },
    { tipo: 'animais', nome: 'Galinheiro pronto', area: [52, 5, 10, 9], motivo: 'Já vem com a fazenda. Ponha o silo aqui perto.' },
    { tipo: 'agua', nome: 'Lago do meio', area: [30, 41, 16, 11], motivo: 'Peixes da floresta, com bastante lixo no meio.' }] },
};
const dados = bruto as unknown as { mapas: MapaBruto[]; obras: Obra[] };
export const FAZENDAS: Fazenda[] = dados.mapas.map((m) => ({ ...m, ...TEXTOS[m.id] }));
/** Na Fazenda da Praia, só neste pedaço o aspersor funciona. */
export const TERRA_DA_PRAIA: [number, number, number, number] = [24, 50, 21, 10];

export interface Peca { id: string; nome: string; largura: number; altura: number; imagem: string; preco: number; dias: number; materiais: { nome: string; quantidade: number }[]; grupo: 'horta' | 'obra'; dica: string }
const feito = (ingles: string, dica: string): Peca => { const f = fabricacao.find((x) => x.ingles === ingles)!; return { id: f.id, nome: f.nome, largura: 1, altura: 1, imagem: f.imagem, preco: 0, dias: 0, materiais: f.ingredientes.map((i) => ({ nome: ficha(i.item).nome, quantidade: i.quantidade })), grupo: 'horta', dica }; };
const DICA_OBRA: Record<string, string> = { coop: 'Galinhas, patos e coelhos', barn: 'Vacas, cabras, ovelhas e porcos', silo: 'Guarda 240 fenos', shed: 'Cabe muito barril dentro', stable: 'Vem com um cavalo', well: 'Enche o regador', mill: 'Faz farinha, açúcar e arroz', 'fish-pond': 'Cria peixes e dá ovas', 'slime-hutch': 'Cria gosmas', 'junimo-hut': 'Junimos colhem numa área de 17 por 17' };
export const PECAS: Peca[] = [
  feito('Sprinkler', 'Rega 4 quadrados'), feito('Quality Sprinkler', 'Rega 8 quadrados em volta'), feito('Iridium Sprinkler', 'Rega 24 quadrados em volta'), feito('Scarecrow', 'Espanta corvos num raio de 8'), feito('Deluxe Scarecrow', 'Espanta corvos num raio de 16'), feito('Bee House', 'Procura flores a até 5 passos'),
  ...dados.obras.map((o): Peca => ({ ...o, grupo: 'obra', dica: DICA_OBRA[o.id]! })),
];
export const pecaDe = (id: string) => PECAS.find((p) => p.id === id);

/** Um objeto no plano, pelo canto de cima à esquerda. */
export interface Posto { p: string; x: number; y: number }
export type Plano = Posto[];
type Medida = { largura: number; altura: number };
const chave = (x: number, y: number) => y * 1000 + x;
export const ladrilhos = (o: Posto) => { const p = pecaDe(o.p)!; return Array.from({ length: p.largura * p.altura }, (_, i) => [o.x + (i % p.largura), o.y + Math.floor(i / p.largura)] as const); };
export function ocupados(plano: Plano) { const m = new Map<number, Posto>(); for (const o of plano) for (const [x, y] of ladrilhos(o)) m.set(chave(x, y), o); return m; }
export const naCasa = (plano: Plano, x: number, y: number) => ocupados(plano).get(chave(x, y));

export function cabe(plano: Plano, novos: Plano, mapa: Medida): 'ok' | 'fora' | 'ocupado' {
  const cheio = ocupados(plano), usado = new Set<number>();
  for (const o of novos) for (const [x, y] of ladrilhos(o)) {
    if (x < 0 || y < 0 || x >= mapa.largura || y >= mapa.altura) return 'fora';
    const k = chave(x, y); if (cheio.has(k) || usado.has(k)) return 'ocupado'; usado.add(k);
  }
  return 'ok';
}

const ASPERSOR: Record<string, number> = { aspersor: 0, 'aspersor-de-qualidade': 1, 'aspersor-de-iridio': 2 };
const ESPANTALHO: Record<string, number> = { espantalho: 9, 'espantalho-de-luxo': 17 };
export const ehAspersor = (o: Posto) => o.p in ASPERSOR;
/** Quadrados que o aspersor molha, sem contar o dele. O simples só alcança os quatro lados. */
export function rega(o: Posto): [number, number][] {
  const r = ASPERSOR[o.p];
  if (r === undefined) return [];
  if (r === 0) return [[o.x, o.y - 1], [o.x + 1, o.y], [o.x, o.y + 1], [o.x - 1, o.y]];
  const l: [number, number][] = [];
  for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x || y) l.push([o.x + x, o.y + y]);
  return l;
}
/** O jogo mede em linha reta, e o raio não inclui a distância cheia. */
export const protege = (o: Posto, x: number, y: number) => { const r = ESPANTALHO[o.p]; return r !== undefined && Math.hypot(o.x - x, o.y - y) < r; };
export const raioDe = (o: Posto) => ESPANTALHO[o.p] ?? null;
/** Área onde os Junimos colhem: 17 por 17, com a cabana no meio. */
export const areaJunimo = (o: Posto): [number, number, number, number] | null => (o.p === 'junimo-hut' ? [o.x - 7, o.y - 7, 17, 17] : null);

/** Aspersores que não vão funcionar: na Fazenda da Praia, os que estão fora da terra. */
export const semEfeito = (plano: Plano, fazenda: IdFazenda) => { const [x, y, w, h] = TERRA_DA_PRAIA; return fazenda !== 'praia' ? [] : plano.filter((o) => ehAspersor(o) && !(o.x >= x && o.x < x + w && o.y >= y && o.y < y + h)); };

export function contas(plano: Plano, mapa: Medida & { id: IdFazenda }) {
  const cheio = ocupados(plano), molhados = new Set<number>(), espantalhos = plano.filter((o) => o.p in ESPANTALHO), parados = new Set(semEfeito(plano, mapa.id));
  for (const o of plano) if (!parados.has(o)) for (const [x, y] of rega(o)) if (x >= 0 && y >= 0 && x < mapa.largura && y < mapa.altura && !cheio.has(chave(x, y))) molhados.add(chave(x, y));
  const canteiros = [...molhados].map((k) => [k % 1000, Math.floor(k / 1000)] as [number, number]), protegidos = canteiros.filter(([x, y]) => espantalhos.some((e) => protege(e, x, y)));
  const materiais = new Map<string, number>(), quantos = new Map<string, number>();
  let ouros = 0, dias = 0;
  for (const o of plano) { const p = pecaDe(o.p)!; ouros += p.preco; dias += p.dias; quantos.set(p.id, (quantos.get(p.id) ?? 0) + 1); for (const m of p.materiais) materiais.set(m.nome, (materiais.get(m.nome) ?? 0) + m.quantidade); }
  return { canteiros, protegidos: protegidos.length, ouros, dias, materiais: [...materiais].map(([nome, quantidade]) => ({ nome, quantidade })).toSorted((a, b) => b.quantidade - a.quantidade), quantos };
}

export interface Modelo { id: string; nome: string; resumo: string; pecas: Plano }
const grade = (p: string, colunas: number, linhas: number, passo: number, x0: number, y0: number): Plano => Array.from({ length: colunas * linhas }, (_, i) => ({ p, x: x0 + (i % colunas) * passo, y: y0 + Math.floor(i / colunas) * passo }));
/** Aspersores simples encaixados: as cruzes se completam sem deixar buraco no meio. */
const cruzes = (largura: number, altura: number): Plano => { const l: Plano = []; for (let y = 0; y < altura; y++) for (let x = 0; x < largura; x++) if ((x + 2 * y) % 5 === 2) l.push({ p: 'aspersor', x: x + 1, y: y + 1 }); return l; };
export const MODELOS: Modelo[] = [
  { id: 'comeco', nome: 'Horta do primeiro verão', resumo: 'Aspersores simples encaixados, com 1 espantalho', pecas: [...cruzes(8, 5), { p: 'espantalho', x: 5, y: 7 }] },
  { id: 'qualidade', nome: 'Bloco de qualidade', resumo: '9 aspersores, com o espantalho no meio', pecas: [...grade('aspersor-de-qualidade', 3, 3, 3, 1, 1), { p: 'espantalho', x: 5, y: 5 }] },
  { id: 'iridio', nome: 'Campo de irídio', resumo: '6 aspersores e 2 espantalhos no meio', pecas: [...grade('aspersor-de-iridio', 3, 2, 5, 2, 2), { p: 'espantalho', x: 5, y: 5 }, { p: 'espantalho', x: 9, y: 5 }] },
  { id: 'junimos', nome: 'Cabana dos Junimos', resumo: '8 aspersores de irídio em volta. Eles colhem para você', pecas: [{ p: 'junimo-hut', x: 6, y: 7 }, ...grade('aspersor-de-iridio', 3, 3, 5, 2, 2).filter((_, i) => i !== 4), { p: 'espantalho-de-luxo', x: 7, y: 5 }] },
  { id: 'bichos', nome: 'Quintal dos animais', resumo: 'Celeiro, galinheiro, 2 silos e poço', pecas: [{ p: 'barn', x: 0, y: 0 }, { p: 'coop', x: 8, y: 1 }, { p: 'silo', x: 15, y: 0 }, { p: 'silo', x: 15, y: 4 }, { p: 'well', x: 11, y: 6 }] },
  { id: 'galpoes', nome: 'Rua dos galpões', resumo: '3 galpões em fila, com espaço para passar', pecas: [{ p: 'shed', x: 0, y: 0 }, { p: 'shed', x: 8, y: 0 }, { p: 'shed', x: 16, y: 0 }] },
];
export const medidaDe = (m: Plano): [number, number] => [Math.max(...m.map((o) => o.x + pecaDe(o.p)!.largura)), Math.max(...m.map((o) => o.y + pecaDe(o.p)!.altura))];
export const levar = (m: Plano, x: number, y: number): Plano => m.map((o) => ({ ...o, x: o.x + x, y: o.y + y }));

/** Lê o plano guardado e joga fora o que não faz sentido. */
export function lerPlano(texto: string | null, mapa: Medida): Plano {
  try {
    const x: unknown = JSON.parse(texto ?? '[]'), plano: Plano = [];
    if (!Array.isArray(x)) return [];
    for (const o of x as Partial<Posto>[]) { if (!o || typeof o.p !== 'string' || !pecaDe(o.p) || !Number.isInteger(o.x) || !Number.isInteger(o.y)) continue; const novo = { p: o.p, x: o.x!, y: o.y! }; if (cabe(plano, [novo], mapa) === 'ok') plano.push(novo); }
    return plano;
  } catch { return []; }
}
