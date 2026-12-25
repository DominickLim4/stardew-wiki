import ids from '../data/mundo/ids.json';

/** Save inventado, no formato do jogo, para testar o leitor sem usar o arquivo de ninguém. */
const par = (k: string, tk: string, v: string) => `<item><key><${tk}>${k}</${tk}></key><value>${v}</value></item>`;
const contas = (o: Record<string, number>, tk = 'string', tv = 'int') => Object.entries(o).map(([k, v]) => par(k, tk, `<${tv}>${v}</${tv}>`)).join('');
const lista = (t: string, xs: (string | number)[]) => xs.map((x) => `<${t}>${x}</${t}>`).join('');
const doIngles = (mapa: Record<string, string>, nome: string) => Object.keys(mapa).find((k) => mapa[k] === nome)!;

export interface Opcoes { antigo?: boolean; sorteado?: boolean; convidado?: boolean }
export function saveDeMentira({ antigo = false, sorteado = false, convidado = false }: Opcoes = {}) {
  const pre = antigo ? '' : '(O)', truta = doIngles(ids.peixes, 'Rainbow Trout'), pizza = doIngles(ids.pratos, 'Pizza'), chaveItem = antigo ? 'int' : 'string';
  const pessoa = (nome: string, extra: { cartas: string[]; nivel: number }) => `<name>${nome}</name><farmName>Vale &amp; Cia</farmName><items><Item xsi:nil="true" /><Item><name>Parsnip</name></Item></items>
    <questLog><Quest><name>isca</name></Quest></questLog>
    <farmingLevel>${extra.nivel}</farmingLevel><miningLevel>3</miningLevel><combatLevel>0</combatLevel><foragingLevel>12</foragingLevel><fishingLevel>1</fishingLevel>
    <hasRustyKey>${antigo && nome === 'Teste'}</hasRustyKey>
    <mailReceived>${lista('string', extra.cartas)}</mailReceived><eventsSeen>${lista('int', [2120303, 60])}</eventsSeen><secretNotesSeen>${lista('int', [1, 5, 1003])}</secretNotesSeen><achievements>${lista('int', [0, 5])}</achievements>
    <basicShipped>${contas({ '24': 12, '16': 1, '9999': 4 }, chaveItem)}</basicShipped>
    <fishCaught>${par(pre + truta, 'string', `<ArrayOfInt>${lista('int', [3, 40, 0])}</ArrayOfInt>`)}${par(pre + '153', 'string', `<ArrayOfInt>${lista('int', [2, 1, 0])}</ArrayOfInt>`)}</fishCaught>
    <recipesCooked>${contas({ [pizza]: 1 }, chaveItem)}</recipesCooked>
    <craftingRecipes>${contas({ Chest: 4, 'Wood Fence': 0, 'Wedding Ring': 1 })}</craftingRecipes>
    <friendshipData>${Object.entries({ Abigail: 2000, Robin: 2499, Linus: 2500 }).map(([k, v]) => par(k, 'string', `<Friendship><Points>${v}</Points><GiftsThisWeek>1</GiftsThisWeek></Friendship>`)).join('')}</friendshipData>
    <stats><Values>${contas({ Book_Marlon: 1, Book_Void: 0, mastery_1: 1 }, 'string', 'unsignedInt')}</Values><specificMonstersKilled>${contas({ 'Green Slime': 700, 'Frost Jelly': 299, Sludge: 1, Bat: 199, Duggy: 29, 'Magma Duggy': 1 })}</specificMonstersKilled></stats>`;
  const conjuntos: Record<string, [string, boolean[]]> = {
    // A ordem do jogo não é a do site: os dois primeiros foram entregues.
    'Pantry/0': ['Spring Crops/O 465 20/24 1 0 188 1 0 190 1 0 192 1 0/0', [true, true, false, false]],
    'Vault/23': ['2,500g/O 220 3/-1 2500 2500/4//2,500g', [true, false, false]], 'Vault/24': ['5,000g/O 369 30/-1 5000 5000/2//5,000g', [false, false, false]],
    ...(sorteado ? { 'Crafts Room/14': [`Sticky/O 495 30/92 500 0/2/1`, [true]] as [string, boolean[]] } : {}),
  };
  return `<?xml version="1.0" encoding="utf-8"?><SaveGame xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"><player>${pessoa('Teste', { cartas: ['CF_Mines', 'canReadJunimoText', ...(antigo ? [] : ['HasRustyKey'])], nivel: 4 })}</player>
  ${convidado ? `<farmhands><Farmer>${pessoa('Visita', { cartas: ['CF_Fish'], nivel: 10 })}</Farmer><Farmer><name></name></Farmer></farmhands>` : ''}
  <locations>
    <GameLocation xsi:type="Farm"><name>Farm</name><characters><NPC><name>Abigail</name></NPC></characters><objects><item><value><Object><buildingType>Gold Clock</buildingType></Object></value></item></objects><buildings><Building><buildingType>Earth Obelisk</buildingType><indoors xsi:nil="true" /></Building></buildings></GameLocation>
    <GameLocation xsi:type="LibraryMuseum"><museumPieces>${['96', '60'].map((id, i) => `<item><key><Vector2><X>${i}</X><Y>3</Y></Vector2></key><value><${chaveItem}>${id}</${chaveItem}></value></item>`).join('')}</museumPieces></GameLocation>
    <GameLocation xsi:type="CommunityCenter"><bundles>${Object.entries(conjuntos).map(([k, [, c]]) => par(k.split('/')[1]!, 'int', `<ArrayOfBoolean>${lista('boolean', c.map(String))}</ArrayOfBoolean>`)).join('')}</bundles></GameLocation>
  </locations>
  <currentSeason>fall</currentSeason><dayOfMonth>17</dayOfMonth><year>3</year><whichFarm>1</whichFarm><lostBooksFound>2</lostBooksFound><goldenWalnutsFound>9</goldenWalnutsFound>
  <collectedNutTracker>${lista('string', ['Bush_IslandEast_17_37', 'IslandSnakeRestored'])}</collectedNutTracker><limitedNutDrops>${contas({ VolcanoBarrel: 5, VolcanoMining: 4 })}</limitedNutDrops>
  <bundleData>${Object.entries(conjuntos).map(([k, [v]]) => par(k, 'string', `<string>${v}</string>`)).join('')}</bundleData></SaveGame>`;
}
