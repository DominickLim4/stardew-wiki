import { salas } from '../data/dados';
import { SALA_EXTRA, type EstadoCentro } from '../data/centro';
import conquistas from '../data/mundo/conquistas.json';
import habilidades from '../data/mundo/habilidades.json';
import ids from '../data/mundo/ids.json';
import ilha from '../data/mundo/ilha.json';
import livros from '../data/mundo/livros.json';
import monstros from '../data/mundo/monstros.json';
import notas from '../data/mundo/notas.json';
import { fabricacao, moradores, peixes, receitas } from '../data/dados';
import { categoria } from '../data/perfeicao';
import type { IdEstacao } from '../data/tipos';
import { dicionario, filho, lerXml, numero, SaveInvalido, textos, todos, type No } from './xml';

/** Bichos que contam em cada meta da Guilda, pelo nome que o jogo grava. */
const ALVOS: Record<string, string[]> = {
  Slimes: ['Green Slime', 'Frost Jelly', 'Sludge', 'Tiger Slime'], Shadows: ['Shadow Guy', 'Shadow Shaman', 'Shadow Brute', 'Shadow Sniper'], Bats: ['Bat', 'Frost Bat', 'Lava Bat', 'Iridium Bat'], Skeletons: ['Skeleton', 'Skeleton Mage'],
  Insects: ['Bug', 'Grub', 'Fly'], Duggy: ['Duggy', 'Magma Duggy'], DustSpirits: ['Dust Spirit'], Crabs: ['Rock Crab', 'Lava Crab', 'Iridium Crab'], Mummies: ['Mummy'], Dinos: ['Pepper Rex'], Serpents: ['Serpent', 'Royal Serpent'], FlameSpirits: ['Magma Sprite', 'Magma Sparker'],
};
const NIVEL: Record<string, string> = { Farming: 'farmingLevel', Mining: 'miningLevel', Foraging: 'foragingLevel', Fishing: 'fishingLevel', Combat: 'combatLevel' };
const ESTACAO: Record<string, IdEstacao> = { spring: 'primavera', summer: 'verao', fall: 'outono', winter: 'inverno' };
/** Poderes que o jogo guarda como evento visto, e não como carta. */
const POR_EVENTO: Record<string, string> = { BearPaw: '2120303', SpringOnionMastery: '3910979' };
/** Livros de experiência e maestrias têm nome próprio nas estatísticas. */
const POR_NUMERO: Record<string, string> = {
  StardewValleyAlmanac: 'SkillBook_0', BaitAndBobber: 'SkillBook_1', WoodcuttersWeekly: 'SkillBook_2', MiningMonthly: 'SkillBook_3', CombatQuarterly: 'SkillBook_4',
  Mastery_Farming: 'mastery_0', Mastery_Fishing: 'mastery_1', Mastery_Foraging: 'mastery_2', Mastery_Mining: 'mastery_3', Mastery_Combat: 'mastery_4',
};
const DO_DONO = new Set(['DwarvishTranslationGuide', 'RustyKey', 'SkullKey']);

const LIVROS = new Set(livros.poderes.map((p) => p.id));

export type Marcas = Record<string, string[]>;
export interface Pessoa { nome: string; marcas: Marcas }
export interface Leitura { fazenda: string; estacao: IdEstacao | null; dia: number; ano: number; pessoas: Pessoa[]; centro: EstadoCentro | null; nozesNoJogo: number | null }

/** O jogo passou a escrever "(O)24" onde antes era "24". */
const semTipo = (id: string) => id.replace(/^\([A-Z]+\)/, '');
const verdade = (no: No | undefined) => no?.texto === 'true';

