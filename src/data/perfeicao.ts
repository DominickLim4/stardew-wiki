import { ouro } from './dados';
import conquistas from './mundo/conquistas.json';
import habilidades from './mundo/habilidades.json';
import ilha from './mundo/ilha.json';
import monstros from './mundo/monstros.json';
import dados from './mundo/perfeicao.json';
import { OUTRAS, REGIOES } from './ilha';
import { AMIZADE, COZINHA, ENVIO, FABRICACAO, idsDe, PESCA, type GrupoTarefas, type Tarefa } from './tarefas';
import type { IdEstacao } from './tipos';
import type { Construcao, Habilidade, Meta, Noz } from './tiposMundo';

export type Fase = 'cedo' | 'casa' | 'ilha' | 'dinheiro';
export interface Categoria {
  id: string; nome: string; fase: Fase; imagem: string; unidade: string; peso: number;
  /** Só pontua completa: o jogo dá zero até a última. */
  tudoOuNada: boolean;
  /** Nome da lista em localStorage; nozes, metas e frutas-estrela são as mesmas das outras páginas. */
  lista: string; conta: string; cuidado: string; dica: string; mais: { para: string; nome: string }; grupos: GrupoTarefas[]; validos: ReadonlySet<string>; total: number;
}

const CONSTRUCOES = dados.construcoes as Construcao[], NOME_OBRA: Record<string, [string, string]> = {
  'earth-obelisk': ['Obelisco da Terra', 'Leva às montanhas'], 'water-obelisk': ['Obelisco da Água', 'Leva à praia'], 'desert-obelisk': ['Obelisco do Deserto', 'Leva ao deserto'],
  'island-obelisk': ['Obelisco da Ilha', 'Leva à Ilha Gengibre'], 'gold-clock': ['Relógio Dourado', 'Sem mato novo, e as cercas não estragam'],
};
const obra = (c: Construcao): Tarefa => ({ id: c.id, nome: NOME_OBRA[c.id]![0], ingles: c.ingles, imagem: c.imagem, pagina: null, estacoes: null, valor: 1,
  nota: `${[ouro(c.preco), ...c.materiais.map((m) => `${m.nome} ×${m.quantidade}`)].join(', ')}. ${NOME_OBRA[c.id]![1]}` });
const um = (id: string, nome: string, tarefas: Tarefa[]): GrupoTarefas[] => [{ id, nome, tarefas }];
const HABILIDADES = habilidades as unknown as Habilidade[], NOZES = ilha.nozes as Noz[], METAS = monstros.metas as Meta[];
const NIVEIS: GrupoTarefas[] = HABILIDADES.map((h) => ({ id: h.id, nome: h.nome, tarefas: Array.from({ length: 10 }, (_, i) => ({ id: `${h.id}-${i + 1}`, nome: `${h.nome}, nível ${i + 1}`, ingles: h.ingles, imagem: h.imagem, nota: h.sobe, pagina: `/habilidades#${h.id}`, estacoes: null, valor: 1 })) }));
const DA_ILHA: GrupoTarefas[] = [...REGIOES, ...OUTRAS].map((r) => ({ id: r.id, nome: r.nome, tarefas: NOZES.filter((n) => n.regiao === r.id).map((n) => ({
  id: n.id, nome: n.nome, ingles: n.nome, imagem: '/sprites/mundo/noz.png', nota: n.como, pagina: `/ilha-gengibre#${n.id}`, estacoes: null, valor: n.quantidade })) })).filter((g) => g.tarefas.length);

const criar = (peso: keyof typeof dados.pesos, c: Omit<Categoria, 'peso' | 'validos' | 'total' | 'lista'> & { lista?: string }): Categoria => ({
  ...c, lista: c.lista ?? c.id, peso: dados.pesos[peso].peso, validos: idsDe(c.grupos), total: c.grupos.flatMap((g) => g.tarefas).reduce((n, t) => n + t.valor, 0),
});

