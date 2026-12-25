export type IdEstacao = 'primavera' | 'verao' | 'outono' | 'inverno';

export interface Plantacao {
  id: string; nome: string; ingles: string; estacoes: IdEstacao[]; dias: number; rebrota: number | null; venda: number;
  sementes: { lugar: string; preco: number }[]; origem: string | null; ano2: boolean; trelica: boolean; gigante: boolean;
  energia: number | null; colheita: { min: number; max: number }; imagem: string; semente: string;
  /** Índice em `fases` da planta pronta para colher; o que vem depois é a planta rebrotando. */
  pronta: number; fases: string[];
}
export interface Presente { nome: string; ingles: string; pagina: string | null; imagem: string | null }
export interface Morador {
  id: string; nome: string; ingles: string; aniversario: { dia: number; estacao: IdEstacao } | null;
  endereco: string; ocupacao: string; casavel: boolean; ama: Presente[]; imagem: string;
}
export type CategoriaPeixe = 'comum' | 'covo' | 'lendario' | 'mercado-noturno' | 'outros';
export interface Peixe {
  id: string; nome: string; ingles: string; categoria: CategoriaPeixe; familiaLendaria: boolean; estacoes: IdEstacao[];
  lugar: string; clima: 'qualquer' | 'chuva' | 'sol' | null; horario: string | null; dificuldade: number | null; venda: number; imagem: string;
}
export type TipoMineral = 'gema' | 'mineral' | 'geodo' | 'minerio' | 'barra' | 'recurso';
export interface Mineral {
  id: string; nome: string; ingles: string; tipo: TipoMineral; venda: number | null; fontes: string[]; imagem: string;
  forja: { minerio: string | null; quantidade: number; carvao: number; minutos: number } | null;
}
export interface Festival { nome: string; inicio: number; fim: number }

export interface Ingrediente { item: string; quantidade: number }
/** Ficha curta de um item citado em receitas, conjuntos e produtos. A chave é o nome em inglês com hífens. */
export interface Ficha {
  nome: string; ingles: string; pagina: string | null; imagem: string | null; onde: string | null;
  de: { nome: string; pagina: string } | null;
  /** Só vem preenchido quando o item não aparece o ano todo. */
  estacoes: IdEstacao[] | null;
}
export type FonteReceita = 'inicio' | 'amizade' | 'habilidade' | 'tv' | 'compra';
export interface Receita {
  id: string; nome: string; ingles: string; venda: number; energia: number; vida: number; ingredientes: Ingrediente[];
  efeitos: { nome: string; valor: number }[]; duracao: number | null; fontes: { tipo: FonteReceita; texto: string }[]; imagem: string;
}
export type CategoriaFabricacao = 'maquinas' | 'refino' | 'fazenda' | 'sementes' | 'baus' | 'pesca' | 'combate' | 'aneis' | 'totens' | 'luz' | 'cercas' | 'pisos' | 'decoracao' | 'outros';
export interface Fabricacao {
  id: string; nome: string; ingles: string; categoria: CategoriaFabricacao; ingredientes: Ingrediente[]; quantidade: number; fonte: string; imagem: string;
  produz: { item: string; entra: Ingrediente[]; minutos: number | null; venda: number | null; formula: string | null }[];
  adega: { item: string; prata: number; ouro: number; iridio: number }[];
}
export interface ProdutoAnimal { item: string; venda: number; vira: { item: string; quantidade: number; venda: number; maquina: string; minutos: number } | null }
export interface Predio { nome: string; ouro: number; dias: number; vagas: number | null; materiais: Ingrediente[]; imagem: string }
export interface Animal {
  id: string; nome: string; ingles: string; tipo: 'galinheiro' | 'celeiro' | 'companheiro'; preco: number | null; obter: string; casas: Predio[];
  cresce: number | null; intervalo: number | null; coleta: 'chao' | 'balde' | 'tesoura' | 'cavar' | null; produto: ProdutoAnimal | null; especial: ProdutoAnimal | null; imagem: string; variantes: string[];
}
export interface Conjunto {
  id: string; nome: string; ingles: string; sala: string; sorteado: boolean; vaga: number; imagem: string;
  itens: (Ingrediente & { qualidade: 'ouro' | 'prata' | null })[]; precisa: number; ouros: number | null; premio: Ingrediente | null;
}
export interface Sala { id: string; nome: string; premio: string; conjuntos: Conjunto[] }