function lerPessoa(p: No, dono: No, geral: Marcas): Pessoa {
  const cartas = new Set(textos(filho(p, 'mailReceived'))), cartasDono = new Set(textos(filho(dono, 'mailReceived'))), eventos = new Set(textos(filho(p, 'eventsSeen')));
  const estatisticas = filho(p, 'stats'), valores = new Map(dicionario(filho(estatisticas, 'Values')).map(([k, v]) => [k, numero(v)]));
  const mortes = new Map(dicionario(filho(estatisticas, 'specificMonstersKilled')).map(([k, v]) => [k, numero(v)]));
  const feitos = (nome: string) => new Set(dicionario(filho(p, nome)).filter(([, v]) => (v.filhos.length ? numero(v.filhos[0]) : numero(v)) > 0).map(([k]) => semTipo(k)));
  const enviados = feitos('basicShipped'), pescados = feitos('fishCaught'), cozidos = feitos('recipesCooked'), fabricados = feitos('craftingRecipes');
  const nomesPeixes = new Set([...pescados].map((i) => (ids.peixes as Record<string, string>)[i])), nomesPratos = new Set([...cozidos].map((i) => (ids.pratos as Record<string, string>)[i]));
  const pontos = new Map(dicionario(filho(p, 'friendshipData')).map(([k, v]) => [k, numero(filho(v, 'Points'))]));
  // Antes da 1.6 as chaves eram um campo próprio (hasRustyKey) e não uma carta.
  const tem = (id: string) => { const campo = `has${id === 'KeyToTheTown' ? 'TownKey' : id}`, dela = (q: No, c: Set<string>) => c.has(`H${campo.slice(1)}`) || verdade(filho(q, campo));
    if (id === 'ForestMagic') return cartas.has('canReadJunimoText');
    if (POR_EVENTO[id]) return eventos.has(POR_EVENTO[id]!);
    return dela(p, cartas) || (DO_DONO.has(id) && dela(dono, cartasDono)) || (valores.get(POR_NUMERO[id] ?? `Book_${id}`) ?? 0) > 0; };
  const notasVistas = new Set(textos(filho(p, 'secretNotesSeen'))), ganhas = new Set(textos(filho(p, 'achievements')));
  return {
    nome: filho(p, 'name')?.texto || 'Sem nome',
    marcas: {
      ...geral,
      envio: [...categoria('envio')!.validos].filter((i) => enviados.has(i)),
      peixes: peixes.filter((x) => !x.familiaLendaria && nomesPeixes.has(x.ingles)).map((x) => x.id),
      cozinha: receitas.filter((r) => nomesPratos.has(r.ingles)).map((r) => r.id),
      fabricacao: fabricacao.filter((f) => f.ingles !== 'Wedding Ring' && fabricados.has(f.ingles)).map((f) => f.id),
      amizade: moradores.filter((m) => (pontos.get(m.ingles) ?? 0) >= (m.casavel ? 8 : 10) * 250).map((m) => m.id),
      niveis: habilidades.flatMap((h) => Array.from({ length: Math.min(10, numero(filho(p, NIVEL[h.ingles]!))) }, (_, i) => `${h.id}-${i + 1}`)),
      metas: monstros.metas.filter((m) => ALVOS[m.id]!.reduce((n, b) => n + (mortes.get(b) ?? 0), 0) >= m.alvo).map((m) => m.id),
      'frutas-estrela': conquistas.frutas.filter((f) => cartas.has(f.id)).map((f) => f.id),
      conquistas: conquistas.conquistas.filter((c) => ganhas.has(c.id)).map((c) => c.id),
      notas: notas.notas.map((n) => String(n.id)).filter((n) => notasVistas.has(n)),
      livros: [...(geral['livros'] ?? []), ...Object.entries(ids.poderes).filter(([k, id]) => LIVROS.has(id) && tem(k)).map(([, id]) => id)],
    },
  };
}