/** As 11 partes do Medidor de Perfeição, na ordem em que vale a pena cuidar delas. */
export const CATEGORIAS: Categoria[] = [
  criar('produce-forage-shipped', { id: 'envio', nome: 'Produtos e plantas enviados', fase: 'cedo', imagem: '/sprites/cena/caixa.png', unidade: 'itens', tudoOuNada: false, grupos: ENVIO,
    conta: 'Coloque pelo menos 1 de cada item na caixa de envio da fazenda.', cuidado: 'Vender no balcão de uma loja não conta. E ovo branco e ovo marrom são itens separados, nos dois tamanhos.',
    dica: 'Colheu algo pela primeira vez? Mande 1 pela caixa antes de guardar o resto. Vinho, geleia, picles e suco contam uma vez só, de qualquer sabor.', mais: { para: '/plantacoes', nome: 'Ver o que plantar' } }),
  criar('fish-caught', { id: 'peixes', nome: 'Peixes pegos', fase: 'cedo', imagem: '/sprites/peixes/cioba.png', unidade: 'peixes', tudoOuNada: false, grupos: PESCA,
    conta: 'Pegue 1 de cada, com vara ou com covo.', cuidado: 'Algas e águas-vivas também contam. A segunda família de lendários, do pedido do Qi, não conta.',
    dica: 'Comece pelos que só aparecem em uma estação ou com chuva. Os de covo e os das minas podem esperar.', mais: { para: '/peixes', nome: 'Ver quando cada peixe morde' } }),
  criar('great-friends', { id: 'amizade', nome: 'Grandes amigos', fase: 'cedo', imagem: '/sprites/moradores/abigail.png', unidade: 'pessoas', tudoOuNada: false, grupos: AMIZADE,
    conta: 'Encha os corações das 34 pessoas do jogo.', cuidado: 'O Kent só chega no segundo ano, e o Leo mora na Ilha Gengibre.',
    dica: 'Dê dois presentes por semana a cada pessoa. No aniversário, o presente vale 8 vezes mais. E não precisa namorar ninguém: 8 corações bastam para quem é solteiro.', mais: { para: '/moradores', nome: 'Ver o que cada pessoa ama' } }),
  criar('farmer-level', { id: 'niveis', nome: 'Nível de fazendeiro', fase: 'casa', imagem: '/sprites/mundo/habilidades/farming.png', unidade: 'níveis', tudoOuNada: false, grupos: NIVEIS,
    conta: 'Chegue ao nível 10 nas cinco habilidades.', cuidado: 'O jogo soma os níveis de dois em dois: um nível sozinho pode não mexer no número.',
    dica: 'Costuma vir junto com o resto. Se uma ficar para trás, ela é a próxima atividade do dia.', mais: { para: '/habilidades', nome: 'Ver como subir cada uma' } }),
  criar('cooking-recipes-made', { id: 'cozinha', nome: 'Receitas culinárias feitas', fase: 'casa', imagem: '/sprites/receitas/pizza.png', unidade: 'pratos', tudoOuNada: false, grupos: COZINHA,
    conta: 'Cozinhe cada prato pelo menos 1 vez.', cuidado: 'Saber a receita não basta, e comprar o prato pronto também não. Para cozinhar, você precisa da primeira melhoria da casa.',
    dica: 'Veja a TV todo domingo: o canal de culinária ensina um prato novo. Muitas das outras receitas vêm de amizade, então as duas listas andam juntas.', mais: { para: '/receitas', nome: 'Ver o que dá para cozinhar agora' } }),
  criar('crafting-recipes-made', { id: 'fabricacao', nome: 'Receitas de fabricação feitas', fase: 'casa', imagem: '/sprites/artesanato/barril.png', unidade: 'itens', tudoOuNada: false, grupos: FABRICACAO,
    conta: 'Fabrique cada item pelo menos 1 vez.', cuidado: 'Comprar pronto não conta. O Anel de Casamento é só do multijogador e fica de fora.',
    dica: 'Aprendeu uma receita, faça 1 na hora. Pisos, cercas e luzes são baratos e somam 35 itens.', mais: { para: '/artesanato', nome: 'Ver os materiais de cada um' } }),
  criar('golden-walnuts-found', { id: 'nozes', nome: 'Nozes douradas encontradas', fase: 'ilha', imagem: '/sprites/mundo/noz.png', unidade: 'nozes', tudoOuNada: false, grupos: DA_ILHA,
    conta: 'Ache as 130 nozes da Ilha Gengibre.', cuidado: 'Conta a noz achada. Pode gastar à vontade nas melhorias da ilha.',
    dica: 'Com 100 nozes abre a Sala de Nozes de Qi, onde fica o Medidor de Perfeição.', mais: { para: '/ilha-gengibre', nome: 'Abrir o mapa das nozes' } }),
  criar('monster-slayer-hero', { id: 'monstros', nome: 'Herói erradicador de monstros', fase: 'ilha', imagem: '/sprites/mundo/monstros/green-slime.png', unidade: 'metas', tudoOuNada: true, lista: 'metas',
    grupos: um('metas', 'Metas da Guilda dos Aventureiros', METAS.map((m) => ({ id: m.id, nome: `${m.alvo.toLocaleString('pt-BR')} ${m.nome.charAt(0).toLowerCase()}${m.nome.slice(1)}`, ingles: m.nome, imagem: m.premio.imagem ?? '/sprites/mundo/monstros/green-slime.png', nota: `Vale: ${m.monstros.join(', ')}`, pagina: '/monstros', estacoes: null, valor: 1 }))),
    conta: 'Derrote a quantidade pedida de cada tipo de monstro.', cuidado: 'Com 11 das 12 metas prontas, esta parte ainda vale zero.',
    dica: 'O cartaz na Guilda mostra quantos faltam de cada tipo. Os espíritos de magma só existem no vulcão da ilha.', mais: { para: '/monstros', nome: 'Ver onde cada monstro aparece' } }),
  criar('found-all-stardrops', { id: 'frutas', nome: 'Todas as frutas-estrela', fase: 'ilha', imagem: '/sprites/mundo/fruta-estrela.png', unidade: 'frutas-estrela', tudoOuNada: true, lista: 'frutas-estrela',
    grupos: um('frutas', 'As 7 frutas-estrela', conquistas.frutas.map((f) => ({ id: f.id, nome: f.nome, ingles: 'Stardrop', imagem: '/sprites/mundo/fruta-estrela.png', nota: f.como, pagina: null, estacoes: null, valor: 1 }))),
    conta: 'Ache as 7 frutas-estrela espalhadas pelo jogo.', cuidado: 'Com 6 das 7, esta parte ainda vale zero. Uma delas pede casamento ou o Krobus morando com você.',
    dica: 'Duas vêm de completar outras coisas: pegar todos os peixes e doar tudo ao museu.', mais: { para: '/museu', nome: 'Ver o que falta no museu' } }),
  criar('obelisks-on-farm', { id: 'obeliscos', nome: 'Obeliscos na fazenda', fase: 'dinheiro', imagem: '/sprites/mundo/perfeicao/earth-obelisk.png', unidade: 'obeliscos', tudoOuNada: false,
    grupos: um('obeliscos', 'Os 4 obeliscos', CONSTRUCOES.filter((c) => c.id !== 'gold-clock').map(obra)),
    conta: 'Construa os 4 na sua fazenda, um de cada.', cuidado: 'Eles contam enquanto estão de pé. Se demolir um, o ponto some.',
    dica: 'Encomende na Torre do Feiticeiro. Eles também encurtam as viagens, então o do deserto e o da ilha se pagam em tempo.', mais: { para: '/moradores/feiticeiro', nome: 'Ver o Feiticeiro' } }),
  criar('golden-clock-on-farm', { id: 'relogio', nome: 'Relógio Dourado na fazenda', fase: 'dinheiro', imagem: '/sprites/mundo/perfeicao/gold-clock.png', unidade: 'relógio', tudoOuNada: true,
    grupos: um('relogio', 'A construção mais cara', CONSTRUCOES.filter((c) => c.id === 'gold-clock').map(obra)),
    conta: 'Construa o Relógio Dourado na sua fazenda.', cuidado: 'Custa 10 milhões de ouros. Não pede nenhum material.',
    dica: 'Deixe por último: até lá, o dinheiro rende mais em barris, animais e plantações.', mais: { para: '/artesanato', nome: 'Ver as máquinas que dão dinheiro' } }),
];
export const categoria = (id: string | undefined) => CATEGORIAS.find((c) => c.id === id);

