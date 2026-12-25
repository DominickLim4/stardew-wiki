// Gera src/data/gerado.json e public/sprites a partir do pacote stardew-valley-data (só desenvolvimento).
// Rodar: npm run dados
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gerarMundo } from './mundo.mjs';
import { gerarGuias } from './guias.mjs';
import { gerarPerfeicao } from './perfeicao.mjs';
import { itensMundo } from './nomes-mundo.mjs';
import { animais as nomesAnimais, conjuntos as nomesConjuntos, construcoes, festivais, fontesFabricacao, itens, lugares, ocupacoes, onde } from './nomes.mjs';

const raiz = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const pacote = join(raiz, 'node_modules/stardew-valley-data');
const destino = join(raiz, 'public/sprites');
const ler = (nome) => JSON.parse(readFileSync(join(pacote, 'data', `${nome}.json`), 'utf8'));
Object.assign(itens, itensMundo);
const faltando = new Set();
const traduzir = (mapa, texto) => mapa[texto] ?? (faltando.add(texto), texto);
const slug = (t) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const estacao = { spring: 'primavera', summer: 'verao', fall: 'outono', winter: 'inverno' };
const estacoes = (lista) => lista.map((e) => estacao[e]).filter(Boolean);

rmSync(destino, { recursive: true, force: true });
function sprite(origem, alvo) {
  const de = join(pacote, origem);
  if (!existsSync(de)) throw new Error(`sprite ausente: ${origem}`);
  mkdirSync(dirname(join(destino, alvo)), { recursive: true });
  cpSync(de, join(destino, alvo));
  return `/sprites/${alvo}`;
}

// Correções ao pacote: sementes da 1.6 que não são vendidas no armazém nem no JojaMart.
const semLoja = new Set(['Carrot', 'Summer Squash', 'Broccoli', 'Powdermelon']);
const segundoAno = new Set(['Garlic', 'Red Cabbage', 'Artichoke']);
const comoConseguir = {
  Carrot: 'Escavando pontos de artefato na primavera', 'Summer Squash': 'Escavando pontos de artefato no verão',
  Broccoli: 'Escavando pontos de artefato no outono', Powdermelon: 'Escavando pontos de artefato no inverno',
  'Taro Root': 'Mercador da Ilha Gengibre', Pineapple: 'Mercador da Ilha Gengibre', 'Ancient Fruit': 'Semente antiga: artefato, carroça ou máquina de sementes',
  'Qi Fruit': 'Durante a missão da Safra do Qi',
};

const plantacoes = ler('crops').filter((c) => c.name !== 'Fiber').map((c) => {
  const nome = traduzir(itens, c.name), id = slug(nome);
  const precos = semLoja.has(c.name) ? [] : c.seedBuyPrices.map((p) => ({ lugar: traduzir(lugares, p.place), preco: p.price }));
  return {
    id, nome, ingles: c.name, estacoes: estacoes(c.seasons), dias: c.growDays, rebrota: c.regrowDays,
    venda: c.cropSellPrice, sementes: precos, origem: comoConseguir[c.name] ?? null, ano2: segundoAno.has(c.name),
    trelica: c.trellis, gigante: c.giant, energia: c.energyHealth?.energy ?? null,
    colheita: c.harvestQuantity, imagem: sprite(c.image, `plantacoes/${id}.png`), semente: sprite(c.seedImage, `plantacoes/${id}-semente.png`),
    pronta: c.stages.findIndex((s) => s.name === 'harvest'), fases: c.stages.map((s, i) => sprite(s.image, `plantacoes/${id}-${i + 1}.png`)),
  };
});

