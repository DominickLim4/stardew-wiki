import { item, type Resultado } from './busca';
import { listaEstacoes, moradores, nomeEstacao, ouro } from './dados';
import { CASA_ETAPAS, COMODOS } from './casamento';
import { amuletos, aneis, armas, botas, ferramentas, NOME_TIPO_ARMA, outras, varas } from './equipamentos';
import { FAZENDAS, PECAS as OBRAS } from './fazendas';
import { LOCAIS } from './locais';
import { PECAS } from './museu';
import { CATEGORIAS } from './perfeicao';
import arvores from './mundo/arvores.json';
import conquistas from './mundo/conquistas.json';
import festas from './mundo/festas.json';
import habilidades from './mundo/habilidades.json';
import ilha from './mundo/ilha.json';
import livros from './mundo/livros.json';
import missoes from './mundo/missoes.json';
import monstros from './mundo/monstros.json';
import notas from './mundo/notas.json';
import vila from './mundo/vila.json';
import type { Arvore, Conquista, Festa, Habilidade, Missao, Monstro, Nota, Noz, Pedido, Poder } from './tiposMundo';

const casas = vila.casas as Record<string, string>, LIVRO = '/sprites/mundo/livro-perdido.png';
const pagina = (nome: string, caminho: string, imagem: string, resposta: string, chaves: string) => item({ nome, ingles: nome, tipo: 'Página', caminho, imagem, resposta }, [chaves]);