export const FASES: { id: Fase; nome: string; motivo: string }[] = [
  { id: 'cedo', nome: 'Desde o primeiro dia', motivo: 'Dependem da estação e do tempo. O que passou só volta no ano que vem, então vá pegando no caminho.' },
  { id: 'casa', nome: 'Quando a fazenda andar sozinha', motivo: 'Pedem cozinha, máquinas e receitas. Dá para fazer em qualquer época do ano.' },
  { id: 'ilha', nome: 'Com a Ilha Gengibre aberta', motivo: 'O barco do Willy sai depois do Centro Comunitário. São as partes com mais exploração e combate.' },
  { id: 'dinheiro', nome: 'Quando sobrar dinheiro', motivo: `Somam ${(CONSTRUCOES.reduce((n, c) => n + c.preco, 0) / 1e6).toLocaleString('pt-BR')} milhões de ouros. Junte enquanto termina o resto.` },
];

export const somar = (c: Categoria, marcados: ReadonlySet<string>) => c.grupos.flatMap((g) => g.tarefas).reduce((n, t) => n + (marcados.has(t.id) ? t.valor : 0), 0);
/** Quantos pontos do total esta parte já dá, com a mesma conta do jogo. */
export function pontos(c: Categoria, feito: number): number {
  if (c.tudoOuNada) return feito >= c.total ? c.peso : 0;
  // O nível de fazendeiro é a metade da soma das habilidades, sem quebrado: vai até 25.
  if (c.id === 'niveis') return (Math.floor(feito / 2) / 25) * c.peso;
  return (feito / c.total) * c.peso;
}
/** Uma casa decimal, sempre para baixo: 100% só aparece quando está tudo pronto. */
export const porcento = (n: number) => (Math.floor(n * 10 + 1e-6) / 10).toLocaleString('pt-BR');

/** Coisas que faltam e só existem em parte do ano, as mais raras primeiro. */
export function soAgora(estacao: IdEstacao, feitos: Record<string, ReadonlySet<string>>) {
  return CATEGORIAS.filter((c) => c.id === 'envio' || c.id === 'peixes').flatMap((c) => c.grupos.flatMap((g) => g.tarefas).filter((t) => t.estacoes?.includes(estacao) && !feitos[c.id]!.has(t.id)).map((tarefa) => ({ categoria: c.id, tarefa })))
    .toSorted((a, b) => a.tarefa.estacoes!.length - b.tarefa.estacoes!.length);
}
