// Gera os arquivos src/data/mundo/*.json: mapas, lojas, rotinas, missões, notas, livros, conquistas, habilidades, monstros, árvores, museu e ilha.
// É chamado por importar-dados.mjs, que passa os ajudantes compartilhados.
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { historias } from './historias.mjs';
import * as textos from './mundo-textos.mjs';
import { arvores as nomesArvores, itensMundo, lugaresMonstros, metasMonstros, monstros as nomesMonstros } from './nomes-mundo.mjs';
import { festivais as nomesFestivais, itens } from './nomes.mjs';

export function gerarMundo({ raiz, pacote, destino, ler, sprite, slug, estacoes, estacao, presente, paginas, obrigatorio, habilidade, moradores }) {
  // O pacote varia maiúsculas e aspas entre um arquivo e outro.
  const igual = (n) => n.toLowerCase().replaceAll('’', "'");
  const oficiais = new Map(Object.entries({ ...itens, ...itensMundo }).map(([en, pt]) => [igual(en), [en, pt]])), semNome = new Set();
  const nome = (ingles) => { const x = oficiais.get(igual(ingles)); if (!x) semNome.add(ingles); return x?.[1] ?? ingles; };
  /** Item curto, com imagem própria quando a loja traz uma. */
  const item = (original, imagem) => {
    const ingles = oficiais.get(igual(original))?.[0] ?? original;
    const p = itens[ingles] ? presente(ingles) : { nome: nome(ingles), ingles, pagina: null, imagem: null };
    return { nome: p.nome, ingles, pagina: paginas.get(ingles) ?? null, imagem: p.imagem ?? (imagem ? sprite(imagem, `mundo/${slug(ingles)}.png`) : null) };
  };
  /** Troca {Item} pelo nome oficial e devolve também os itens citados. */
  const rico = (t) => { const citados = []; return { texto: t.replace(/\{([^}]+)\}/g, (_, n) => { citados.push(n); return nome(n); }), citados: [...new Set(citados)] }; };
  const simples = (t) => rico(t).texto;
  const usados = (mapa, ids, rotulo) => { const sobra = Object.keys(mapa).filter((k) => !ids.includes(k)); if (sobra.length) throw new Error(`${rotulo} sem par no pacote: ${sobra}`); };
  /** Fotos grandes viram WebP sem perda quando o cwebp existe. */
  const foto = (origem, alvo, ...opcoes) => {
    const saida = join(destino, `${alvo}.webp`);
    mkdirSync(dirname(saida), { recursive: true });
    try { execFileSync('cwebp', ['-quiet', ...opcoes, join(pacote, origem), '-o', saida]); return `/sprites/${alvo}.webp`; }
    catch { rmSync(saida, { force: true }); return sprite(origem, `${alvo}${origem.slice(origem.lastIndexOf('.'))}`); }
  };
  const semPerda = ['-lossless', '-z', '6'], comPerda = ['-q', '82'];

  // Sementes levam à página da planta; mudas, à da árvore.
  for (const c of ler('crops')) if (paginas.has(c.name)) paginas.set(c.seedName, paginas.get(c.name));
  const listaArvores = ler('trees');
  for (const t of listaArvores) if (t.saplingName) paginas.set(t.saplingName, `/arvores#${slug(nomesArvores[t.name])}`);

  // ---------- Mapas e lojas ----------
  const mapas = {
    vila: { nome: 'Vila Pelicanos', imagem: foto('images/locations/Pelican Town.png', 'mapas/vila', ...semPerda), largura: 120, altura: 110 },
    floresta: { nome: 'Floresta', imagem: foto('images/locations/Cindersap Forest.png', 'mapas/floresta', ...semPerda), largura: 120, altura: 120 },
    montanha: { nome: 'Montanha', imagem: foto('images/locations/The Mountain.png', 'mapas/montanha', ...semPerda), largura: 135, altura: 41 },
    praia: { nome: 'Praia', imagem: foto('images/locations/The Beach.png', 'mapas/praia', ...comPerda), largura: 2378 / 24, altura: 1082 / 24 },
  };
  const casas = Object.fromEntries(['Abandoned House', "Adventurer's Guild", 'Blacksmith', 'Bookseller', "Carpenter's Shop", 'Community Center', 'Fish Shop', "Harvey's Clinic", 'JojaMart', "Marnie's Ranch", 'Museum', "Pierre's General Store", 'The Stardrop Saloon', "Wizard's Tower", 'The Sewers', 'The Mines', 'Traveling Cart', 'Oasis']
    .map((n) => [slug(n), sprite(`images/locations/${n}.png`, `mundo/casas/${slug(n)}.png`)]));
  const semana = { Monday: 'seg', Tuesday: 'ter', Wednesday: 'qua', Thursday: 'qui', Friday: 'sex', Saturday: 'sab', Sunday: 'dom' };
  const moedas = { 'cinder-shard': 'Cinder Shard', diamond: 'Diamond', 'qi-gem': 'Qi Gem', 'golden-walnut': 'Golden Walnut' };
  const nomeMoeda = { 'Golden Walnut': 'Noz Dourada' };
  const grupoLoja = { ingredient: 'Ingredientes', fertilizer: 'Adubos', special: 'Especiais', recipe: 'Receitas', sapling: 'Mudas de árvore', seed: 'Sementes', material: 'Materiais', 'animal-supply': 'Para os animais', tool: 'Ferramentas', furniture: 'Móveis e enfeites', catalogue: 'Especiais', rod: 'Varas', equipment: 'Equipamento', bait: 'Iscas', tackle: 'Acessórios', food: 'Comida e bebida', explosive: 'Bombas', decoration: 'Móveis e enfeites', consumable: 'Consumíveis', scarecrow: 'Especiais', book: 'Livros', weapon: 'Armas', boots: 'Botas', ring: 'Anéis', slingshot: 'Estilingues', ammo: 'Consumíveis', clothing: 'Roupas', hat: 'Roupas', footwear: 'Botas' };
  // Correções ao pacote: a Robin cobra 10 e 20 no primeiro ano; a vara de bambu custa 500; o Pierre vende capim por 100, e o Joja cobra 25% a mais.
  const precoCerto = { 'carpenter-shop': { Wood: [10, 50], Stone: [20, 100] }, 'willy-shop': { 'Bamboo Pole': [500] }, 'pierre-shop': { 'Grass Starter': [100] } };
  // Fora da vitrine: o pacote atribui a uma nota secreta que não existe.
  const fora = { 'marnie-shop': new Set(['Golden Egg']) };
  const lojas = {};
  const loja = (id) => ler(id).filter((x) => !fora[id]?.has(x.name)).map((x) => {
    const receita = x.isRecipe === true || x.category === 'recipe' || / \(?Recipe\)?$/.test(x.name), limpo = x.name.replace(/ \(?Recipe\)?$/, '');
    const certo = precoCerto[id]?.[x.name], anos = certo ?? (x.priceYear1 ? [x.priceYear1, x.priceYear2] : [x.price ?? x.cost ?? x.buildCost ?? null]);
    const moeda = moedas[x.currency];
    const notas = [x.availability && x.availability !== 'always' ? obrigatorio(textos.quando, x.availability) : null, x.fishingLevelRequired ? `Com Pesca no nível ${x.fishingLevelRequired}` : null, x.mineLevel ? `Depois do nível ${x.mineLevel} das minas` : null,
      x.name === 'Fireplace' ? null : x.materials?.length ? `Mais ${x.materials.map((m) => `${m.amount} ${nome(m.itemName)}`).join(', ')}` : null].filter(Boolean);
    const y = item(limpo, x.image);
    return {
      ...y, imagem: y.imagem ?? sprite(x.image, `mundo/${slug(limpo)}.png`), receita, preco: x.tradeItemName ? null : anos[0], ano2: !x.tradeItemName && anos[1] ? anos[1] : null, quantidade: x.quantity > 1 ? x.quantity : null,
      moeda: moeda ? (nomeMoeda[moeda] ?? nome(moeda)) : null, troca: x.tradeItemName ? { nome: nome(x.tradeItemName), quantidade: x.tradeAmount } : null,
      grupo: receita ? 'Receitas' : obrigatorio(grupoLoja, x.category ?? { 'joja-shop': x.seasons?.length ? 'seed' : 'ingredient', 'blacksmith-shop': 'material', 'medical-supplies-shop': 'consumable' }[id] ?? 'special'),
      estacoes: x.seasons?.length && x.seasons.length < 4 ? estacoes(x.seasons) : null, dia: x.day ? semana[x.day] : null, nota: notas.join('. ') || null,
    };
  });
  for (const [k, id] of Object.entries({ pierre: 'pierre-shop', joja: 'joja-shop', clint: 'blacksmith-shop', robin: 'carpenter-shop', marnie: 'marnie-shop', willy: 'willy-shop', gus: 'saloon-shop', harvey: 'medical-supplies-shop', krobus: 'krobus-shop', anao: 'dwarf-shop', guilda: 'guild-shop', oasis: 'oasis-shop', deserto: 'desert-trader-shop', ilha: 'island-trader-shop', qi: 'qi-shop', cassino: 'casino-shop', vulcao: 'volcano-shop', feiticeiro: 'wizard-shop' })) lojas[k] = loja(id);
  const livraria = ler('bookseller-shop');
  const vezLivro = { always: null, 'rotating-skill': 'Um sorteado por visita', chance: 'Às vezes', 'rotating-year3': 'A partir do ano 3, um sorteado por visita', 'golden-walnut': 'Depois de 100 nozes douradas' };
  lojas.livreiro = livraria.items.map((x) => ({ ...item(x.name, x.image), receita: false, preco: x.price, ano2: null, quantidade: null, moeda: null, troca: null, grupo: 'Livros', estacoes: null, dia: null, nota: x.id === 'way-of-the-wind-pt-2' ? 'Depois de ler a parte 1' : obrigatorio(vezLivro, x.availability) }));

  // ---------- Gente ----------
  const rotinas = {};
  for (const l of readFileSync(join(raiz, 'scripts/rotinas.tsv'), 'utf8').trim().split('\n')) {
    const [quem, chave, roteiro] = l.split('\t');
    if (!/^marriage|^DesertFestival|^GreenRain|_Replacement$|^Leo\t/.test(chave)) (rotinas[quem] ??= {})[chave] = roteiro;
  }
  const gosto = (lista) => lista.filter((n) => !/^All |except/.test(n)).map((n) => item(n));
  const gente = Object.fromEntries(ler('villagers').map((v) => {
    const h = obrigatorio(historias, v.name), id = moradores.find((m) => m.ingles === v.name).id;
    const eventos = [...h.eventos, ...(textos.eventoCasados[v.name] ? [[14, textos.eventoCasados[v.name]]] : [])].map(([coracoes, t]) => ({ coracoes, texto: simples(t) }));
    return [id, { abre: h.abre, fundo: h.fundo, nota: h.nota ?? null, fixo: h.fixo ? { lugar: h.fixo[0], texto: h.fixo[1] } : null, eventos, gosta: gosto(v.likes), odeia: gosto(v.hates), rotina: rotinas[v.name] ?? null, ilha: v.name === 'Leo' ? rotinas.LeoMainland : undefined }];
  }));
  // O Leo começa na ilha; a rotina do vale só vale depois que ele se muda.
  gente.leo.rotina = rotinas.Leo; gente.leo.depois = gente.leo.ilha; delete gente.leo.ilha;
  usados(historias, ler('villagers').map((v) => v.name), 'histórias');

  // ---------- Diário ----------
  const missoesPt = JSON.parse(readFileSync(join(raiz, 'scripts/missoes-nomes.json'), 'utf8'));
  const missao = (id, ingles, t) => { const f = rico(t.faca), p = rico(t.premio), c = rico(t.comeca); return { id, nome: obrigatorio(missoesPt.missoes, id.replace(/a$/, '')), ingles, grupo: t.grupo, comeca: c.texto, faca: f.texto, premio: p.texto, itens: f.citados.map((n) => item(n)) }; };
  const dadosMissoes = ler('quests'), idMissao = (q) => (/\(Animals\)$/.test(q.name) ? `${q.id}a` : q.id);
  usados(textos.missoes, dadosMissoes.map(idMissao), 'missões');
  const missoes = Object.entries(textos.missoes).map(([id, t]) => missao(id, dadosMissoes.find((q) => idMissao(q) === id).name, t));
  // Object.entries ordena ids numéricos; a ordem do texto é a da história, então vale a lista de grupos e, dentro dela, a ordem do arquivo de textos.
  const ordem = readFileSync(join(raiz, 'scripts/mundo-textos.mjs'), 'utf8').match(/^\d+a?\|(comeco|carta1|carta2|amizade|segredo)\|/gm).map((x) => x.split('|')[0]);
  missoes.sort((a, b) => ordem.indexOf(a.id) - ordem.indexOf(b.id));
  if (missoes.length !== dadosMissoes.length) throw new Error('faltam textos de missões');
  const dadosPedidos = ler('special-orders');
  usados(textos.pedidos, dadosPedidos.map((o) => o.id), 'pedidos');
  const pedidos = dadosPedidos.map((o) => {
    const t = obrigatorio(textos.pedidos, o.id), quem = moradores.find((m) => m.ingles === o.requester), f = rico(t.faca), [pt, en] = obrigatorio(missoesPt.pedidos, o.id);
    return { id: o.id, nome: pt, ingles: en, quem: quem ? quem.id : o.requester, imagem: quem?.imagem ?? null, qi: o.type === 'qi', dias: o.timeframe, faca: f.texto, premio: simples(t.premio), repete: t.repete === 'Sim', itens: f.citados.map((n) => item(n)) };
  });
  const dadosNotas = ler('secret-notes');
  usados(textos.notas, dadosNotas.map((n) => String(n.id)), 'notas');
  const notas = dadosNotas.map((n) => { const t = obrigatorio(textos.notas, String(n.id)), r = rico(t.resolve); return { id: Number(n.id), diario: n.type === 'journal-scrap', numero: Number(n.id) % 1000, tipo: t.tipo, mostra: t.mostra, resolve: r.texto, itens: r.citados.map((x) => item(x)) }; });
  const tipoPoder = { 'special-item': 'especial', book: 'poder', 'skill-book': 'experiencia' };
  const poderes = ler('special-items').filter((s) => tipoPoder[s.type]).map((s) => { const t = obrigatorio(textos.poderes, s.id); return { ...item(s.name, s.image), id: slug(s.name), tipo: tipoPoder[s.type], faz: t.faz, onde: simples(t.onde), preco: livraria.items.find((x) => x.name === s.name)?.price ?? null }; });
  usados(textos.poderes, ler('special-items').map((s) => s.id), 'poderes');
  const trocasLivro = livraria.trades.map((t) => ({ livro: nome(t.bookName), recebe: t.receiveItems.map(nome).join(' ou '), quantidade: t.receiveQuantity }));
  if (textos.livrosPerdidos.length !== ler('lost-books').length) throw new Error('faltam livros perdidos');
  const conquistas = ler('achievements').map((a) => {
    const t = obrigatorio(textos.conquistas, a.id);
    return { id: slug(a.id), nome: t.nome, ingles: a.name, grupo: t.grupo, condicao: t.condicao, dica: t.dica, imagem: sprite(a.image, `mundo/conquistas/${slug(a.id)}.jpg`), premio: a.reward ? a.reward.split(', ').map((n) => nome(n)).join(' e ') : null, secreta: a.secret };
  });
  usados(textos.conquistas, ler('achievements').map((a) => a.id), 'conquistas');
  const frutas = ler('stardrops').map((s) => { const t = obrigatorio(textos.frutasEstrela, s.id); return { id: s.id, nome: t.nome, como: simples(t.como) }; });
  sprite('images/stardrops/Stardrop.png', 'mundo/fruta-estrela.png');
  sprite('images/lost-books/Lost Book.png', 'mundo/livro-perdido.png'); sprite('images/special-items/Mastery Icon.png', 'mundo/maestria.png');
  sprite('images/misc/Golden Walnut.png', 'mundo/noz.png');
  for (const [k, n] of Object.entries({ sol: 'Sun', chuva: 'Rain' })) sprite(`images/weather/${n}.png`, `mundo/${k}.png`);

  const habilidades = ler('skills').map((s) => {
    const t = obrigatorio(textos.habilidades, s.id), profs = ler('professions').filter((p) => p.skill === s.name);
    const prof = (p) => ({ id: p.id, ingles: p.name, ...obrigatorio(textos.profissoes, p.id) });
    return {
      id: slug(obrigatorio(habilidade, s.name)), nome: habilidade[s.name], ingles: s.name, imagem: sprite(s.image, `mundo/habilidades/${s.id}.png`), sobe: t.sobe, nivel: t.nivel,
      niveis: s.levels.map((l) => ({ nivel: l.level, falta: l.xpRequired, total: l.totalXp, itens: [...l.recipes.crafting, ...l.recipes.cooking].map((n) => item(n)), extras: l.recipes.additional.map((x) => obrigatorio(textos.extrasNivel, x)) })),
      profissoes: profs.filter((p) => p.level === 5).map((p) => ({ ...prof(p), depois: profs.filter((q) => q.parentProfession === p.id).map(prof) })), conselho: textos.conselhoProfissao[s.id], maestria: textos.maestrias[s.id],
    };
  });

  // ---------- Monstros ----------
  const espolio = ler('monster-loot');
  const caem = Object.fromEntries(espolio.map((l) => [l.id, item(l.name, l.image)]));
  for (const id of ['74']) caem[id] ??= item('Prismatic Shard');
  const ficha = (m) => ({ nome: obrigatorio(nomesMonstros, m.name), ingles: m.name, vida: m.hp, dano: m.damage, xp: m.xp, lugares: m.locations.map((l) => obrigatorio(lugaresMonstros, l)), imagem: sprite(m.image, `mundo/monstros/${slug(m.name)}.png`) });
  const dadosMonstros = ler('monsters');
  const monstros = dadosMonstros.map((m) => { const d = rico(obrigatorio(textos.dicasMonstros, m.name).dica); return { id: slug(nomesMonstros[m.name]), ...ficha(m), perigoso: m.dangerous, dica: d.texto, larga: [...new Set([...m.lootIds.map((l) => caem[l]).filter(Boolean), ...d.citados.filter((n) => n !== 'Slingshot').map((n) => item(n))])], variantes: (m.variants ?? []).map(ficha) }; });
  usados(textos.dicasMonstros, dadosMonstros.map((m) => m.name), 'dicas de monstros');
  const metas = ler('monster-slayer-goals').map((g) => ({ id: g.id, nome: obrigatorio(metasMonstros, g.id), alvo: g.killTarget, monstros: g.monsters.map((n) => nomesMonstros[n] ?? nomesMonstros[dadosMonstros.find((m) => m.id === n).name]), premio: { nome: nome(g.reward.name), imagem: g.reward.image ? sprite(g.reward.image, `mundo/${slug(g.reward.name)}.png`) : null } }));

  // ---------- Árvores ----------
  const arvores = listaArvores.map((t) => {
    const n = obrigatorio(nomesArvores, t.name), frutifera = t.type === 'fruit-tree', d = rico(obrigatorio(textos.dicasArvores, t.name).dica), id = slug(n), sai = t.produce ?? t.tapper;
    const muda = t.saplingName ?? t.seedName;
    return {
      id, nome: n, ingles: t.name, frutifera, estacoes: t.seasons ? estacoes(t.seasons) : null, dias: t.daysToMature ?? null, dica: d.texto, imagem: sprite(t.image, `mundo/arvores/${id}.png`),
      fases: (t.stages ?? []).map((s, i) => sprite(s.image, `mundo/arvores/${id}-${i + 1}.png`)), muda: muda ? { nome: nome(muda), imagem: sprite(t.saplingImage ?? t.seedImage, `mundo/arvores/${id}-muda.png`) } : null,
      precos: (t.saplingBuyPrices ?? []).map((p) => ({ lugar: p.place === "Pierre's" ? 'Armazém do Pierre' : p.place, preco: p.price })), produto: sai ? { ...item(sai.name, sai.image), venda: sai.sellPrice } : null,
    };
  });

  // ---------- Museu ----------
  const lugarArtefato = (l) => { let t = l; for (const [de, para] of textos.lugaresArtefatos) t = t.replace(de, para); return t.replace(/(\d)\.(\d)/g, '$1,$2').replaceAll(' drop', '').replaceAll('-', ' a ').replace('pré a ', 'pré-'); };
  const dadosArtefatos = ler('artifacts');
  const artefatos = dadosArtefatos.map((a) => ({ id: slug(a.name), ...item(a.name, a.image), onde: a.locations.map(lugarArtefato), venda: a.sellPrice }));
  const mineraisMuseu = ler('minerals').filter((m) => m.kind === 'mineral').map((m) => m.name);
  const premiosMuseu = textos.premiosMuseu.map((p) => ({ ...p, ids: p.ids?.map((n) => { if (!dadosArtefatos.some((a) => a.name === n)) throw new Error(`artefato desconhecido: ${n}`); return slug(n); }), premio: simples(p.premio) }));

  // ---------- Ilha ----------
  const dadosNozes = ler('golden-walnuts');
  usados(textos.nozes, dadosNozes.map((n) => n.id), 'nozes');
  const nozes = dadosNozes.map((n) => {
    const t = obrigatorio(textos.nozes, n.id), c = /^(~?)(\d+),(\d+)$/.exec(t.onde), r = rico(t.como);
    if (c && !c[1]) { const d = /_(\d+)_(\d+)$/.exec(n.id); if (d && (d[1] !== c[2] || d[2] !== c[3])) throw new Error(`coordenada diferente do jogo: ${n.id}`); }
    return { id: n.id, regiao: t.regiao, x: c ? Number(c[2]) : null, y: c ? Number(c[3]) : null, aprox: Boolean(c?.[1]), nome: t.nome, como: r.texto, quantidade: n.amount ?? 1, itens: r.citados.map((x) => item(x)) };
  });
  const melhorias = ler('island-upgrades').map((u) => ({ id: u.id, custo: u.cost, ...obrigatorio(textos.melhoriasIlha, u.id) }));

  // ---------- Festivais ----------
  const festas = ler('seasons').flatMap((s) => s.festivals.map((f) => {
    const t = obrigatorio(textos.festas, f.name);
    return { id: slug(nomesFestivais[f.name]), nome: nomesFestivais[f.name], ingles: f.name, estacao: estacao[s.id], inicio: f.startDay, fim: f.endDay, onde: t.onde, mapa: t.mapa, entra: t.entra, resumo: simples(t.resumo), faca: t.faca.map(simples), dicas: t.dicas.map(simples), loja: t.loja.map(([n, p, m]) => ({ ...item(n, n === 'Stardrop' ? 'images/stardrops/Stardrop.png' : undefined), preco: p, moeda: m ?? null })), premio: simples(t.premio), imagem: foto(f.image, `mundo/festas/${slug(f.name)}`, ...comPerda) };
  }));
  const livreiroDias = Object.fromEntries(ler('seasons').map((s) => [estacao[s.id], s.bookseller]));

  if (semNome.size) throw new Error(`sem nome em português: ${[...semNome].join(' ; ')}`);
  const pasta = join(raiz, 'src/data/mundo');
  mkdirSync(pasta, { recursive: true });
  const arquivos = {
    vila: { mapas, casas, lojas, livreiroDias }, gente, missoes: { grupos: textos.gruposMissoes, missoes, pedidos }, notas: { tipos: textos.tiposNotas, notas }, livros: { poderes, perdidos: textos.livrosPerdidos, trocas: trocasLivro, livreiroDias },
    conquistas: { grupos: textos.gruposConquistas, conquistas, frutas }, habilidades, monstros: { monstros, metas }, arvores, museu: { artefatos, minerais: mineraisMuseu, premios: premiosMuseu }, ilha: { nozes, melhorias }, festas,
  };
  for (const [k, v] of Object.entries(arquivos)) writeFileSync(join(pasta, `${k}.json`), JSON.stringify(v));
  return { lojas: Object.keys(lojas).length, missoes: missoes.length, pedidos: pedidos.length, notas: notas.length, poderes: poderes.length, conquistas: conquistas.length, monstros: monstros.length, arvores: arvores.length, artefatos: artefatos.length, mineraisMuseu: mineraisMuseu.length, nozes: nozes.reduce((n, x) => n + x.quantidade, 0), festas: festas.length };
}