const hora = (t) => t.replace(/(\d+):00 (AM|PM)/g, (_, h, p) => `${(Number(h) % 12) + (p === 'PM' ? 12 : 0)}h`).replaceAll(' – ', ' às ').replaceAll(', ', ' e ');
const categoriaPeixe = { regular: 'comum', 'crab-pot': 'covo', legendary: 'lendario', 'legendary-2': 'lendario', 'night-market': 'mercado-noturno', other: 'outros' };
const peixes = ler('fish').map((f) => {
  const nome = traduzir(itens, f.name), id = slug(nome);
  return {
    id, nome, ingles: f.name, categoria: categoriaPeixe[f.category], familiaLendaria: f.category === 'legendary-2',
    estacoes: f.category === 'night-market' ? ['inverno'] : estacoes(f.seasons), lugar: traduzir(lugares, f.location),
    clima: { both: 'qualquer', rainy: 'chuva', sunny: 'sol' }[f.weather] ?? null, horario: f.time ? hora(f.time) : null,
    dificuldade: f.difficulty ?? null, venda: f.sellPrice, imagem: sprite(f.image, `peixes/${id}.png`),
  };
});

const tipoMineral = { mineral: 'mineral', geode: 'geodo', ore: 'minerio', bar: 'barra', resource: 'recurso' };
const minerais = ler('minerals').filter((m) => tipoMineral[m.kind]).map((m) => {
  const nome = traduzir(itens, m.name), id = slug(nome);
  const gema = m.image.includes('/gems/');
  const fontes = (m.locations ?? []).filter((l) => l in lugares).map((l) => lugares[l]);
  // O pacote esquece a fonte principal: pedras e monstros do vulcão.
  if (m.name === 'Cinder Shard') fontes.unshift('Masmorra do Vulcão');
  const forja = m.smeltRecipes?.[0];
  return {
    id, nome, ingles: m.name, tipo: gema ? 'gema' : tipoMineral[m.kind], venda: m.sellPrice ?? null, fontes: [...new Set(fontes)],
    forja: forja ? { minerio: null, quantidade: forja.oreQty, carvao: forja.coalQty, minutos: forja.timeMinutes, idMinerio: forja.ore } : null,
    idJogo: m.id, imagem: sprite(m.image, `minerais/${id}.png`),
  };
});
for (const m of minerais) if (m.forja) { m.forja.minerio = minerais.find((x) => x.idJogo === m.forja.idMinerio)?.nome ?? null; delete m.forja.idMinerio; }
for (const m of minerais) delete m.idJogo;

