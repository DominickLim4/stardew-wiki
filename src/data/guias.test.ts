import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { CASA_ETAPAS, COMO_COMECA, COMODOS, PASSOS, QUARTOS } from './casamento';
import { moradores } from './dados';
import { ALCANCE, amuletos, aneis, armas, botas, CAMINHO, DUPLAS, ferramentas, forjar, GEMAS, outras, varas } from './equipamentos';
import { cabe, contas, FAZENDAS, lerPlano, levar, medidaDe, MODELOS, PECAS, protege, rega, semEfeito, type Plano } from './fazendas';
import gente from './mundo/gente.json';

const falta = (l: (string | null | undefined)[]) => l.filter((i) => !i || !existsSync(`public${i}`)), P = FAZENDAS.find((f) => f.id === 'padrao')!;

describe('equipamentos', () => {
  it('tem imagem para tudo e nenhum id repetido, para os links da busca', () => {
    const tudo = [...armas, ...botas, ...aneis, ...amuletos, ...varas, ...outras];
    expect(falta([...tudo.map((x) => x.imagem), ...ferramentas.flatMap((f) => f.niveis.slice(1).map((n) => n.imagem))])).toEqual([]);
    const ids = [...tudo, ...ferramentas].map((x) => x.id); expect(ids.filter((x, i) => ids.indexOf(x) !== i)).toEqual([]);
    expect(CAMINHO.every((c) => armas.some((a) => a.id === c.id))).toBe(true); expect(DUPLAS.flatMap((d) => d.aneis).filter((id) => !aneis.some((a) => a.id === id))).toEqual([]);
    expect(ALCANCE.map(([l, f]) => l * f)).toEqual([1, 3, 5, 9, 18]);
  });
  it('faz a conta da forja', () => {
    const lamina = armas.find((a) => a.id === 'infinity-blade')!;
    expect(forjar(lamina, [])).toMatchObject({ custo: 0, dano: [80, 100], efeitos: [] });
    expect(forjar(lamina, ['ruby', 'topaz', 'ruby'])).toMatchObject({ custo: 45, dano: [96, 120], defesa: lamina.defesa + 1, efeitos: ['20% a mais de dano', 'Mais 1 de defesa'] });
    expect(forjar(armas.find((a) => a.id === 'rusty-sword')!, ['ruby']).dano).toEqual([3, 6]); expect(GEMAS).toHaveLength(6);
  });
});

describe('casamento', () => {
  it('explica todos os eventos de cada par, com quarto e imagens', () => {
    const pares = [...moradores.filter((m) => m.casavel).map((m) => m.id), 'krobus']; expect(pares).toHaveLength(13); expect(Object.keys(COMO_COMECA).toSorted()).toEqual(pares.toSorted());
    for (const id of pares) { const contados = (gente as unknown as Record<string, { eventos: { coracoes: number }[] }>)[id]!.eventos.map((e) => e.coracoes); expect(contados.filter((c) => !COMO_COMECA[id]!.some(([n]) => n === c)), id).toEqual([]); }
    expect(falta([...pares.map((p) => QUARTOS[p]), ...PASSOS.map((p) => p.imagem), ...CASA_ETAPAS.map((c) => c.imagem), ...COMODOS.map((c) => c.imagem)])).toEqual([]); expect(COMODOS).toHaveLength(9);
  });
});

