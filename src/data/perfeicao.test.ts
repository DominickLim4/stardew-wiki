import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { fichas } from './dados';
import dados from './mundo/perfeicao.json';
import { categoria, CATEGORIAS, FASES, pontos, porcento, soAgora, somar } from './perfeicao';
import { marcasDaPagina } from './tarefas';

const de = (id: string) => categoria(id)!, tarefas = CATEGORIAS.flatMap((c) => c.grupos.flatMap((g) => g.tarefas.map((t) => ({ c, t }))));
const tudo = Object.fromEntries(CATEGORIAS.map((c) => [c.id, c.validos])), nada = Object.fromEntries(CATEGORIAS.map((c) => [c.id, new Set<string>()]));

describe('perfeição', () => {
  it('soma 100% em 11 partes, com os totais que o jogo cobra', () => {
    expect(CATEGORIAS).toHaveLength(11); expect(CATEGORIAS.reduce((n, c) => n + c.peso, 0)).toBe(100);
    expect(CATEGORIAS.map((c) => c.total).toSorted((a, b) => a - b)).toEqual(Object.values(dados.pesos).map((p) => p.total).toSorted((a, b) => a - b));
    expect(Object.fromEntries(CATEGORIAS.map((c) => [c.id, c.total]))).toMatchObject({ envio: 154, peixes: 72, amizade: 34, cozinha: 81, fabricacao: 149, nozes: 130, monstros: 12, frutas: 7, obeliscos: 4, relogio: 1, niveis: 50 });
    expect(CATEGORIAS.every((c) => FASES.some((f) => f.id === c.fase))).toBe(true);
  });
  it('dá zero nas três partes de tudo ou nada até a última', () => {
    expect(CATEGORIAS.filter((c) => c.tudoOuNada).map((c) => c.id).toSorted()).toEqual(['frutas', 'monstros', 'relogio']);
    expect(pontos(de('monstros'), 11)).toBe(0); expect(pontos(de('monstros'), 12)).toBe(10); expect(pontos(de('frutas'), 6)).toBe(0); expect(pontos(de('obeliscos'), 1)).toBe(1);
  });
  it('conta o nível de fazendeiro de dois em dois, como o jogo', () => {
    expect(pontos(de('niveis'), 1)).toBe(0); expect(pontos(de('niveis'), 2)).toBeCloseTo(0.2); expect(pontos(de('niveis'), 49)).toBeCloseTo(4.8); expect(pontos(de('niveis'), 50)).toBe(5);
  });
  it('só mostra 100% com tudo pronto', () => {
    const cheio = CATEGORIAS.reduce((n, c) => n + pontos(c, somar(c, c.validos)), 0);
    expect(porcento(cheio)).toBe('100'); expect(porcento(99.96)).toBe('99,9'); expect(porcento(0)).toBe('0');
    expect(somar(de('nozes'), de('nozes').validos)).toBe(130);
  });
  it('não tem id repetido, imagem faltando nem link para página que não existe', () => {
    for (const c of CATEGORIAS) expect(c.validos.size, c.id).toBe(c.grupos.flatMap((g) => g.tarefas).length);
    expect([...new Set([...tarefas.map(({ t }) => t.imagem), ...CATEGORIAS.map((c) => c.imagem)])].filter((i) => !existsSync(`public${i}`))).toEqual([]);
    const itens = new Set(Object.values(fichas).map((f) => f.pagina));
    expect(tarefas.filter(({ c, t }) => c.id === 'envio' && (!t.pagina || (t.pagina.startsWith('/itens/') && !itens.has(t.pagina)))).map(({ t }) => t.nome)).toEqual([]);
    expect(tarefas.filter(({ t }) => !t.nota || /undefined|null/.test(t.nota)).map(({ t }) => t.nome)).toEqual([]);
  });
  it('deixa de fora o que o jogo não cobra', () => {
    const nomes = tarefas.map(({ t }) => t.ingles); expect(nomes).not.toContain('Legend II'); expect(nomes).not.toContain('Wedding Ring'); expect(nomes).toContain('Legend');
  });
  it('avisa só do que falta e depende da estação, o mais raro primeiro', () => {
    const verao = soAgora('verao', nada); expect(verao.length).toBeGreaterThan(20); expect(verao.every((x) => x.tarefa.estacoes!.includes('verao') && x.tarefa.estacoes!.length < 4)).toBe(true);
    expect(verao[0]!.tarefa.estacoes).toHaveLength(1); expect(verao.map((x) => x.tarefa.ingles)).not.toContain('Coral'); expect(soAgora('verao', tudo)).toEqual([]);
  });
  it('liga a página do item à lista certa', () => {
    expect(marcasDaPagina('/plantacoes/abobora').map((m) => m.lista)).toEqual(['envio']); expect(marcasDaPagina('/peixes/cioba').map((m) => m.lista)).toEqual(['peixes']);
    expect(marcasDaPagina('/receitas/pizza').map((m) => m.lista)).toEqual(['cozinha']); expect(marcasDaPagina('/animais/cabra')).toEqual([]);
  });
});
