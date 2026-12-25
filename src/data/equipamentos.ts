import bruto from './mundo/equipamentos.json';

export type TipoArma = 'espada' | 'adaga' | 'clava' | 'estilingue';
interface Base { id: string; ingles: string; nome: string; imagem: string }
export interface Arma extends Base { onde: string; tipo: TipoArma; nivel: number | null; dano: [number, number] | null; velocidade: number; critico: number; defesa: number }
export interface Bota extends Base { onde: string; defesa: number; imunidade: number }
export type GrupoAnel = 'ataque' | 'defesa' | 'cura' | 'utilidade' | 'luz';
export interface Anel extends Base { onde: string; grupo: GrupoAnel; faz: string; preco: number | null; pagina: string | null }
export interface Amuleto extends Base { faz: string; reforja: boolean }
export interface NivelFerramenta { metal: string; faz: string; preco: number | null; material: { nome: string; quantidade: number } | null; imagem: string | null }
export interface Ferramenta { id: string; nome: string; ingles: string; para: string; niveis: NivelFerramenta[] }
export interface Vara extends Base { faz: string; preco: number | null; pesca: number | null; onde: string }
export interface OutraFerramenta extends Base { faz: string; onde: string; preco: number | null }

const dados = bruto as unknown as { armas: Arma[]; botas: Bota[]; aneis: Anel[]; amuletos: Amuleto[]; ferramentas: Ferramenta[]; varas: Vara[]; outras: OutraFerramenta[] };
export const { armas, botas, aneis, amuletos, ferramentas, varas, outras } = dados;

/** Quadrados que a enxada e o regador pegam em cada nível: largura (para os lados) por alcance (para a frente). */
export const ALCANCE: [number, number][] = [[1, 1], [1, 3], [1, 5], [3, 3], [3, 6]];

/** Um caminho curto, só com armas de lugar certo. */
export const CAMINHO: { id: string; quando: string }[] = [
  { id: 'steel-smallsword', quando: 'Abra o baú do nível 20 das Minas. É rápida e aguenta até o nível 40.' },
  { id: 'bone-sword', quando: 'Enfrente os esqueletos das Minas, do nível 75 em diante. Dano alto e golpe rápido.' },
  { id: 'obsidian-edge', quando: 'Abra o baú do nível 90. Leva você até o fundo das Minas.' },
  { id: 'galaxy-sword', quando: 'Ache um Fragmento Prismático e leve aos três pilares do deserto.' },
  { id: 'infinity-blade', quando: 'Consiga 3 Almas da Galáxia e use a forja do vulcão.' },
];

export type Gema = 'ruby' | 'topaz' | 'aquamarine' | 'jade' | 'emerald' | 'amethyst';
export const GEMAS: { id: Gema; nome: string; efeito: string; /** Texto da soma, com 1 a 3 pedras iguais. */ soma: (n: number) => string }[] = [
  { id: 'ruby', nome: 'Rubi', efeito: '10% a mais de dano', soma: (n) => `${n * 10}% a mais de dano` },
  { id: 'aquamarine', nome: 'Água-marinha', efeito: '4,6% a mais de chance de crítico', soma: (n) => `${(n * 4.6).toLocaleString('pt-BR')}% a mais de chance de crítico` },
  { id: 'jade', nome: 'Jade', efeito: '10% a mais de dano crítico', soma: (n) => `${n * 10}% a mais de dano crítico` },
  { id: 'emerald', nome: 'Esmeralda', efeito: 'Golpes mais rápidos', soma: (n) => (n === 1 ? 'Golpes mais rápidos' : n === 2 ? 'Golpes bem mais rápidos' : 'Golpes muito mais rápidos') },
  { id: 'topaz', nome: 'Topázio', efeito: 'Mais 1 de defesa', soma: (n) => `Mais ${n} de defesa` },
  { id: 'amethyst', nome: 'Ametista', efeito: 'Empurra o monstro mais longe', soma: (n) => (n === 1 ? 'Empurra o monstro mais longe' : 'Empurra o monstro bem mais longe') },
];
/** Fragmentos de Brasa da 1ª, da 2ª e da 3ª melhoria. */
export const CUSTO_FORJA = [10, 15, 20];
export function forjar(arma: Arma, pedras: Gema[]) {
  const rubis = pedras.filter((p) => p === 'ruby').length, topazios = pedras.filter((p) => p === 'topaz').length;
  // O jogo soma a parte de cada rubi sobre o dano original, sempre pelo menos 1 ponto.
  const extra = (v: number) => v + rubis * Math.max(1, Math.floor(v * 0.1));
  return {
    custo: CUSTO_FORJA.slice(0, pedras.length).reduce((a, b) => a + b, 0), dano: arma.dano ? [extra(arma.dano[0]), extra(arma.dano[1])] as [number, number] : null, defesa: arma.defesa + topazios,
    efeitos: GEMAS.flatMap((g) => { const n = pedras.filter((p) => p === g.id).length; return n ? [g.soma(n)] : []; }),
  };
}