/** O que as páginas do mundo acrescentam à busca. Fica fora do pacote inicial. */
export const indiceMundo: Resultado[] = [
  pagina('Mapa da vila', '/vila', casas['pierre-s-general-store']!, 'Casas, lojas e onde cada pessoa está', 'mapa vila cidade rotina horario'),
  pagina('Perfeição', '/perfeicao', '/sprites/mundo/perfeicao/gold-clock.png', 'As 11 partes dos 100%, para ir marcando', 'perfection 100% cem por cento checklist guia completar tudo medidor qi fizz isencao'),
  ...CATEGORIAS.map((c) => item({ nome: c.nome, ingles: c.nome, tipo: 'Perfeição', caminho: `/perfeicao/${c.id}`, imagem: c.imagem, resposta: `${c.total} ${c.unidade}, ${c.peso}% do total` }, ['perfeicao perfection checklist', ...(c.fase === 'dinheiro' ? c.grupos.flatMap((g) => g.tarefas.map((t) => `${t.nome} ${t.ingles}`)) : [])])),
  pagina('Museu', '/museu', casas['museum']!, 'As 95 doações e os prêmios', 'museu gunther doacao artefato biblioteca'),
  pagina('Notas secretas', '/notas-secretas', '/sprites/cena/lupa.png', '27 notas e 11 páginas de diário', 'nota secreta secret note journal scrap'),
  pagina('Ilha Gengibre', '/ilha-gengibre', '/sprites/mundo/noz.png', 'O mapa das 130 nozes douradas', 'ginger island golden walnut noz nozes papagaio'),
  pagina('Missões', '/missoes', '/sprites/cena/correio.png', 'Cartas, mistérios e pedidos especiais', 'quests quest missao'),
  pagina('Meu jogo', '/meu-jogo', '/sprites/cena/bau.png', 'Leia o seu save e marque as listas de uma vez', 'save arquivo progresso importar ler carregar fazenda'),
  pagina('No celular, sem internet', '/sem-internet', '/icones/icone-192.png', 'Instale como aplicativo e baixe tudo', 'app aplicativo instalar offline baixar celular telefone android iphone pwa'),
  pagina('Equipamentos', '/equipamentos', '/sprites/equipamentos/armas/galaxy-sword.png', 'Ferramentas, armas, forja, botas, anéis e amuletos', 'equipment tools weapons arma ferramenta clint melhoria upgrade'),
  pagina('Forja e encantamentos', '/equipamentos#forja', '/sprites/itens/cinder-shard.png', 'Monte a arma e veja o dano e o custo', 'forge enchantment encantamento vulcao gema infinito brasa alma da galaxia'),
  pagina('Casamento e casa', '/casamento', '/sprites/itens/bouquet.png', 'Do buquê ao quarto do bebê', 'marriage casar namorar noivado conjuge esposa marido divorcio pingente sereia buque bouquet mermaid pendant ciume'),
  pagina('Filhos', '/casamento#filhos', '/sprites/cena/casa.png', 'O que precisa e quanto tempo leva', 'children filho bebe berco crianca adocao gravidez'),
  pagina('Fazendas', '/fazendas', '/sprites/obras/barn.png', 'Os oito mapas comparados', 'farm layout mapa fazenda qual escolher modelo'),
  pagina('Planejador de fazenda', '/fazendas#padrao/planejar', '/sprites/artesanato/aspersor-de-iridio.png', 'Monte aspersores, espantalhos e construções no mapa', 'planner planejar layout aspersor espantalho galpao desenho'),
  ...FAZENDAS.map((f) => item({ nome: f.nome, ingles: f.ingles, tipo: 'Fazenda', caminho: `/fazendas#${f.id}`, imagem: f.icone, resposta: f.para }, ['mapa fazenda farm layout', ...f.ganha])),
  ...CASA_ETAPAS.slice(1).map((c) => item({ nome: c.nome, ingles: { 'upgrade-1': 'House Upgrade 1', 'upgrade-2': 'House Upgrade 2', cellar: 'Cellar' }[c.id] ?? c.id, tipo: 'Casa', caminho: `/casamento#${c.id}`, imagem: '/sprites/cena/casa.png', resposta: `${ouro(c.preco)}. ${c.ganha}` }, ['casa reforma robin upgrade house', ...(c.id === 'upgrade-2' ? COMODOS.map((x) => `${x.nome} ${x.ingles}`) : [])])),
  ...OBRAS.filter((o) => o.grupo === 'obra').map((o) => item({ nome: o.nome, ingles: ({ coop: 'Coop', barn: 'Barn', shed: 'Shed', stable: 'Stable', well: 'Well', mill: 'Mill', silo: 'Silo' } as Record<string, string>)[o.id] ?? o.id.split('-').map((x) => x.charAt(0).toUpperCase() + x.slice(1)).join(' '), tipo: 'Construção', caminho: '/fazendas#padrao/planejar', imagem: o.imagem, resposta: `${ouro(o.preco)}, ${o.materiais.map((m) => `${m.quantidade} ${m.nome}`).join(', ')}` }, ['construcao robin building obra', o.dica])),
  ...armas.map((a) => item({ nome: a.nome, ingles: a.ingles, tipo: 'Arma', caminho: `/equipamentos#${a.id}`, imagem: a.imagem, resposta: `${a.dano ? `${a.dano[0]} a ${a.dano[1]} de dano. ` : ''}${a.onde}` }, ['arma weapon', NOME_TIPO_ARMA[a.tipo]])),
  ...botas.map((b) => item({ nome: b.nome, ingles: b.ingles, tipo: 'Bota', caminho: `/equipamentos#${b.id}`, imagem: b.imagem, resposta: `Defesa ${b.defesa}, imunidade ${b.imunidade}. ${b.onde}` }, ['bota boots calcado sapato'])),
  ...aneis.map((a) => item({ nome: a.nome, ingles: a.ingles, tipo: 'Anel', caminho: `/equipamentos#${a.id}`, imagem: a.imagem, resposta: `${a.faz}. ${a.onde}` }, ['anel ring'])),
  ...amuletos.map((a) => item({ nome: a.nome, ingles: a.ingles, tipo: 'Amuleto', caminho: `/equipamentos#${a.id}`, imagem: a.imagem, resposta: a.faz }, ['amuleto trinket berloque'])),
  ...ferramentas.map((f) => item({ nome: f.nome, ingles: f.ingles, tipo: 'Ferramenta', caminho: `/equipamentos#${f.id}`, imagem: f.niveis.findLast((n) => n.imagem)!.imagem!, resposta: f.para }, ['ferramenta tool melhorar clint upgrade'])),
  ...[...varas, ...outras].map((v) => item({ nome: v.nome, ingles: v.ingles, tipo: 'Ferramenta', caminho: `/equipamentos#${v.id}`, imagem: v.imagem, resposta: `${v.faz}. ${v.onde}` }, ['ferramenta tool vara pesca mochila'])),
  ...LOCAIS.map((l) => item({ nome: l.nome, ingles: l.nome, tipo: l.loja ? 'Loja' : 'Lugar', caminho: `/vila#${l.id}${l.loja ? '/loja' : ''}`, imagem: l.casa ? casas[l.casa]! : (moradores.find((m) => m.id === l.moradores[0])?.imagem ?? LIVRO), resposta: l.sobre },
    ['loja casa lugar mapa comprar vende', l.nomeLoja ?? '', l.placa ?? '', ...l.moradores.map((id) => moradores.find((m) => m.id === id)!.nome)])),
  ...(festas as unknown as Festa[]).map((f) => item({ nome: f.nome, ingles: f.ingles, tipo: 'Festival', caminho: `/festivais#${f.id}`, imagem: f.loja[0]?.imagem ?? '/sprites/plantacoes/morango.png', resposta: `${f.inicio === f.fim ? f.inicio : `${f.inicio} a ${f.fim}`} ${f.estacao === 'primavera' ? 'da' : 'do'} ${nomeEstacao(f.estacao).toLowerCase()}, ${f.entra}` }, ['festival festa evento', nomeEstacao(f.estacao), f.onde])),
  ...(missoes.missoes as Missao[]).map((m) => item({ nome: m.nome, ingles: m.ingles, tipo: 'Missão', caminho: `/missoes#${m.id}`, imagem: m.itens[0]?.imagem ?? '/sprites/cena/correio.png', resposta: m.grupo === 'segredo' ? m.comeca : m.faca }, ['missao quest carta', ...m.itens.map((i) => i.nome)])),
  ...(missoes.pedidos as Pedido[]).map((m) => item({ nome: m.nome, ingles: m.ingles, tipo: 'Pedido', caminho: `/missoes#${m.id}`, imagem: m.itens[0]?.imagem ?? m.imagem ?? '/sprites/cena/correio.png', resposta: m.faca }, ['missao pedido especial special order qi', ...m.itens.map((i) => i.nome)])),
  ...(notas.notas as Nota[]).map((n) => item({ nome: `${n.diario ? 'Página do diário' : 'Nota secreta'} ${n.numero}`, ingles: `${n.diario ? 'Journal Scrap' : 'Secret Note'} #${n.numero}`, tipo: 'Nota', caminho: `/notas-secretas#nota-${n.id}`, imagem: '/sprites/cena/lupa.png', resposta: n.mostra }, ['nota secreta segredo'])),
  ...(livros.poderes as Poder[]).map((p) => item({ nome: p.nome, ingles: p.ingles, tipo: p.tipo === 'especial' ? 'Especial' : 'Livro', caminho: `/livros#${p.id}`, imagem: p.imagem ?? LIVRO, resposta: p.faz }, ['livro poder especial', p.onde])),
  ...(habilidades as unknown as Habilidade[]).flatMap((h) => [item({ nome: h.nome, ingles: h.ingles, tipo: 'Habilidade', caminho: `/habilidades#${h.id}`, imagem: h.imagem, resposta: h.sobe }, ['habilidade skill nivel profissao maestria']),
    ...h.profissoes.flatMap((p) => [{ p, n: 5 }, ...p.depois.map((d) => ({ p: d, n: 10 }))]).map(({ p, n }) => item({ nome: p.nome, ingles: p.ingles, tipo: 'Profissão', caminho: `/habilidades#${h.id}`, imagem: h.imagem, resposta: `${p.faz} (${h.nome}, nível ${n})` }, ['profissao habilidade', h.nome]))]),
  ...(monstros.monstros as Monstro[]).map((m) => item({ nome: m.nome, ingles: m.ingles, tipo: 'Monstro', caminho: `/monstros#${m.id}`, imagem: m.imagem, resposta: `${m.lugares[0]}. ${m.vida} de vida` }, ['monstro inimigo', ...m.lugares, ...m.larga.map((i) => i.nome), ...m.variantes.flatMap((v) => [v.nome, v.ingles])])),
  ...(conquistas.conquistas as Conquista[]).map((c) => item({ nome: c.nome, ingles: c.ingles, tipo: 'Conquista', caminho: `/conquistas#conquista-${c.id}`, imagem: c.imagem, resposta: c.condicao }, ['conquista achievement trofeu', c.dica])),
  ...(arvores as unknown as Arvore[]).map((a) => item({ nome: a.nome, ingles: a.ingles, tipo: 'Árvore', caminho: `/arvores#${a.id}`, imagem: a.imagem, resposta: a.estacoes ? `${listaEstacoes(a.estacoes)}, 28 dias` : a.dica }, ['arvore muda plantar', a.frutifera ? 'frutifera fruta' : 'silvestre seiva extrator', a.produto?.nome ?? ''])),
  ...PECAS.filter((p) => p.prateleira === 'artefatos').map((p) => item({ nome: p.nome, ingles: p.ingles, tipo: 'Artefato', caminho: `/museu#${p.id}`, imagem: p.imagem, resposta: p.onde }, ['artefato museu doar gunther'])),
  ...(ilha.nozes as Noz[]).map((n) => item({ nome: n.nome, ingles: n.nome, tipo: 'Noz', caminho: `/ilha-gengibre#${n.id}`, imagem: '/sprites/mundo/noz.png', resposta: n.como }, ['noz dourada golden walnut ilha gengibre'])),
];