describe('planejador de fazenda', () => {
  it('molha o que cada aspersor molha no jogo', () => {
    expect(PECAS.slice(0, 3).map((p) => rega({ p: p.id, x: 10, y: 10 }).length)).toEqual([4, 8, 24]); expect(rega({ p: 'barn', x: 0, y: 0 })).toEqual([]);
  });
  it('protege o mesmo número de quadrados que o espantalho do jogo', () => {
    const conta = (p: string) => { let n = 0; for (let y = 0; y < 41; y++) for (let x = 0; x < 41; x++) if ((x !== 20 || y !== 20) && protege({ p, x: 20, y: 20 }, x, y)) n++; return n; };
    expect(conta('espantalho')).toBe(248); expect(protege({ p: 'espantalho-de-luxo', x: 20, y: 20 }, 36, 20)).toBe(true); expect(protege({ p: 'espantalho-de-luxo', x: 20, y: 20 }, 37, 20)).toBe(false);
  });
  it('não deixa um objeto sair do mapa nem ficar em cima de outro', () => {
    const celeiro = { p: 'barn', x: 10, y: 10 };
    expect(cabe([celeiro], [{ p: 'aspersor', x: 16, y: 13 }], P)).toBe('ocupado'); expect(cabe([celeiro], [{ p: 'aspersor', x: 17, y: 13 }], P)).toBe('ok'); expect(cabe([], [{ p: 'barn', x: 74, y: 10 }], P)).toBe('fora'); expect(cabe([], [{ p: 'silo', x: -1, y: 0 }], P)).toBe('fora');
  });
  it('conta canteiros sem repetir, tira o que tem objeto em cima e soma os custos', () => {
    const r = contas([{ p: 'aspersor-de-qualidade', x: 10, y: 10 }, { p: 'aspersor-de-qualidade', x: 12, y: 10 }, { p: 'espantalho', x: 9, y: 9 }], P);
    expect(r.canteiros).toHaveLength(12); expect(r.protegidos).toBe(12); expect(r.materiais.find((m) => m.nome === 'Barra de Ouro')!.quantidade).toBe(2);
    expect(contas([{ p: 'barn', x: 10, y: 10 }, { p: 'silo', x: 20, y: 10 }], P)).toMatchObject({ ouros: 6100, dias: 5, protegidos: 0, canteiros: [] });
  });
  it('avisa que o aspersor não funciona na areia da praia', () => {
    const plano: Plano = [{ p: 'aspersor', x: 60, y: 30 }, { p: 'aspersor', x: 30, y: 54 }], praia = FAZENDAS.find((f) => f.id === 'praia')!;
    expect(semEfeito(plano, 'praia')).toEqual([plano[0]]); expect(semEfeito(plano, 'padrao')).toEqual([]); expect(contas(plano, praia).canteiros).toHaveLength(4);
  });
  it('tem modelos que cabem, sem buraco e com tudo protegido', () => {
    for (const m of MODELOS) { const [w, h] = medidaDe(m.pecas); expect(cabe([], levar(m.pecas, 10, 10), P), m.id).toBe('ok'); expect(w <= 24 && h <= 17, m.id).toBe(true); const r = contas(levar(m.pecas, 10, 10), P); expect(r.protegidos, m.id).toBe(r.canteiros.length); }
    expect(contas(levar(MODELOS.find((m) => m.id === 'qualidade')!.pecas, 10, 10), P).canteiros).toHaveLength(71); expect(contas(levar(MODELOS.find((m) => m.id === 'iridio')!.pecas, 10, 10), P).canteiros).toHaveLength(142);
  });
  it('descarta plano guardado estragado', () => {
    expect(lerPlano('[{"p":"barn","x":1,"y":1},{"p":"barn","x":2,"y":2},{"p":"nada","x":1,"y":1},{"p":"silo","x":"1"},null]', P)).toEqual([{ p: 'barn', x: 1, y: 1 }]); expect(lerPlano('oi', P)).toEqual([]); expect(lerPlano(null, P)).toEqual([]);
  });
  it('tem as 8 fazendas com mapa e zonas dentro dele', () => {
    expect(FAZENDAS).toHaveLength(8); expect(falta([...FAZENDAS.flatMap((f) => [f.imagem, f.icone]), ...PECAS.map((p) => p.imagem)])).toEqual([]);
    for (const f of FAZENDAS) for (const z of f.zonas) { const [x, y, w, h] = z.area; expect(x >= 0 && y >= 0 && x + w <= f.largura && y + h <= f.altura, `${f.id} ${z.nome}`).toBe(true); }
  });
});
