/** Pedaço do save: um elemento, com o texto ou com os filhos. */
export interface No { nome: string; texto: string; filhos: No[] }

/** Partes enormes do save que não dizem nada sobre o progresso: são puladas para não pesar na memória. */
const PULAR = new Set(['items', 'Items', 'objects', 'Objects', 'terrainFeatures', 'largeTerrainFeatures', 'characters', 'Characters', 'furniture', 'resourceClumps', 'overlayObjects', 'debris', 'animals', 'Animals', 'questLog', 'hat', 'shirtItem', 'pantsItem', 'boots', 'leftRing', 'rightRing', 'projectiles', 'waterTiles', 'dialogueQuestionsAnswered']);
const TROCAS: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" };
const limpar = (t: string) => (t.includes('&') ? t.replace(/&(#x[\da-f]+|#\d+|\w+);/gi, (tudo, e: string) => (e[0] === '#' ? String.fromCodePoint(e[1] === 'x' || e[1] === 'X' ? parseInt(e.slice(2), 16) : Number(e.slice(1))) : TROCAS[e] ?? tudo)) : t);

export class SaveInvalido extends Error {}

/**
 * Leitor de XML só para o save do jogo, que é escrito por máquina e não tem CDATA nem DTD.
 * Existe para não montar na memória os milhões de objetos que o leitor do navegador montaria.
 */
export function lerXml(xml: string): No {
  const raiz: No = { nome: '', texto: '', filhos: [] }, pilha = [raiz];
  let i = 0, pulando = 0;
  for (;;) {
    const abre = xml.indexOf('<', i);
    if (abre < 0) break;
    if (xml.startsWith('<!--', abre)) { const fim = xml.indexOf('-->', abre); if (fim < 0) throw new SaveInvalido('cortado'); i = fim + 3; continue; }
    const fecha = xml.indexOf('>', abre);
    if (fecha < 0) throw new SaveInvalido('cortado');
    const c = xml[abre + 1];
    if (c === '/') {
      if (pulando) pulando--;
      else {
        const no = pilha.pop()!;
        if (!pilha.length || no.nome !== xml.slice(abre + 2, fecha).trim()) throw new SaveInvalido('estragado');
        if (!no.filhos.length) no.texto = limpar(xml.slice(i, abre));
      }
    } else if (c !== '?' && c !== '!') {
      const vazio = xml[fecha - 1] === '/';
      if (pulando) { if (!vazio) pulando++; } else {
        const nome = xml.slice(abre + 1, vazio ? fecha - 1 : fecha).split(/\s/, 1)[0]!;
        if (PULAR.has(nome)) { if (!vazio) pulando = 1; } else {
          const no: No = { nome, texto: '', filhos: [] };
          pilha.at(-1)!.filhos.push(no);
          if (!vazio) pilha.push(no);
        }
      }
    }
    i = fecha + 1;
  }
  if (pilha.length !== 1 || pulando) throw new SaveInvalido('cortado');
  return raiz;
}

export const filho = (no: No | undefined, nome: string) => no?.filhos.find((f) => f.nome === nome);
export const numero = (no: No | undefined) => Number(no?.texto) || 0;
export const textos = (no: No | undefined) => (no?.filhos ?? []).map((f) => f.texto);
/** Dicionário do jogo: <item><key><string>…</key><value><int>…</value></item>. */
export const dicionario = (no: No | undefined): [string, No][] => (no?.filhos ?? []).flatMap((item) => { const k = filho(item, 'key')?.filhos[0], v = filho(item, 'value')?.filhos[0]; return k && v ? [[k.texto, v] as [string, No]] : []; });
/** Todos os elementos com esse nome, em qualquer profundidade: o jogo mudou alguns de lugar entre as versões. */
export function todos(no: No, nome: string, achados: No[] = []): No[] {
  for (const f of no.filhos) { if (f.nome === nome) achados.push(f); else todos(f, nome, achados); }
  return achados;
}
