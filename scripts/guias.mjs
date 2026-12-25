// Gera os dados dos guias de equipamentos, casa, fazendas e do leitor de save.
import { execFileSync } from 'node:child_process';
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { amuletos, aneis, armas, botas, ferramentas, outras, varas } from './nomes-equipamentos.mjs';

const MATERIAL = { 'Copper Bar': 'Barra de Cobre', 'Iron Bar': 'Barra de Ferro', 'Gold Bar': 'Barra de Ouro', 'Iridium Bar': 'Barra de Irídio' };
const TIPO = { sword: 'espada', dagger: 'adaga', club: 'clava', slingshot: 'estilingue' };
/** O pacote ainda dá o tamanho de antes da 1.6 para alguns: aqui valem os do jogo, em ladrilhos. */
const OBRAS = { Coop: ['Galinheiro', 6, 3], Barn: ['Celeiro', 7, 4], Silo: ['Silo', 3, 3], Shed: ['Galpão', 7, 3], Stable: ['Estábulo', 4, 2], Well: ['Poço', 3, 3], Mill: ['Moinho', 4, 2], 'Fish Pond': ['Lago de Peixes', 5, 5], 'Slime Hutch': ['Casa de Gosmas', 7, 4], 'Junimo Hut': ['Cabana dos Junimos', 3, 2] };
const FAZENDAS = { 0: 'padrao', 1: 'rios', 2: 'floresta', 3: 'colina', 4: 'remota', 5: 'quatro-cantos', 6: 'praia', MeadowlandsFarm: 'prados' };

