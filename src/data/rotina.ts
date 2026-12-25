import type { DiaSemana, IdMapa } from './tiposMundo';
import type { IdEstacao } from './tipos';

/** Condições do dia. A chuva de verdade é sorteada pelo jogo; aqui a pessoa escolhe. */
export interface Dia { estacao: IdEstacao; dia: number; chuva: boolean }
export interface Passo { minutos: number; lugar: string; x: number; y: number }

const JOGO: Record<IdEstacao, string> = { primavera: 'spring', verao: 'summer', outono: 'fall', inverno: 'winter' };
const SEMANA = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
export const DIAS_SEMANA: { id: DiaSemana; nome: string; curto: string }[] = [
  { id: 'seg', nome: 'segunda', curto: 'Seg' }, { id: 'ter', nome: 'terça', curto: 'Ter' }, { id: 'qua', nome: 'quarta', curto: 'Qua' }, { id: 'qui', nome: 'quinta', curto: 'Qui' },
  { id: 'sex', nome: 'sexta', curto: 'Sex' }, { id: 'sab', nome: 'sábado', curto: 'Sáb' }, { id: 'dom', nome: 'domingo', curto: 'Dom' },
];
/** Todo mês começa numa segunda. */
export const diaDaSemana = (dia: number) => DIAS_SEMANA[(dia - 1) % 7]!;
export const horaTexto = (minutos: number) => { const h = Math.floor(minutos / 60) % 24, m = minutos % 60; return `${h}h${m ? String(m).padStart(2, '0') : ''}`; };

/** Chaves na ordem em que o jogo procura, para quem ainda tem pouca amizade. */
export function chavesDoDia({ estacao, dia, chuva }: Dia): string[] {
  const e = JOGO[estacao], s = SEMANA[(dia - 1) % 7]!;
  const especial = estacao === 'inverno' && (dia === 12 || dia === 13) ? ['SquidFest'] : estacao === 'verao' && (dia === 20 || dia === 21) ? ['TroutDerby'] : [];
  // Na neve do inverno e na chuva o jogo trata diferente: neve não muda a rotina.
  return [...especial, `${e}_${dia}`, String(dia), ...(chuva && estacao !== 'inverno' ? ['rain'] : []), `${e}_${s}`, s, e, `spring_${s}`, 'spring', 'default'];
}

function ler(rotina: Record<string, string>, chave: string, dia: Dia, voltas: number): Passo[] {
  const roteiro = rotina[chave];
  if (!roteiro || voltas > 6) return [];
  const partes = roteiro.split('/'), ir = (para: string) => {
    const alvo = para === 'season' ? JOGO[dia.estacao] : para;
    return ler(rotina, alvo in rotina ? alvo : 'spring', dia, voltas + 1);
  };
  // NOT friendship: vale para quem ainda não passou desses corações, que é o nosso caso.
  let i = partes[0]!.startsWith('NOT ') ? 1 : 0;
  // MAIL: sem o evento, o jogo segue o GOTO logo depois.
  if (partes[i]?.startsWith('MAIL ')) i++;
  if (partes[i]?.startsWith('GOTO ')) return ir(partes[i]!.slice(5));
  const passos: Passo[] = [];
  let ultimo: Passo | null = null;
  for (const parte of partes.slice(i)) {
    const m = /^a?(\d+) ([A-Za-z_]+)(?: (\d+) (\d+))?/.exec(parte);
    if (!m) continue;
    const t = Number(m[1]);
    ultimo = { minutos: Math.max(360, Math.floor(t / 100) * 60 + (t % 100)), lugar: m[2]!, x: Number(m[3] ?? 0), y: Number(m[4] ?? 0) };
    passos.push(ultimo);
  }
  return passos;
}
export function rotinaDoDia(rotina: Record<string, string> | null, dia: Dia): Passo[] {
  if (!rotina) return [];
  const chave = chavesDoDia(dia).find((c) => c in rotina);
  return chave ? ler(rotina, chave, dia, 0) : [];
}

/** Onde a pessoa está numa hora. Antes do primeiro passo, ainda está em casa. */
export const passoNaHora = (passos: Passo[], minutos: number): Passo | null => passos.findLast((p) => p.minutos <= minutos) ?? null;

