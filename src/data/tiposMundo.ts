import type { IdEstacao } from './tipos';

/** Item citado fora das fichas principais: só tem página quando o site tem uma para ele. */
export interface ItemMundo { nome: string; ingles: string; pagina: string | null; imagem: string | null }
export type DiaSemana = 'seg' | 'ter' | 'qua' | 'qui' | 'sex' | 'sab' | 'dom';
export type IdMapa = 'vila' | 'floresta' | 'montanha' | 'praia';
export interface Mapa { nome: string; imagem: string; largura: number; altura: number }
export interface Produto extends ItemMundo {
  receita: boolean; preco: number | null; ano2: number | null; quantidade: number | null; moeda: string | null; troca: { nome: string; quantidade: number } | null;
  grupo: string; estacoes: IdEstacao[] | null; dia: DiaSemana | null; nota: string | null;
}
export interface Gente {
  abre: string; fundo: string; nota: string | null; fixo: { lugar: string; texto: string } | null; eventos: { coracoes: number; texto: string }[];
  gosta: ItemMundo[]; odeia: ItemMundo[];
  /** Roteiros do jogo por chave ("spring", "Fri", "rain"…). */
  rotina: Record<string, string> | null;
  /** Só o Leo: a rotina depois de se mudar para o vale. */
  depois?: Record<string, string>;
}
export interface Missao { id: string; nome: string; ingles: string; grupo: string; comeca: string; faca: string; premio: string; itens: ItemMundo[] }
export interface Pedido { id: string; nome: string; ingles: string; quem: string; imagem: string | null; qi: boolean; dias: number; faca: string; premio: string; repete: boolean; itens: ItemMundo[] }
export type TipoNota = 'presente' | 'busca' | 'dica' | 'historia';
export interface Nota { id: number; diario: boolean; numero: number; tipo: TipoNota; mostra: string; resolve: string; itens: ItemMundo[] }
export interface Poder extends ItemMundo { id: string; tipo: 'especial' | 'poder' | 'experiencia'; faz: string; onde: string; preco: number | null }
export interface Conquista { id: string; nome: string; ingles: string; grupo: string; condicao: string; dica: string; imagem: string; premio: string | null; secreta: boolean }
export interface Profissao { id: string; ingles: string; nome: string; faz: string }
export interface Habilidade {
  id: string; nome: string; ingles: string; imagem: string; sobe: string; nivel: string; niveis: { nivel: number; falta: number; total: number; itens: ItemMundo[]; extras: string[] }[];
  profissoes: (Profissao & { depois: Profissao[] })[]; conselho: { escolha: string[]; motivo: string }; maestria: string[];
}
export interface FichaMonstro { nome: string; ingles: string; vida: number; dano: number; xp: number; lugares: string[]; imagem: string }
export interface Monstro extends FichaMonstro { id: string; perigoso: boolean; dica: string; larga: ItemMundo[]; variantes: FichaMonstro[] }
export interface Meta { id: string; nome: string; alvo: number; monstros: string[]; premio: { nome: string; imagem: string | null } }
export interface Arvore {
  id: string; nome: string; ingles: string; frutifera: boolean; estacoes: IdEstacao[] | null; dias: number | null; dica: string; imagem: string; fases: string[];
  muda: { nome: string; imagem: string } | null; precos: { lugar: string; preco: number }[]; produto: (ItemMundo & { venda: number }) | null;
}
export interface Artefato extends ItemMundo { id: string; onde: string[]; venda: number }
export interface PremioMuseu { tipo: 'total' | 'artefatos' | 'minerais' | 'conjunto'; n?: number; ids?: string[]; artefatos?: number; nome?: string; premio: string }
export type RegiaoIlha = 'sul' | 'leste' | 'santuario' | 'sudeste' | 'oeste' | 'norte' | 'vulcao' | 'caldeira' | 'qualquer';
export interface Noz { id: string; regiao: RegiaoIlha; x: number | null; y: number | null; aprox: boolean; nome: string; como: string; quantidade: number; itens: ItemMundo[] }
export interface Melhoria { id: string; custo: number; nome: string; onde: string }
export interface Festa {
  id: string; nome: string; ingles: string; estacao: IdEstacao; inicio: number; fim: number; onde: string; mapa: IdMapa | null; entra: string; resumo: string; faca: string[]; dicas: string[];
  loja: (ItemMundo & { preco: number; moeda: string | null })[]; premio: string; imagem: string;
}
export type GrupoEnvio = 'plantacao' | 'coleta' | 'fruta' | 'animal' | 'artesanal' | 'material' | 'monstro' | 'praia';
export interface ItemEnvio extends ItemMundo { id: string; grupo: GrupoEnvio; onde: string; estacoes: IdEstacao[] | null }
export interface Construcao { id: string; ingles: string; preco: number; materiais: (ItemMundo & { quantidade: number })[]; imagem: string }