export const ENCANTOS: { em: 'armas' | 'ferramentas'; ingles: string; faz: string; serve: string }[] = [
  { em: 'armas', ingles: 'Vampiric', faz: 'Às vezes recupera vida ao vencer um monstro', serve: 'Para quem morre muito na Caverna da Caveira' },
  { em: 'armas', ingles: 'Crusader', faz: '50% a mais de dano em mortos-vivos e criaturas das sombras. Múmias somem de vez', serve: 'Para a Caverna da Caveira' },
  { em: 'armas', ingles: 'Bug Killer', faz: 'Dobra o dano em insetos e fura os de carapaça', serve: 'Para a Caverna da Caveira' },
  { em: 'armas', ingles: 'Artful', faz: 'O golpe especial volta na metade do tempo', serve: 'Para quem usa muito o botão direito' },
  { em: 'armas', ingles: 'Haymaker', faz: 'Mais fibra ao cortar mato, e às vezes feno', serve: 'Para quem cria animais' },
  { em: 'ferramentas', ingles: 'Efficient', faz: 'Não gasta energia', serve: 'As que gastam energia, varas também' },
  { em: 'ferramentas', ingles: 'Swift', faz: 'Trabalha mais rápido', serve: 'Machado, picareta, enxada e peneira' },
  { em: 'ferramentas', ingles: 'Powerful', faz: 'Cada golpe é mais forte', serve: 'Machado e picareta' },
  { em: 'ferramentas', ingles: 'Shaving', faz: 'As árvores dão mais madeira', serve: 'Machado' },
  { em: 'ferramentas', ingles: 'Reaching', faz: 'Pega uma área de 5 por 5', serve: 'Enxada, regador e peneira' },
  { em: 'ferramentas', ingles: 'Bottomless', faz: 'A água nunca acaba', serve: 'Regador' },
  { em: 'ferramentas', ingles: 'Archaeologist', faz: 'Dobra a chance de achar artefatos', serve: 'Enxada e peneira' },
  { em: 'ferramentas', ingles: 'Generous', faz: 'O que você desenterra pode vir em dobro', serve: 'Enxada e peneira' },
  { em: 'ferramentas', ingles: 'Fisher', faz: '1 em cada 10 vezes, a peneira também traz um peixe', serve: 'Peneira' },
  { em: 'ferramentas', ingles: 'Auto-Hook', faz: 'Fisga o peixe sozinha', serve: 'Varas' },
  { em: 'ferramentas', ingles: 'Master', faz: 'Mais 1 nível de pesca', serve: 'Varas' },
  { em: 'ferramentas', ingles: 'Preserving', faz: 'Metade das vezes, isca e equipamento não se gastam', serve: 'Varas' },
];

export const NOME_TIPO_ARMA: Record<TipoArma, string> = { espada: 'Espadas', adaga: 'Adagas', clava: 'Clavas', estilingue: 'Estilingues' };
export const JEITO: Record<TipoArma, string> = {
  espada: 'Equilibrada, acerta em arco. O golpe especial bloqueia e devolve o ataque.',
  adaga: 'Alcance curto e muito crítico. O golpe especial dá uma sequência de estocadas.',
  clava: 'A mais forte e a mais lenta. O golpe especial bate no chão e acerta tudo em volta.',
  estilingue: 'Atira de longe pedras e minérios que você leva. Quanto melhor o minério, maior o dano.',
};
export const NOME_GRUPO_ANEL: Record<GrupoAnel, string> = { ataque: 'Ataque', defesa: 'Defesa', cura: 'Cura', utilidade: 'Utilidade', luz: 'Luz' };
export const DUPLAS: { nome: string; aneis: [string, string]; motivo: string }[] = [
  { nome: 'Para juntar itens', aneis: ['burglar-s-ring', 'napalm-ring'], motivo: 'Uma explosão derruba o grupo, e cada monstro larga itens com mais frequência.' },
  { nome: 'Para descer com calma', aneis: ['iridium-band', 'crabshell-ring'], motivo: 'O de irídio junta luz, ímã e ataque. O de caranguejo segura as pancadas.' },
  { nome: 'Para não morrer', aneis: ['phoenix-ring', 'vampire-ring'], motivo: 'Um devolve vida a cada monstro vencido. O outro levanta você se der errado.' },
];
