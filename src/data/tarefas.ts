import { fabricacao, moradores, NOME_FABRICACAO, NOME_FONTE, peixes, receitas } from './dados';
import dados from './mundo/perfeicao.json';
import type { CategoriaFabricacao, FonteReceita, IdEstacao } from './tipos';
import type { GrupoEnvio, ItemEnvio } from './tiposMundo';

/** Uma linha para marcar na lista da Perfeição. */
export interface Tarefa { id: string; nome: string; ingles: string; imagem: string; nota: string; pagina: string | null; estacoes: IdEstacao[] | null; valor: number }
export interface GrupoTarefas { id: string; nome: string; tarefas: Tarefa[] }

const agrupar = (nomes: Record<string, string>, pares: [string, Tarefa][]): GrupoTarefas[] =>
  Object.entries(nomes).map(([id, nome]) => ({ id, nome, tarefas: pares.filter(([g]) => g === id).map(([, t]) => t) })).filter((g) => g.tarefas.length);
const soParte = (e: IdEstacao[]) => (e.length < 4 ? e : null);

const GRUPOS_ENVIO: Record<GrupoEnvio, string> = {
  plantacao: 'Plantações', coleta: 'Coleta', fruta: 'Frutas de árvore', animal: 'Animais', artesanal: 'Feitos em máquinas', material: 'Materiais e metais', praia: 'Praia e lago de peixes', monstro: 'Largados por monstros',
};
export const ENVIO = agrupar(GRUPOS_ENVIO, (dados.envio as ItemEnvio[]).toSorted((a, b) => a.nome.localeCompare(b.nome, 'pt-BR')).map((e) => [e.grupo,
  { id: e.id, nome: e.nome, ingles: e.ingles, imagem: e.imagem!, nota: e.onde, pagina: e.pagina, estacoes: e.estacoes, valor: 1 }]));

const hora = { qualquer: '', sol: ', com sol', chuva: ', com chuva' } as Record<string, string>;
/** A família lendária só aparece num pedido do Qi e o jogo não conta. */
export const PESCA = agrupar({ comum: 'Peixes de vara', covo: 'Com covo', lendario: 'Lendários', 'mercado-noturno': 'Mercado Noturno', outros: 'Algas e águas-vivas' }, peixes.filter((p) => !p.familiaLendaria).map((p) => [p.categoria,
  { id: p.id, nome: p.nome, ingles: p.ingles, imagem: p.imagem, nota: `${p.lugar}${hora[p.clima ?? 'qualquer'] ?? ''}`, pagina: `/peixes/${p.id}`, estacoes: soParte(p.estacoes), valor: 1 }]));

export const AMIZADE = agrupar({ vizinhos: 'Encha os 10 corações', casaveis: 'Basta chegar a 8 corações' }, moradores.map((m) => [m.casavel ? 'casaveis' : 'vizinhos',
  { id: m.id, nome: m.nome, ingles: m.ingles, imagem: m.imagem, nota: m.endereco, pagina: `/moradores/${m.id}`, estacoes: null, valor: 1 }]));

export const COZINHA = agrupar(NOME_FONTE as Record<FonteReceita, string>, receitas.map((r) => [r.fontes[0]!.tipo,
  { id: r.id, nome: r.nome, ingles: r.ingles, imagem: r.imagem, nota: r.fontes.map((f) => f.texto).join(' ou '), pagina: `/receitas/${r.id}`, estacoes: null, valor: 1 }]));

/** O Anel de Casamento só existe no multijogador e o jogo não cobra. */
export const FABRICACAO = agrupar(NOME_FABRICACAO as Record<CategoriaFabricacao, string>, fabricacao.filter((f) => f.ingles !== 'Wedding Ring').map((f) => [f.categoria,
  { id: f.id, nome: f.nome, ingles: f.ingles, imagem: f.imagem, nota: f.fonte, pagina: `/artesanato/${f.id}`, estacoes: null, valor: 1 }]));

export const idsDe = (grupos: GrupoTarefas[]): ReadonlySet<string> => new Set(grupos.flatMap((g) => g.tarefas.map((t) => t.id)));

/** Listas que também dão para marcar na página do próprio item. */
const NAS_PAGINAS = [
  { lista: 'envio', categoria: 'envio', frase: 'Já enviei pela caixa', grupos: ENVIO }, { lista: 'peixes', categoria: 'peixes', frase: 'Já pesquei', grupos: PESCA },
  { lista: 'amizade', categoria: 'amizade', frase: '', grupos: AMIZADE }, { lista: 'cozinha', categoria: 'cozinha', frase: 'Já cozinhei', grupos: COZINHA },
  { lista: 'fabricacao', categoria: 'fabricacao', frase: 'Já fabriquei', grupos: FABRICACAO },
].map((l) => ({ ...l, validos: idsDe(l.grupos) }));
export interface MarcaDePagina { lista: string; categoria: string; frase: string; id: string; validos: ReadonlySet<string> }
/** O que uma página de item ajuda a completar na Perfeição. */
export const marcasDaPagina = (pagina: string): MarcaDePagina[] =>
  NAS_PAGINAS.flatMap(({ grupos, ...l }) => grupos.flatMap((g) => g.tarefas.filter((t) => t.pagina === pagina).map((t) => ({ ...l, id: t.id, frase: l.frase || (g.id === 'casaveis' ? 'Cheguei a 8 corações' : 'Cheguei a 10 corações') }))));