// Presentes: procura o sprite pelo nome do arquivo em todo o pacote.
const arquivos = new Map();
(function varrer(pasta) {
  for (const e of readdirSync(join(pacote, pasta), { withFileTypes: true })) {
    if (e.isDirectory()) varrer(`${pasta}/${e.name}`);
    else if (e.name.endsWith('.png')) { const k = slug(basename(e.name, '.png')); if (!arquivos.has(k)) arquivos.set(k, `${pasta}/${e.name}`); }
  }
})('images');
for (const c of ler('crops')) { arquivos.set(slug(c.name), c.image); if (!arquivos.has(slug(c.seedName))) arquivos.set(slug(c.seedName), c.seedImage); }
for (const t of ler('trees')) if (t.saplingName) arquivos.set(slug(t.saplingName), t.saplingImage);
for (const t of ler('trees')) if (t.produce?.image) arquivos.set(slug(t.produce.name ?? ''), t.produce.image);
for (const f of [...ler('forageables'), ...ler('cooking'), ...ler('crafting')]) arquivos.set(slug(f.name), f.image);
for (const [apelido, nome] of Object.entries({ 'Any Egg': 'Egg', 'Any Milk': 'Milk', 'Any Fish': 'Sardine', 'Any Fruit': 'Apple', 'Any Vegetable': 'Pumpkin', 'Any Edible Mushroom': 'Common Mushroom', 'Flower (nearby)': 'Fairy Rose', 'Wild Seeds (Any)': 'Wild Seeds (Sp)', 'Large Egg (Brown)': 'Large Brown Egg', 'Spring Seeds': 'Wild Seeds (Sp)', 'Summer Seeds': 'Wild Seeds (Su)', 'Fall Seeds': 'Wild Seeds (Fa)', 'Winter Seeds': 'Wild Seeds (Wi)', 'Peach': 'trees-peach' })) if (arquivos.has(slug(nome))) arquivos.set(slug(apelido), arquivos.get(slug(nome)));
const semente = (nome) => ler('crops').find((c) => c.name === nome).seedImage;
for (const [nome, origem] of Object.entries({
  'Tulip Bulb': semente('Tulip'), 'Jazz Seeds': semente('Blue Jazz'), 'Poppy Seeds': semente('Poppy'), 'Spangle Seeds': semente('Summer Spangle'), 'Sunflower Seeds': semente('Sunflower'),
  Acorn: 'images/trees/oak/seed.png', 'Maple Seed': 'images/trees/maple/seed.png', 'Pine Cone': 'images/trees/pine/seed.png', 'Mahogany Seed': 'images/trees/mahogany/seed.png',
  'Oak Tree': 'images/trees/oak/stage-5.png', 'Maple Tree': 'images/trees/maple/stage-5.png', 'Pine Tree': 'images/trees/pine/stage-5.png', 'Mystic Tree': 'images/trees/mystic/stage-5.png',
})) arquivos.set(slug(nome), origem);
const semSprite = new Set();
const idDe = (ingles) => slug(traduzir(itens, ingles));
const paginas = new Map([...plantacoes.map((p) => [p.ingles, `/plantacoes/${p.id}`]), ...peixes.map((p) => [p.ingles, `/peixes/${p.id}`]), ...minerais.map((p) => [p.ingles, `/minerais/${p.id}`])]);
for (const x of ler('cooking')) paginas.set(x.name, `/receitas/${idDe(x.name)}`);
for (const x of ler('crafting')) paginas.set(x.name, `/artesanato/${idDe(x.name)}`);
for (const [semente, feita] of Object.entries({ 'Spring Seeds': 'Wild Seeds (Sp)', 'Summer Seeds': 'Wild Seeds (Su)', 'Fall Seeds': 'Wild Seeds (Fa)', 'Winter Seeds': 'Wild Seeds (Wi)' })) paginas.set(semente, paginas.get(feita));
const lugarDe = { ...onde };
/** Animal ou máquina de onde o item sai. */
const saiDe = new Map();
const daFazenda = ler('animals').filter((a) => a.type === 'farm-animal');
for (const a of daFazenda) for (const p of [a.produce, a.deluxeProduce]) if (p) {
  if (!saiDe.has(p.name)) saiDe.set(p.name, { nome: nomesAnimais[a.name], pagina: `/animais/${slug(nomesAnimais[a.name])}` });
  lugarDe[p.name] ??= nomesAnimais[a.name];
}
const artesanais = ler('artisan-goods');
for (const g of artesanais) {
  if (!saiDe.has(g.name)) saiDe.set(g.name, { nome: traduzir(itens, g.equipment), pagina: paginas.get(g.equipment) });
  lugarDe[g.name] ??= traduzir(itens, g.equipment);
}
// Tudo que tem "onde conseguir" e não tem página própria ganha uma em /itens. Grupos genéricos e árvores ficam de fora.
const genericos = /^(Any |Wild Seeds \(Any\)|Flower \(|(Oak|Maple|Pine|Mystic) Tree$)/;
for (const ingles of Object.keys(lugarDe)) if (!paginas.has(ingles) && !genericos.test(ingles)) paginas.set(ingles, `/itens/${idDe(ingles)}`);
const presente = (ingles) => {
  const nome = traduzir(itens, ingles), origem = arquivos.get(slug(ingles));
  if (!origem) semSprite.add(ingles);
  return { nome, ingles, pagina: paginas.get(ingles) ?? null, imagem: origem ? sprite(origem, `itens/${slug(ingles)}.png`) : null };
};
const moradores = ler('villagers').map((v) => {
  const nome = v.name === 'Wizard' ? 'Feiticeiro' : v.name === 'Dwarf' ? 'Anão' : v.name, id = slug(nome);
  return {
    id, nome, ingles: v.name, aniversario: v.birthday ? { dia: v.birthday.day, estacao: estacao[v.birthday.season] } : null,
    endereco: traduzir(lugares, v.address), ocupacao: traduzir(ocupacoes, v.occupation), casavel: v.marriageable && v.name !== 'Krobus',
    ama: v.loves.map(presente), imagem: sprite(v.image, `moradores/${id}.png`),
  };
});

const calendario = Object.fromEntries(ler('seasons').map((s) => [estacao[s.id], s.festivals.map((f) => ({ nome: traduzir(festivais, f.name), inicio: f.startDay, fim: f.endDay }))]));

// Ficha curta de cada item citado em receitas, conjuntos e produtos; as listas guardam só a chave.
const estacoesDe = new Map();
for (const f of ler('forageables')) estacoesDe.set(f.name, estacoes(f.seasons));
for (const t of ler('trees')) if (t.produce?.name && t.seasons) estacoesDe.set(t.produce.name, estacoes(t.seasons));
for (const p of [...peixes, ...plantacoes]) estacoesDe.set(p.ingles, p.estacoes);
// Dão o ano todo por outro caminho (ilha, mina, caverna, praia ou árvore com musgo), então não têm pressa de estação.
for (const n of ['Banana', 'Mango', 'Red Mushroom', 'Purple Mushroom', 'Common Mushroom', 'Moss', 'Coral', 'Sea Urchin']) estacoesDe.delete(n);
const fichas = {};
const chave = (original) => {
  const ingles = original === 'Large Egg (Brown)' ? 'Large Brown Egg' : original, k = slug(ingles);
  if (!fichas[k]) {
    const est = estacoesDe.get(ingles);
    fichas[k] = { ...presente(ingles), onde: lugarDe[ingles] ?? null, de: saiDe.get(ingles) ?? null, estacoes: est && est.length && est.length < 4 ? est : null };
  }
  return k;
};
for (const ingles of Object.keys(lugarDe)) if (!genericos.test(ingles)) chave(ingles);
const ingredientes = (lista) => lista.map((i) => ({ item: chave(i.name), quantidade: i.quantity ?? 1 }));

const habilidade = { Farming: 'Cultivo', Fishing: 'Pesca', Foraging: 'Coleta', Mining: 'Mineração', Combat: 'Combate' };
const efeito = { ...habilidade, Luck: 'Sorte', Speed: 'Velocidade', Defense: 'Defesa', Attack: 'Ataque', 'Max Energy': 'Energia máxima', Magnetism: 'Magnetismo', 'Debuff Immunity': 'Imunidade' };
const nomeEstacao = { spring: 'da primavera', summer: 'do verão', fall: 'do outono', winter: 'do inverno' };
const milhar = (n) => n.toLocaleString('pt-BR');
const obrigatorio = (mapa, k) => { if (!(k in mapa)) throw new Error(`sem texto para ${k}`); return mapa[k]; };
const vendedor = { Gus: 'Saloon Stardrop', 'Dwarf Shop': 'Loja do Anão no vulcão', 'Island Trader': 'Comerciante da Ilha', 'Ginger Island Resort': 'Resort da Ilha Gengibre' };
const fonteReceita = (f) => {
  if (f.type === 'default') return { tipo: 'inicio', texto: 'Você já sabe assim que tem cozinha' };
  if (f.type === 'friendship') return { tipo: 'amizade', texto: `${f.hearts} corações com ${f.villager}` };
  if (f.type === 'skill') return { tipo: 'habilidade', texto: `Nível ${f.level} de ${obrigatorio(habilidade, f.skill)}` };
  if (f.type === 'queen-of-sauce') return { tipo: 'tv', texto: `Rainha do Molho, na TV: dia ${f.day} ${nomeEstacao[f.season]}, ano ${f.year}` };
  if (f.type === 'purchase') return { tipo: 'compra', texto: `${obrigatorio(vendedor, f.from)}, ${milhar(f.price)} ${f.currency === 'g' ? 'ouros' : 'Fragmentos de Osso'}` };
  if (f.type === 'cutscene' && f.description === 'Evelyn 4-heart event') return { tipo: 'amizade', texto: '4 corações com Evelyn, num evento na casa dela' };
  throw new Error(`fonte de receita desconhecida: ${JSON.stringify(f)}`);
};
const receitas = ler('cooking').map((r) => {
  const nome = traduzir(itens, r.name), id = slug(nome);
  return {
    id, nome, ingles: r.name, venda: r.sellPrice, energia: r.energyHealth.energy, vida: r.energyHealth.health, ingredientes: ingredientes(r.ingredients),
    efeitos: r.buffs.map((b) => ({ nome: obrigatorio(efeito, b.stat), valor: b.value })), duracao: r.buffDuration, fontes: r.recipeSources.map(fonteReceita), imagem: sprite(r.image, `receitas/${id}.png`),
  };
});

const categoriaFabricacao = {
  'Artisan Equipment': 'maquinas', 'Refining Equipment': 'refino', Sprinklers: 'fazenda', Farming: 'fazenda', 'Seeds & Fertilizer': 'sementes', Storage: 'baus', Fishing: 'pesca', Bombs: 'combate', Combat: 'combate', Food: 'combate',
  Rings: 'aneis', Totems: 'totens', Lighting: 'luz', Fences: 'cercas', Signs: 'cercas', Flooring: 'pisos', Paths: 'pisos', Decor: 'decoracao', Instruments: 'decoracao', Misc: 'outros',
};
const formula = {
  Honey: '100 ouros, mais 2 vezes o preço da flor por perto', Wine: '3 vezes o preço da fruta', Juice: '2,25 vezes o preço do vegetal', Jelly: '2 vezes o preço da fruta, mais 50', Pickles: '2 vezes o preço do vegetal, mais 50',
  'Aged Roe': '2 vezes o preço das ovas', 'Dried Fruit': '7,5 vezes o preço da fruta, mais 25', 'Dried Mushrooms': '7,5 vezes o preço do cogumelo, mais 25', 'Smoked Fish': '2 vezes o preço do peixe',
};
const produz = (maquina) => artesanais.filter((g) => g.equipment === maquina).map((g) => ({
  item: chave(g.name), entra: g.ingredients.map((i) => ({ item: chave(i.name), quantidade: g.equipment === 'Dehydrator' ? 5 : (i.quantity ?? 1) })),
  // O Gerador de Óleo leva tempos bem diferentes conforme a entrada; o Desidratador fica pronto na manhã seguinte.
  minutos: g.name === 'Oil' ? null : g.processingMinutes, venda: g.sellPrice, formula: formula[g.name] ?? null,
}));
const adega = artesanais.filter((g) => g.cask && g.name !== 'Juice').map((g) => ({ item: chave(g.name), prata: g.cask.silverDays, ouro: g.cask.goldDays, iridio: g.cask.iridiumDays }));
const fabricacao = ler('crafting').map((f) => {
  const nome = traduzir(itens, f.name), id = slug(nome);
  const nivel = /^(\w+) Level (\d+)$/.exec(f.source), coracoes = /^(\w+) \((\d+) hearts\)$/.exec(f.source);
  // O pacote troca as Sementes de Estação por Sementes Mistas no Broto de Chá.
  const lista = f.name === 'Tea Sapling' ? f.ingredients.map((i) => (i.name === 'Mixed Seeds' ? { ...i, name: 'Wild Seeds (Any)' } : i)) : f.ingredients;
  return {
    id, nome, ingles: f.name, categoria: obrigatorio(categoriaFabricacao, f.category), ingredientes: ingredientes(lista), quantidade: f.output?.quantity ?? 1,
    fonte: fontesFabricacao[f.name] ?? (nivel ? `Nível ${nivel[2]} de ${obrigatorio(habilidade, nivel[1])}` : coracoes ? `${coracoes[2]} corações com ${coracoes[1]}` : f.source === 'Starter' ? 'Você já sabe no começo do jogo' : obrigatorio(fontesFabricacao, f.name)),
    produz: produz(f.name), adega: f.name === 'Cask' ? adega : [], imagem: sprite(f.image, `artesanato/${id}.png`),
  };
});

const predios = ler('buildings');
const predio = (nome) => {
  const b = predios.find((x) => x.name === nome);
  return { nome: construcoes[nome] ?? 'Estábulo', ouro: b.buildCost, dias: b.buildDays, vagas: b.animalCapacity ?? null, materiais: ingredientes(b.materials.map((m) => ({ name: m.item, quantity: m.quantity }))), imagem: sprite(b.image, `predios/${slug(nome)}.png`) };
};
const etapas = { Coop: ['Coop'], 'Big Coop': ['Coop', 'Big Coop'], 'Deluxe Coop': ['Coop', 'Big Coop', 'Deluxe Coop'], Barn: ['Barn'], 'Big Barn': ['Barn', 'Big Barn'], 'Deluxe Barn': ['Barn', 'Big Barn', 'Deluxe Barn'] };
// O jogo cobra na loja da Marnie o dobro do valor que o pacote traz.
const precoNaMarnie = (a) => { const base = a.purchasePrice ?? { 'Brown Chicken': 400, 'Brown Cow': 750 }[a.name]; return base ? base * 2 : null; };
const comoObter = {
  'Brown Chicken': 'Na loja da Marnie: a cor da galinha é sorteada na compra', 'Brown Cow': 'Na loja da Marnie: a cor da vaca é sorteada na compra',
  'Blue Chicken': 'Depois do evento de 8 corações com Shane, galinhas novas podem nascer azuis', 'Void Chicken': 'Choque um Ovo Nulo na incubadora do Galinheiro Grande',
  'Golden Chicken': 'Choque um Ovo Dourado, que aparece depois de 100% de perfeição', Dinosaur: 'Choque um Ovo de Dinossauro na incubadora do Galinheiro Grande', Ostrich: 'Choque um Ovo de Avestruz na Incubadora de Avestruz',
};
const transforma = {
  Egg: ['Mayonnaise', 190], 'Brown Egg': ['Mayonnaise', 190], 'Large Egg': ['Mayonnaise', 285], 'Large Brown Egg': ['Mayonnaise', 285], 'Golden Egg': ['Mayonnaise', 285, 3], 'Ostrich Egg': ['Mayonnaise', 190, 10], 'Duck Egg': ['Duck Mayonnaise', 375], 'Void Egg': ['Void Mayonnaise', 275],
  'Dinosaur Egg': ['Dinosaur Mayonnaise', 800], Milk: ['Cheese', 230], 'Large Milk': ['Cheese', 345], 'Goat Milk': ['Goat Cheese', 400], 'Large Goat Milk': ['Goat Cheese', 600], Wool: ['Cloth', 470], Truffle: ['Truffle Oil', 1065],
};
const produto = (p) => {
  if (!p) return null;
  const t = transforma[p.name], bem = t && artesanais.find((g) => g.name === t[0]);
  return { item: chave(p.name), venda: p.sellPrice, vira: t ? { item: chave(t[0]), quantidade: t[2] ?? 1, venda: t[1] * (t[2] ?? 1), maquina: chave(bem.equipment), minutos: bem.processingMinutes } : null };
};
const coleta = (a) => (a.harvestMethod === 'dig' ? 'cavar' : a.harvestTool === 'Milk Pail' ? 'balde' : a.harvestTool === 'Shears' ? 'tesoura' : 'chao');
const bichos = daFazenda.map((a) => {
  const nome = obrigatorio(nomesAnimais, a.name), id = slug(nome), preco = precoNaMarnie(a);
  return {
    id, nome, ingles: a.name, tipo: a.building.includes('Coop') ? 'galinheiro' : 'celeiro', preco, obter: comoObter[a.name] ?? `Na loja da Marnie, por ${milhar(preco)} ouros`, casas: etapas[a.building].map(predio),
    cresce: a.daysToMature, intervalo: a.daysToProduce, coleta: coleta(a), produto: produto(a.produce), especial: produto(a.deluxeProduce), imagem: sprite(a.image, `animais/${id}.png`), variantes: [],
  };
});
const companheiro = (ingles, obter, casas = []) => {
  const lista = ler('animals').filter((a) => a.type === 'pet' && (a.name === ingles || (ingles === 'Turtle' && a.name === 'Iridium Turtle'))), nome = nomesAnimais[ingles], id = slug(nome);
  const variantes = lista.map((v, i) => sprite(v.image, `animais/${id}${i ? `-${i + 1}` : ''}.png`));
  return { id, nome, ingles, tipo: 'companheiro', preco: null, obter, casas, cresce: null, intervalo: null, coleta: null, produto: null, especial: null, imagem: variantes[0], variantes };
};
const adotar = 'O primeiro aparece no começo do jogo, no primeiro ano. Os outros, a Marnie vende por 40.000 ouros depois que o seu te adora';
const animais = [
  ...bichos, companheiro('Cat', adotar), companheiro('Dog', adotar),
  companheiro('Turtle', 'Na loja da Marnie, por 60.000 ouros, depois que seu primeiro animal te adora. A de irídio custa 500.000'),
  companheiro('Horse', 'Construa um Estábulo com a Robin: o cavalo vem junto', [predio('Stable')]),
];

const salas = {
  'crafts-room': ['artesanato', 'Sala de Artesanato', 'Ponte da pedreira consertada'], pantry: ['copa', 'Copa', 'Estufa da fazenda, onde tudo cresce o ano inteiro'], 'fish-tank': ['aquario', 'Aquário', 'Pedra brilhante removida: Willy te dá a bateia'],
  'boiler-room': ['caldeira', 'Sala da Caldeira', 'Carrinhos de mina funcionando'], 'bulletin-board': ['mural', 'Mural de Recados', 'Mais amizade com quase toda a vila'], vault: ['cofre', 'Cofre', 'Ônibus para o deserto consertado'],
  'abandoned-joja-mart': ['joja', 'Mercado Joja Abandonado', 'Cinema na vila'],
};
// Correções ao pacote, conferidas com os dados do jogo.
const precisa = { 'Pantry/3': 3, 'Crafts Room/17': 4, 'Crafts Room/forest-bundle': 3, 'Crafts Room/wild-medicine-bundle': 3, 'Fish Tank/master-fishers-bundle': 2 };
const conjuntos = ler('bundles').filter((b) => b.type !== 'joja mart').map((b) => {
  const itensDo = b.id === 'Crafts Room/17' ? [b.items[0], ...b.items] : (b.items ?? []);
  return {
    id: slug(b.id), nome: `Conjunto ${obrigatorio(nomesConjuntos, b.name)}`, ingles: b.name, sala: obrigatorio(salas, b.room)[0], sorteado: b.remixBundle, vaga: b.bundleGroup, imagem: sprite(b.image, `conjuntos/${slug(b.name)}.png`),
    itens: itensDo.map((i) => ({ item: chave(i.name), quantidade: i.quantity, qualidade: { gold: 'ouro', silver: 'prata' }[i.quality] ?? null })),
    precisa: precisa[b.id] ?? b.itemsRequired ?? 1, ouros: b.goldCost ?? null, premio: b.reward.name === 'Movie Theater' ? null : { item: chave(b.reward.name), quantidade: b.reward.quantity },
  };
});
const centro = Object.values(salas).map(([id, nome, premio]) => ({ id, nome, premio, conjuntos: conjuntos.filter((c) => c.sala === id) }));

const cenario = {
  'casa': 'buildings/house/House (tier 2).png', 'estufa': 'buildings/Greenhouse.png', 'silo': 'buildings/Silo.png', 'poco': 'buildings/Well.png',
  'celeiro': 'buildings/barn/Barn.png', 'galinheiro': 'buildings/coop/Coop.png', 'caixa': 'buildings/ShippingBox.png', 'correio': 'buildings/Mailbox.png',
  'carvalho': 'trees/oak/stage-5.png', 'bordo': 'trees/maple/stage-5.png', 'pinheiro': 'trees/pine/stage-5.png',
  'galinha': 'animals/White Chicken.png', 'galinha-marrom': 'animals/Brown Chicken.png', 'vaca': 'animals/Brown Cow.png', 'vaca-branca': 'animals/White Cow.png',
  'espantalho': 'scarecrows/Scarecrow.png', 'enxada': 'tools/hoe/Hoe.png', 'regador': 'tools/watering-can/Watering Can.png', 'picareta': 'tools/pickaxe/Pickaxe.png',
  'foice': 'tools/Scythe.png', 'vara': 'tools/fishing-rod/Bamboo Pole.png', 'ouro': 'misc/Gold.png', 'lupa': 'special-items/Magnifying Glass.png',
  'no-cobre': 'minerals/nodes/Copper Node.png', 'no-ferro': 'minerals/nodes/Iron Node.png', 'no-ouro': 'minerals/nodes/Gold Node.png', 'no-iridio': 'minerals/nodes/Iridium Node.png',
  'no-diamante': 'minerals/nodes/Diamond Node.png', 'no-ametista': 'minerals/nodes/Amethyst Node.png', 'pedra-1': 'minerals/nodes/Stone 1.png', 'pedra-5': 'minerals/nodes/Stone 5.png', 'pedra-6': 'minerals/nodes/Stone 6.png',
  'balde': 'tools/Milk Pail.png', 'tesoura': 'tools/Shears.png', 'machado': 'tools/axe/Axe.png', 'bau': 'craftable/storage/Chest.png',
  'qualidade-ouro': 'misc/Gold Quality.png', 'qualidade-prata': 'misc/Silver Quality.png', 'energia': 'misc/Energy.png', 'vida': 'misc/Health.png',
  'praia': 'locations/Fish Shop.png', 'saloon': 'locations/The Stardrop Saloon.png', 'armazem': "locations/Pierre's General Store.png", 'centro': 'locations/Community Center.png', 'ferraria': 'locations/Blacksmith.png',
};
for (const [nome, origem] of Object.entries(cenario)) sprite(`images/${origem}`, `cena/${nome}.png`);

for (const [nome, lista] of Object.entries({ plantacoes, peixes, minerais, moradores, receitas, fabricacao, animais, conjuntos, itens: Object.values(fichas).flatMap((f) => (f.pagina?.startsWith('/itens/') ? f.pagina : [])) })) {
  const ids = lista.map((x) => x.id ?? x);
  const repetidos = ids.filter((id, i) => ids.indexOf(id) !== i);
  if (repetidos.length) throw new Error(`ids repetidos em ${nome}: ${repetidos}`);
}
const mundo = gerarMundo({ raiz, pacote, destino, ler, sprite, slug, estacoes, estacao, presente, paginas, obrigatorio, habilidade, moradores });
const nomesEstacoes = { primavera: 'na primavera', verao: 'no verão', outono: 'no outono', inverno: 'no inverno' };
mundo.perfeicao = gerarPerfeicao({ raiz, ler, sprite, slug, presente, estacoesDe, lugarDe, plantacoes, minerais, nomeEstacoes: (l) => (l.length === 4 ? 'em qualquer estação' : l.map((e) => nomesEstacoes[e]).join(', ').replace(/, ([^,]*)$/, ' ou $1')) });
mundo.guias = gerarGuias({ raiz, pacote, destino, ler, sprite, slug, presente, conjuntos, minerais });
writeFileSync(join(raiz, 'src/data/gerado.json'), JSON.stringify({ plantacoes, moradores, peixes, minerais, receitas, fabricacao, animais, centro, fichas, calendario }));
writeFileSync(join(destino, 'CREDITOS.md'), `Arte de Stardew Valley © ConcernedApe LLC, extraída do pacote stardew-valley-data.
A licença MIT do pacote cobre o código e a organização dos dados, não a arte do jogo.
Confirme a permissão de uso antes de publicar o site ou ganhar dinheiro com ele.
`);
console.log({ plantacoes: plantacoes.length, moradores: moradores.length, peixes: peixes.length, minerais: minerais.length, receitas: receitas.length, fabricacao: fabricacao.length, animais: animais.length, conjuntos: conjuntos.length, fichas: Object.keys(fichas).length });
console.log(mundo);
const semOnde = Object.values(fichas).filter((f) => !f.onde && !f.pagina).map((f) => f.ingles);
if (semOnde.length) console.log('SEM ONDE:', semOnde);
if (faltando.size) console.log('SEM TRADUÇÃO:', [...faltando]);
if (semSprite.size) console.log('SEM SPRITE:', [...semSprite]);