export function gerarGuias({ raiz, pacote, destino, ler, sprite, slug, presente, conjuntos, minerais }) {
  const pt = (mapa, n) => { if (!mapa[n]) throw new Error(`equipamento sem nome em português: ${n}`); return mapa[n]; };
  const peca = (x, pasta) => ({ id: slug(x.name), ingles: x.name, imagem: sprite(x.image, `equipamentos/${pasta}/${slug(x.name)}.png`) });
  // "Sneakers" etc.: a bota de vaqueiro e o anel de música existem nos arquivos, mas não dá para conseguir.
  const equipamentos = {
    armas: ler('weapons').map((w) => { const [nome, onde] = pt(armas, w.name); return { ...peca(w, 'armas'), nome, onde, tipo: TIPO[w.type], nivel: w.level ?? null, dano: w.damageMin == null ? null : [w.damageMin, w.damageMax], velocidade: w.speed ?? 0, critico: w.critChance ?? 0, defesa: w.defense ?? 0 }; }),
    botas: ler('footwear').filter((b) => b.obtain !== 'Unobtainable').map((b) => { const [nome, onde] = pt(botas, b.name); return { ...peca(b, 'botas'), nome, onde, defesa: b.defense, imunidade: b.immunity }; }),
    aneis: ler('rings').filter((a) => !['Jukebox Ring', 'Wedding Ring'].includes(a.name)).map((a) => { const [nome, onde, grupo, faz] = pt(aneis, a.name); return { ...peca(a, 'aneis'), nome, onde, grupo, faz, preco: a.purchasePrice, pagina: a.ingredients.length ? presente(a.name).pagina : null }; }),
    amuletos: ler('trinkets').map((t) => { const [nome, faz] = pt(amuletos, t.name); return { ...peca(t, 'amuletos'), nome, faz, reforja: t.forgeable }; }),
    ferramentas: ler('tools').filter((t) => t.type === 'upgradeable').map((t) => {
      const f = pt(ferramentas, t.id), metal = { basic: 'Inicial', copper: 'Cobre', steel: 'Aço', gold: 'Ouro', iridium: 'Irídio' };
      if (f.niveis.length !== t.levels.length) throw new Error(`níveis de ${t.id}`);
      return { id: t.id, nome: f.nome, ingles: t.name, para: f.para, niveis: t.levels.map((n, i) => ({ metal: metal[n.level], faz: f.niveis[i], preco: n.upgradeCost, material: n.materialName ? { nome: MATERIAL[n.materialName], quantidade: n.materialQuantity } : null, imagem: n.image ? sprite(n.image, `equipamentos/ferramentas/${t.id}-${n.level}.png`) : null })) };
    }),
    varas: ler('tools').find((t) => t.id === 'fishing-rod').levels.map((v) => { const [nome, faz] = pt(varas, v.name); return { ...peca(v, 'ferramentas'), nome, faz, preco: v.name === 'Bamboo Pole' ? null : v.cost, pesca: v.fishingLevelRequired, onde: v.name === 'Advanced Iridium Rod' ? 'Maestria de Pesca' : v.name === 'Bamboo Pole' ? 'Presente do Willy no começo' : 'Loja de peixes do Willy' }; }),
    outras: ler('tools').filter((t) => t.id in outras).map((t) => { const [nome, faz, onde] = outras[t.id]; return { ...peca(t, 'ferramentas'), nome, faz, onde, preco: t.cost }; }),
  };

  const foto = (origem, alvo, ...opcoes) => {
    const saida = join(destino, `${alvo}.webp`);
    mkdirSync(dirname(saida), { recursive: true });
    try { execFileSync('cwebp', ['-quiet', ...(opcoes.length ? opcoes : ['-lossless', '-z', '6']), join(pacote, origem), '-o', saida]); return `/sprites/${alvo}.webp`; } catch { rmSync(saida, { force: true }); return sprite(origem, `${alvo}.png`); }
  };
  const casa = ler('farmhouse');
  const casamento = {
    casa: casa.upgrades.map((u) => ({ id: u.id, preco: u.cost, materiais: u.materials.map((m) => ({ ...presente(m.item), quantidade: m.quantity })), imagem: foto(u.image, `casa/${slug(u.id)}`, ...(u.id === 'cellar' ? ['-q', '80'] : [])) })),
    reformas: casa.renovations.map((x) => ({ id: x.id, ingles: x.name, preco: x.cost, imagem: foto(x.image, `casa/reforma-${slug(x.id)}`) })),
    quartos: Object.fromEntries(ler('villagers').filter((v) => v.marriageable).map((v) => [slug(v.name), foto(`images/buildings/house/spouse-room/${v.name}${v.name === 'Krobus' ? ' Roommate' : ' Spouse'} Room.png`, `casa/quarto-${slug(v.name)}`)])),
    itens: Object.fromEntries(['Bouquet', "Mermaid's Pendant", 'Void Ghost Pendant', 'Wilted Bouquet'].map((n) => { const i = presente(n); return [slug(n), i]; })),
  };

  const obra = ler('buildings');
  const fazendas = {
    mapas: ler('maps').map((m) => {
      const padrao = { 5: [80, 80], 6: [110, 110], MeadowlandsFarm: [100, 75] }[m.id] ?? [80, 65];
      return { id: FAZENDAS[m.id], ingles: `${m.name} Farm`, terra: m.tillableTiles, largura: padrao[0], altura: padrao[1], imagem: foto(m.image, `fazendas/${FAZENDAS[m.id]}`), icone: sprite(m.icon, `fazendas/${FAZENDAS[m.id]}-icone.png`) };
    }),
    obras: Object.entries(OBRAS).map(([n, [nome, largura, altura]]) => { const b = obra.find((x) => x.name === n); return { id: slug(n), nome, ingles: n, largura, altura, preco: b.buildCost, dias: b.buildDays, materiais: b.materials.map((x) => ({ nome: presente(x.item).nome, quantidade: x.quantity })), imagem: sprite(b.image, `obras/${slug(n)}.png`) }; }),
  };

  // Ids que o jogo grava no save, para o leitor achar o item daqui.
  // Os que o pacote cita sem id.
  const nomeId = new Map(Object.entries({ 'Large Egg (Brown)': '182', Hay: '178', 'Prize Ticket': 'PrizeTicket', 'Mystery Box': 'MysteryBox', 'Jack-O-Lantern': '746' }));
  for (const a of ['crops', 'forageables', 'fish', 'cooking', 'artisan-goods', 'animals', 'trees', 'minerals', 'artifacts', 'monster-loot']) (function anda(x) {
    if (!x || typeof x !== 'object') return;
    const id = x.itemId ?? x.id, n = x.itemName ?? x.item ?? x.name;
    if (id != null && typeof n === 'string' && !nomeId.has(n)) nomeId.set(n, String(id));
    Object.values(x).forEach(anda);
  })(ler(a));
  const ids = {
    peixes: Object.fromEntries(ler('fish').map((f) => [String(f.id), f.name])), pratos: Object.fromEntries(ler('cooking').map((c) => [String(c.id), c.name])),
    museu: Object.fromEntries([...ler('artifacts'), ...ler('minerals').filter((m) => m.kind === 'mineral')].map((a) => [String(a.id), minerais.find((m) => m.ingles === a.name)?.id ?? slug(a.name)])),
    poderes: Object.fromEntries(ler('special-items').map((p) => [p.id, slug(p.name)])),
    conjuntos: Object.fromEntries(ler('bundles').filter((b) => b.type !== 'joja mart').map((b) => [slug(b.id), conjuntos.find((c) => c.id === slug(b.id)).itens.map((_, i) => { const l = b.id === 'Crafts Room/17' ? [b.items[0], ...b.items] : b.items; return nomeId.get(l[i].name) ?? null; })])),
  };
  for (const [k, v] of Object.entries({ equipamentos, casamento, fazendas, ids })) writeFileSync(join(raiz, 'src/data/mundo', `${k}.json`), JSON.stringify(v));
  return { armas: equipamentos.armas.length, botas: equipamentos.botas.length, aneis: equipamentos.aneis.length, semId: Object.entries(ids.conjuntos).filter(([, l]) => l.includes(null)).map(([k]) => k) };
}
