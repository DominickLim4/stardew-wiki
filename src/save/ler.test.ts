import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { ativos, lerEstado, progresso, VAZIO } from '../data/centro';
import { salas } from '../data/dados';
import { juntar, juntarCentro } from './juntar';
import { lerSave } from './ler';
import { LISTAS } from './listas';
import { saveDeMentira } from './saveDeMentira';
import { lerXml, SaveInvalido } from './xml';

const motivo = (f: () => unknown) => { try { f(); } catch (e) { return e instanceof SaveInvalido ? e.message : `outro erro: ${e}`; } return 'passou'; };

describe('leitor de save', () => {
  it('lê o cabeçalho e as listas da pessoa', () => {
    const s = lerSave(saveDeMentira()), m = s.pessoas[0]!.marcas;
    expect([s.fazenda, s.estacao, s.dia, s.ano, s.nozesNoJogo, s.pessoas.length]).toEqual(['Vale & Cia', 'outono', 17, 3, 9, 1]);
    expect(m['envio']).toHaveLength(2); expect(m['peixes']).toEqual(['algas-verdes', 'truta-arco-iris']); expect(m['cozinha']).toEqual(['pizza']);
    expect(m['fabricacao']).toHaveLength(1);
    expect(m['amizade']!.toSorted()).toEqual(['abigail', 'linus']);
    expect(m['niveis']!.filter((n) => n.startsWith('cultivo'))).toHaveLength(4); expect(m['niveis']).toHaveLength(4 + 3 + 10 + 1);
    expect(m['metas']!.toSorted()).toEqual(['Duggy', 'Slimes']);
    expect(m['frutas-estrela']).toEqual(['CF_Mines']); expect(m['notas']).toEqual(['1', '5', '1003']); expect(m['conquistas']).toEqual(['0', '5']);
    expect(m['livros']!.toSorted()).toEqual(['bear-s-knowledge', 'forest-magic', 'mapping-cave-systems', 'perdido-1', 'perdido-2', 'rusty-key']);
    expect(m['museu']).toHaveLength(2); expect(m['obeliscos']).toEqual(['earth-obelisk']); expect(m['relogio']).toEqual([]);
    expect(m['nozes']!.toSorted()).toEqual(['Bush_IslandEast_17_37', 'IslandSnakeRestored', 'VolcanoBarrel']);
  });
  it('dá o mesmo resultado com o formato antigo, sem (O) e com a chave em campo próprio', () => {
    expect(lerSave(saveDeMentira({ antigo: true })).pessoas).toEqual(lerSave(saveDeMentira()).pessoas);
  });
  it('só devolve ids que as listas do site reconhecem', () => {
    const m = lerSave(saveDeMentira()).pessoas[0]!.marcas;
    expect(Object.keys(m).toSorted()).toEqual(LISTAS.map((l) => l.lista).toSorted());
    for (const l of LISTAS) expect(m[l.lista]!.filter((x) => !l.validos.has(x)), l.lista).toEqual([]);
    expect(LISTAS.filter((l) => !existsSync(`public${l.imagem}`))).toEqual([]);
  });
  it('soma sem apagar o que já estava marcado, ou troca pelo que o save diz', () => {
    expect(juntar(['a', 'b'], ['b', 'c'], 'somar')).toEqual(['a', 'b', 'c']); expect(juntar(['a', 'b'], ['b', 'c'], 'trocar')).toEqual(['b', 'c']);
    const { centro } = lerSave(saveDeMentira()), antes = { ...VAZIO, entregues: { 'vault-24': [0], 'pantry-0': [0, 1, 2] } }, soma = juntarCentro(antes, centro!, 'somar');
    expect(Object.keys(soma.entregues).toSorted()).toEqual(['pantry-0', 'vault-23', 'vault-24']); expect(soma.entregues['pantry-0']!.length).toBeLessThanOrEqual(4);
    expect(juntarCentro(antes, centro!, 'trocar')).toEqual(centro);
  });
  it('acha as posições do Centro Comunitário pelo item, não pela ordem', () => {
    const { centro } = lerSave(saveDeMentira()), c = salas.flatMap((s) => s.conjuntos).find((x) => x.ingles === 'Spring Crops Bundle' && !x.sorteado)!;
    expect(centro!.modo).toBe('padrao'); expect(centro!.entregues[c.id]!.map((i) => c.itens[i]!.item).toSorted()).toEqual(['green-bean', 'parsnip']);
    expect(centro!.entregues['vault-23']).toEqual([0]); expect(centro!.entregues['vault-24']).toBeUndefined(); expect(progresso(centro!).prontos).toBe(1);
    expect(lerEstado(JSON.stringify(centro))).toEqual(centro);
  });
  it('reconhece conjuntos sorteados', () => {
    const { centro } = lerSave(saveDeMentira({ sorteado: true }));
    expect(centro!.modo).toBe('sorteado'); expect(ativos(salas.find((s) => s.id === 'artesanato')!, centro!).map((c) => c.ingles)).toEqual(['Sticky Bundle']);
    expect(ativos(salas.find((s) => s.id === 'copa')!, centro!).map((c) => c.id)).toEqual(['pantry-0-remix']); expect(centro!.entregues['pantry-0-remix']).toHaveLength(2);
    expect(progresso(centro!).prontos).toBe(2);
  });
  it('separa as pessoas de um jogo em grupo', () => {
    const { pessoas } = lerSave(saveDeMentira({ convidado: true }));
    expect(pessoas.map((p) => p.nome)).toEqual(['Teste', 'Visita']); expect(pessoas[1]!.marcas['frutas-estrela']).toEqual(['CF_Fish']); expect(pessoas[1]!.marcas['museu']).toHaveLength(2);
    // A chave dos esgotos é do dono da fazenda e vale para todo mundo.
    expect(pessoas[1]!.marcas['livros']).toContain('rusty-key');
  });
  it('explica por que um arquivo não serve', () => {
    expect(motivo(() => lerSave('oi'))).toBe('outro'); expect(motivo(() => lerSave('<?xml version="1.0"?><Farmer><name>a</name></Farmer>'))).toBe('resumo');
    expect(motivo(() => lerSave(saveDeMentira().slice(0, 4000)))).toBe('cortado'); expect(motivo(() => lerXml('<a><b></a></b>'))).toBe('estragado'); expect(motivo(() => lerSave(''))).toBe('outro');
  });
  it('aguenta um save do tamanho de verdade sem demorar', () => {
    const enchimento = '<item><key><Vector2><X>1</X><Y>2</Y></Vector2></key><value><TerrainFeature><crop><phase>1</phase></crop></TerrainFeature></value></item>'.repeat(90_000);
    const grande = saveDeMentira().replace('<buildings>', `<terrainFeatures>${enchimento}</terrainFeatures><buildings>`), antes = performance.now();
    expect(grande.length).toBeGreaterThan(11_000_000); expect(lerSave(grande).pessoas[0]!.marcas['obeliscos']).toEqual(['earth-obelisk']); expect(performance.now() - antes).toBeLessThan(3000);
  });
});