/** Nome de cada lugar do jogo e, quando existe, o prédio do mapa em que ele fica. */
export const LUGARES: Record<string, { nome: string; local?: string; mapa?: IdMapa }> = {
  Town: { nome: 'Vila', mapa: 'vila' }, Mountain: { nome: 'Montanha', mapa: 'montanha' }, Forest: { nome: 'Floresta', mapa: 'floresta' }, Beach: { nome: 'Praia', mapa: 'praia' },
  SeedShop: { nome: 'Armazém do Pierre', local: 'armazem' }, Sunroom: { nome: 'Estufa da Caroline', local: 'armazem' }, Hospital: { nome: 'Clínica', local: 'clinica' }, HarveyRoom: { nome: 'Quarto do Harvey', local: 'clinica' },
  Saloon: { nome: 'Saloon Stardrop', local: 'saloon' }, ArchaeologyHouse: { nome: 'Museu e biblioteca', local: 'museu' }, JoshHouse: { nome: 'Rua do Rio, 1', local: 'casa-mullner' }, HaleyHouse: { nome: 'Alameda do Salgueiro, 2', local: 'casa-haley' },
  SamHouse: { nome: 'Alameda do Salgueiro, 1', local: 'casa-jodi' }, Trailer: { nome: 'Trailer', local: 'trailer' }, ManorHouse: { nome: 'Casa do prefeito', local: 'casa-lewis' }, Blacksmith: { nome: 'Ferraria', local: 'ferraria' },
  JojaMart: { nome: 'JojaMart', local: 'joja' }, CommunityCenter: { nome: 'Centro Comunitário', local: 'centro' }, ScienceHouse: { nome: 'Casa da Robin', local: 'carpintaria' }, SebastianRoom: { nome: 'Porão da casa da Robin', local: 'carpintaria' },
  Tent: { nome: 'Barraca do Linus', local: 'barraca' }, LeoTreeHouse: { nome: 'Casa na árvore', local: 'arvore-leo' }, AnimalShop: { nome: 'Rancho da Marnie', local: 'rancho' }, LeahHouse: { nome: 'Chalé da Leah', local: 'chale' },
  ElliottHouse: { nome: 'Cabana do Elliott', local: 'cabana' }, FishShop: { nome: 'Peixaria do Willy', local: 'peixaria' }, SandyHouse: { nome: 'Oásis, no deserto' }, Desert: { nome: 'Deserto de Calico' }, Railroad: { nome: 'Ferrovia' }, BusStop: { nome: 'Ponto de ônibus' },
  BathHouse_MensLocker: { nome: 'Casa de banho' }, BathHouse_Entry: { nome: 'Casa de banho' }, IslandHut: { nome: 'Cabana na Ilha Gengibre' }, IslandEast: { nome: 'Selva da Ilha Gengibre' }, IslandSouth: { nome: 'Praia da Ilha Gengibre' }, IslandNorth: { nome: 'Norte da Ilha Gengibre' }, IslandShrine: { nome: 'Santuário da Ilha Gengibre' }, bed: { nome: 'Em casa, dormindo' },
};
/** Referências para dizer onde a pessoa está ao ar livre, em ladrilhos do jogo. */
const MARCOS: Partial<Record<IdMapa, [string, number, number][]>> = {
  vila: [['na praça', 29, 66], ['perto da fonte', 26, 27], ['no parquinho', 19, 14], ['no cemitério', 47, 88], ['na frente do Centro Comunitário', 52, 22], ['na frente do armazém', 43, 57], ['na frente do Saloon', 44, 72], ['perto do rio', 82, 78], ['perto do JojaMart', 95, 52], ['perto do museu', 100, 92], ['perto da ferraria', 94, 82], ['na Alameda do Salgueiro', 16, 91], ['perto da ponte da praia', 54, 103], ['no canteiro da casa do prefeito', 62, 88], ['perto do trailer', 72, 70], ['ao lado da casa do Alex', 60, 64], ['no caminho da montanha', 80, 8], ['no pomar', 98, 69]],
  floresta: [['no cais do lago', 34, 24], ['perto do rancho da Marnie', 90, 19], ['perto do chalé da Leah', 104, 34], ['à beira do rio', 72, 50], ['perto da torre', 6, 30], ['no sul da floresta', 82, 90]],
  montanha: [['na frente da casa da Robin', 14, 27], ['perto da barraca do Linus', 29, 9], ['à beira do lago', 46, 22], ['perto das minas', 54, 8], ['perto da Guilda', 76, 11]],
  praia: [['no píer', 28, 36], ['na areia', 26, 16], ['perto da cabana do Elliott', 49, 13], ['nas poças da maré', 75, 18], ['no píer da esquerda', 12, 36]],
};
export function descrever(p: Passo): string {
  const l = LUGARES[p.lugar];
  if (!l) return p.lugar;
  const marcos = l.mapa && MARCOS[l.mapa];
  if (!marcos) return l.nome;
  const perto = marcos.reduce((a, b) => ((b[1] - p.x) ** 2 + (b[2] - p.y) ** 2 < (a[1] - p.x) ** 2 + (a[2] - p.y) ** 2 ? b : a));
  return `${l.nome}, ${perto[0]}`;
}