/** O que já foi entregue no Centro Comunitário, em conjuntos padrão ou sorteados. */
function lerCentro(raiz: No): EstadoCentro | null {
  const dados = todos(raiz, 'bundleData').map(dicionario).find((d) => d.length), entregas = todos(raiz, 'bundles').map(dicionario).find((d) => d.length);
  if (!dados || !entregas) return null;
  const feitas = new Map(entregas.map(([k, v]) => [k, v.filhos.map((f) => f.texto === 'true')])), dosItens = ids.conjuntos as Record<string, (string | null)[]>;
  const centro: EstadoCentro = { modo: 'padrao', entregues: {}, escolhidos: {} }, todosConjuntos = salas.flatMap((s) => s.conjuntos);
  const lidos = dados.flatMap(([chave, v]) => {
    const numeroDoConjunto = chave.split('/')[1]!, partes = v.texto.split('/'), nome = `${partes[0]} Bundle`, pedaco = (partes[2] ?? '').trim().split(/\s+/);
    const pedidos = pedaco.filter((_, i) => i % 3 === 0).map(semTipo), caixas = feitas.get(numeroDoConjunto) ?? [];
    const iguais = todosConjuntos.filter((c) => c.ingles === nome || (c.ouros !== null && pedidos[0] === '-1' && String(c.ouros) === pedaco[1]));
    const padrao = iguais.find((c) => !c.sorteado && (c.ouros !== null || (pedidos.length === dosItens[c.id]!.length && pedidos.every((p) => dosItens[c.id]!.includes(p)))));
    const c = padrao ?? iguais.find((x) => x.sorteado) ?? iguais[0];
    return c ? [{ c, pedidos, caixas }] : [];
  });
  if (!lidos.length) return null;
  if (lidos.some(({ c }) => c.sorteado)) centro.modo = 'sorteado';
  for (const { c: lido, pedidos, caixas } of lidos) {
    // Num jogo sorteado, o conjunto que saiu igual ao padrão é mostrado pela versão sorteada.
    const c = centro.modo === 'sorteado' && !lido.sorteado ? todosConjuntos.find((o) => o.sorteado && o.ingles === lido.ingles) ?? lido : lido;
    if (centro.modo === 'sorteado' && c.sala !== SALA_EXTRA) (centro.escolhidos[c.sala] ??= []).push(c.id);
    if (c.ouros !== null) { if (caixas.some(Boolean)) centro.entregues[c.id] = [0]; continue; }
    const usadas = new Set<number>();
    pedidos.forEach((p, i) => { if (!caixas[i]) return; const posicao = dosItens[c.id]!.findIndex((x, k) => x === p && !usadas.has(k)); if (posicao >= 0) usadas.add(posicao); });
    if (usadas.size) centro.entregues[c.id] = [...usadas].slice(0, c.precisa);
  }
  return centro;
}

export function lerSave(xml: string): Leitura {
  if (!xml.includes('<SaveGame')) throw new SaveInvalido(xml.includes('<Farmer') ? 'resumo' : 'outro');
  const raiz = filho(lerXml(xml), 'SaveGame'), dono = filho(raiz, 'player');
  if (!raiz || !dono) throw new SaveInvalido('outro');
  const obras = new Set(todos(raiz, 'buildingType').map((b) => b.texto));
  const limitadas = new Map(todos(raiz, 'limitedNutDrops').flatMap(dicionario).map(([k, v]) => [k, numero(v)]));
  const achadas = new Set([...todos(raiz, 'collectedNutTracker'), ...todos(raiz, 'foundBuriedNuts')].flatMap((n) => [...textos(n), ...dicionario(n).map(([k]) => k)]));
  const doadas = new Set(todos(raiz, 'museumPieces').flatMap(dicionario).map(([, v]) => semTipo(v.texto)));
  // Os livros perdidos aparecem sempre na mesma ordem, então o total diz quais são.
  const achados = dicionario(filho(dono, 'archaeologyFound')).find(([k]) => semTipo(k) === '102')?.[1], perdidos = Math.min(livros.perdidos.length, Math.max(numero(filho(raiz, 'lostBooksFound')), numero(achados?.filhos[0])));
  const geral: Marcas = {
    livros: Array.from({ length: perdidos }, (_, i) => `perdido-${i + 1}`),
    nozes: ilha.nozes.filter((n) => (limitadas.has(n.id) ? limitadas.get(n.id)! >= n.quantidade : achadas.has(n.id))).map((n) => n.id),
    museu: Object.entries(ids.museu).filter(([i]) => doadas.has(i)).map(([, id]) => id),
    obeliscos: ['Earth', 'Water', 'Desert', 'Island'].filter((o) => obras.has(`${o} Obelisk`)).map((o) => `${o.toLowerCase()}-obelisk`),
    relogio: obras.has('Gold Clock') ? ['gold-clock'] : [],
  };
  const outros = [...(filho(raiz, 'farmhands')?.filhos ?? []), ...todos(raiz, 'farmhand')].filter((f) => filho(f, 'name')?.texto);
  const total = filho(raiz, 'goldenWalnutsFound');
  return {
    fazenda: filho(dono, 'farmName')?.texto || 'sem nome', estacao: ESTACAO[filho(raiz, 'currentSeason')?.texto ?? ''] ?? null, dia: numero(filho(raiz, 'dayOfMonth')), ano: numero(filho(raiz, 'year')),
    pessoas: [dono, ...outros].map((p) => lerPessoa(p, dono, geral)), centro: lerCentro(raiz), nozesNoJogo: total ? numero(total) : null,
  };
}
