import bruto from './gerado.json';
import type { Animal, CategoriaFabricacao, Fabricacao, Ficha, Festival, FonteReceita, IdEstacao, Mineral, Morador, Peixe, Plantacao, Receita, Sala } from './tipos';

const porNome = (a: { nome: string }, b: { nome: string }) => a.nome.localeCompare(b.nome, 'pt-BR');

export const plantacoes = (bruto.plantacoes as Plantacao[]).toSorted(porNome);
export const moradores = (bruto.moradores as Morador[]).toSorted(porNome);
export const peixes = (bruto.peixes as Peixe[]).toSorted(porNome);
export const minerais = (bruto.minerais as Mineral[]).toSorted(porNome);
export const receitas = (bruto.receitas as Receita[]).toSorted(porNome);
export const fabricacao = (bruto.fabricacao as Fabricacao[]).toSorted(porNome);
export const animais = bruto.animais as Animal[];
export const salas = bruto.centro as Sala[];
export const fichas = bruto.fichas as Record<string, Ficha>;
export const ficha = (chave: string): Ficha => { const f = fichas[chave]; if (!f) throw new Error(`item sem ficha: ${chave}`); return f; };
export const textoIngredientes = (lista: { item: string; quantidade: number }[]) => lista.map((i) => `${ficha(i.item).nome}${i.quantidade > 1 ? ` ×${i.quantidade}` : ''}`).join(', ');
/** Itens que só têm página em /itens: coletas, materiais, produtos de animais e de máquinas. */
export const itens = Object.entries(fichas).filter(([, f]) => f.pagina?.startsWith('/itens/')).map(([chave, f]) => ({ ...f, chave, id: f.pagina!.slice('/itens/'.length), imagem: f.imagem ?? '/sprites/cena/caixa.png' })).toSorted(porNome);
export const calendario = bruto.calendario as Record<IdEstacao, Festival[]>;

export const ESTACOES: { id: IdEstacao; nome: string }[] = [
  { id: 'primavera', nome: 'Primavera' }, { id: 'verao', nome: 'Verão' }, { id: 'outono', nome: 'Outono' }, { id: 'inverno', nome: 'Inverno' },
];
export const nomeEstacao = (id: IdEstacao) => ESTACOES.find((e) => e.id === id)!.nome;
export const DIAS_DA_ESTACAO = 28;

export const NOME_TIPO: Record<Mineral['tipo'], string> = {
  gema: 'Gema', mineral: 'Mineral', geodo: 'Geodo e caixa', minerio: 'Minério', barra: 'Barra', recurso: 'Recurso',
};
export const NOME_CATEGORIA: Record<Peixe['categoria'], string> = {
  comum: 'Peixe de vara', covo: 'Pego com covo', lendario: 'Lendário', 'mercado-noturno': 'Mercado Noturno', outros: 'Algas e águas-vivas',
};
export const NOME_FONTE: Record<FonteReceita, string> = { tv: 'Programa de TV', amizade: 'Amizade', habilidade: 'Subindo de nível', compra: 'Comprando', inicio: 'Já vem sabendo' };
export const NOME_FABRICACAO: Record<CategoriaFabricacao, string> = {
  maquinas: 'Máquinas artesanais', refino: 'Refino e coleta', fazenda: 'Aspersores e fazenda', sementes: 'Sementes e adubos', baus: 'Baús', pesca: 'Pesca', combate: 'Combate e poções',
  aneis: 'Anéis', totens: 'Totens e acampamento', luz: 'Iluminação', cercas: 'Cercas e placas', pisos: 'Pisos e caminhos', decoracao: 'Decoração', outros: 'Outros',
};
export const NOME_ANIMAL: Record<Animal['tipo'], string> = { galinheiro: 'Galinheiro', celeiro: 'Celeiro', companheiro: 'Companheiro' };
export const ouro = (valor: number) => `${valor.toLocaleString('pt-BR')} ouros`;
export const listaEstacoes = (ids: IdEstacao[]) => (ids.length === 4 ? 'Ano todo' : ids.map(nomeEstacao).join(', '));

/** Tempo do jogo em minutos: um dia inteiro, das 6h às 6h, conta 1.600. */
export function tempoDeJogo(minutos: number): string {
  if (minutos < 60) return `${minutos} min`;
  if (minutos < 1200) return `${Math.floor(minutos / 60)}h${minutos % 60 ? String(minutos % 60).padStart(2, '0') : ''}`;
  const dias = Math.max(1, Math.round(minutos / 1600));
  return `${dias} ${dias === 1 ? 'dia' : 'dias'}`;
}
/** Duração de efeito de comida, em segundos reais. */
export const tempoReal = (s: number) => `${Math.floor(s / 60)} min${s % 60 ? ` e ${s % 60} s` : ''}`;
