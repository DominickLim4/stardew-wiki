import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { buscar, indice } from './busca';
import { diasDeColheita, faseNoDia, rendimento } from './cultivo';
import { alternar, ativos, completo, escolher, faltaNaEstacao, lerEstado, progresso, VAZIO } from './centro';
import { pratosCom } from './cozinha';
import { rendeNaEstacao } from './criacao';
import { animais, fabricacao, fichas, minerais, moradores, peixes, plantacoes, receitas, salas, tempoDeJogo } from './dados';
import { faixas, mordeAgora } from './pesca';
import { usosDe } from './usos';

const planta = (ingles: string) => plantacoes.find((p) => p.ingles === ingles)!;
const peixe = (ingles: string) => peixes.find((p) => p.ingles === ingles)!;

describe('cultivo', () => {
  it('planta que rebrota rende até o fim da estação com uma semente só', () => {
    expect(diasDeColheita(planta('Blueberry'), 1)).toEqual([14, 18, 22, 26]);
    // 4 colheitas x 3 mirtilos x 50 - 80 da semente
    expect(rendimento(planta('Blueberry'), 1)).toMatchObject({ sementes: 1, receita: 600, lucro: 520 });
  });
  it('planta comum é replantada a cada colheita e paga cada semente', () => {
    expect(diasDeColheita(planta('Parsnip'), 1)).toEqual([5, 9, 13, 17, 21, 25]);
    expect(rendimento(planta('Parsnip'), 1).lucro).toBe(6 * 35 - 6 * 20);
  });
  it('avisa quando não dá mais tempo de colher', () => {
    expect(diasDeColheita(planta('Pumpkin'), 16)).toEqual([]);
    expect(diasDeColheita(planta('Pumpkin'), 15)).toEqual([28]);
  });
  it('mostra a fase certa em cada dia', () => {
    const p = planta('Parsnip');
    expect([1, 2, 3, 4, 5, 6].map((d) => faseNoDia(p, d))).toEqual([0, 1, 2, 3, p.pronta, 1]);
    const m = planta('Blueberry');
    expect(faseNoDia(m, 14)).toBe(m.pronta);
    expect(faseNoDia(m, 15)).toBe(m.fases.length - 1);
    expect(faseNoDia(m, 18)).toBe(m.pronta);
  });
});

describe('pesca', () => {
  it('entende horários que passam da meia-noite e com duas faixas', () => {
    expect(faixas('18h às 2h')).toEqual([[18, 26]]);
    expect(faixas('6h às 0h')).toEqual([[6, 24]]);
    expect(faixas('6h às 11h e 19h às 2h')).toEqual([[6, 11], [19, 26]]);
  });
  it('considera estação, clima e hora', () => {
    const baiacu = peixe('Pufferfish');
    expect(mordeAgora(baiacu, { estacao: 'verao', hora: 13, chuva: false })).toBe(true);
    expect(mordeAgora(baiacu, { estacao: 'verao', hora: 13, chuva: true })).toBe(false);
    expect(mordeAgora(baiacu, { estacao: 'verao', hora: 16, chuva: false })).toBe(false);
    expect(mordeAgora(baiacu, { estacao: 'outono', hora: 13, chuva: false })).toBe(false);
  });
});

describe('busca', () => {
  it('ignora acento e aceita português ou inglês', () => {
    expect(buscar('melao')[0]?.nome).toBe('Melão');
    expect(buscar('parsnip')[0]?.nome).toBe('Chirívia');
    expect(buscar('ABIGAIL')[0]?.nome).toBe('Abigail');
  });
  it('cruza tipo, lugar e estação', () => {
    expect(buscar('peixe inverno', 99).every((r) => r.tipo === 'Peixe')).toBe(true);
    expect(buscar('presente abigail')[0]?.nome).toBe('Abigail');
  });
  it('não inventa resultado', () => {
    expect(buscar('xyzabc')).toEqual([]);
    expect(buscar('   ')).toEqual([]);
  });
});

const conjunto = (ingles: string, sorteado = false) => salas.flatMap((s) => s.conjuntos).find((c) => c.ingles === ingles && c.sorteado === sorteado)!;
const sala = (id: string) => salas.find((s) => s.id === id)!;

describe('centro comunitário', () => {
  it('tem os 30 conjuntos do jogo nos dois modos', () => {
    expect(progresso(VAZIO)).toEqual({ prontos: 0, total: 30 });
    expect(progresso({ ...VAZIO, modo: 'sorteado' }).total).toBe(30);
  });
  it('fecha o conjunto quando chega no número pedido e não aceita mais', () => {
    const c = conjunto('Crab Pot Bundle');
    let e = VAZIO;
    for (const i of [0, 1, 2, 3]) e = alternar(e, c, i);
    expect(completo(e, c)).toBe(false);
    e = alternar(e, c, 9);
    expect(completo(e, c)).toBe(true);
    expect(alternar(e, c, 5)).toBe(e);
    expect(completo(alternar(e, c, 9), c)).toBe(false);
  });
  it('usa as quantidades do jogo onde o pacote erra', () => {
    expect(conjunto('Construction Bundle')).toMatchObject({ precisa: 4, itens: [{ item: 'wood', quantidade: 99 }, { item: 'wood' }, { item: 'stone' }, { item: 'hardwood', quantidade: 10 }] });
    expect(conjunto('Quality Crops Bundle').precisa).toBe(3);
  });
  it('avisa o que só dá para pegar na estação e esquece o que já foi entregue', () => {
    const c = conjunto('Spring Foraging Bundle'), primavera = faltaNaEstacao(VAZIO, 'primavera');
    expect(primavera[0]!.soAgora).toBe(true);
    expect(primavera.some((f) => f.chave === 'leek')).toBe(true);
    expect(faltaNaEstacao(VAZIO, 'verao').some((f) => f.chave === 'leek')).toBe(false);
    expect(faltaNaEstacao(alternar(VAZIO, c, 2), 'primavera').some((f) => f.chave === 'leek')).toBe(false);
  });
  it('troca só o conjunto da mesma vaga, e respeita o limite das salas livres', () => {
    const base = { ...VAZIO, modo: 'sorteado' as const }, copa = sala('copa'), mural = sala('mural');
    const e = escolher(base, copa, conjunto("Brewer's Bundle", true).id);
    expect(ativos(copa, e).map((c) => c.ingles)).toContain("Brewer's Bundle");
    expect(ativos(copa, e).map((c) => c.ingles)).not.toContain('Artisan Bundle');
    expect(ativos(copa, e)).toHaveLength(6);
    const natal = conjunto('Winter Star Bundle', true).id;
    expect(ativos(mural, escolher(base, mural, natal)).map((c) => c.id)).not.toContain(natal);
  });
  it('descarta dado salvo estragado', () => {
    expect(lerEstado('{oi')).toBe(VAZIO);
    expect(lerEstado('null')).toBe(VAZIO);
    expect(lerEstado(JSON.stringify({ modo: 'x', entregues: { nada: [1], [conjunto('Fodder Bundle').id]: [0, 0, 99, 'a'] } }))).toEqual({ modo: 'padrao', entregues: { [conjunto('Fodder Bundle').id]: [0] }, escolhidos: {} });
  });
});

describe('cozinha, oficina e animais', () => {
  it('mostra primeiro o que já dá para cozinhar', () => {
    const lista = pratosCom(new Set(['tomato', 'wheat-flour', 'cheese']));
    expect(lista.filter((p) => !p.falta.length).map((p) => p.receita.ingles).sort()).toEqual(['Bread', 'Pizza', 'Spaghetti']);
    expect(lista.findIndex((p) => p.falta.length > 0)).toBe(3);
    expect(pratosCom(new Set())).toEqual([]);
  });
  it('acha onde um item é usado, contando os grupos', () => {
    expect(usosDe('Egg').receitas.map((r) => r.ingles)).toContain('Fried Egg');
    expect(usosDe('Truffle').conjuntos.map((c) => c.ingles)).toEqual(["Chef's Bundle"]);
    expect(usosDe('Parsnip').fabricacao).toEqual([]);
  });
  it('calcula o rendimento de um animal', () => {
    const cabra = animais.find((a) => a.ingles === 'Goat')!;
    expect(rendeNaEstacao(cabra, 2, false)).toMatchObject({ coletas: 14, unidades: 28, total: 28 * 225 });
    expect(rendeNaEstacao(cabra, 1, true)!.total).toBe(14 * 400);
    expect(rendeNaEstacao(animais.find((a) => a.ingles === 'Cat')!, 1, false)).toBeNull();
    expect(animais.find((a) => a.ingles === 'White Chicken')!.preco).toBe(800);
  });
  it('escreve o tempo das máquinas', () => {
    expect([50, 180, 200, 1750, 10000].map(tempoDeJogo)).toEqual(['50 min', '3h', '3h20', '1 dia', '6 dias']);
  });
});

describe('dados importados', () => {
  it('têm caminho único e imagem no disco', () => {
    expect(new Set(indice.map((r) => r.caminho)).size).toBe(indice.length);
    const imagens = [...indice.map((r) => r.imagem), ...plantacoes.flatMap((p) => [...p.fases, p.semente]), ...moradores.flatMap((m) => m.ama.flatMap((a) => a.imagem ?? []))];
    expect(imagens.filter((i) => !existsSync(`public${i}`))).toEqual([]);
    const citadas = [...Object.values(fichas).map((f) => f.imagem), ...animais.flatMap((a) => [...a.variantes, ...a.casas.map((c) => c.imagem)]), ...salas.flatMap((s) => s.conjuntos.map((c) => c.imagem))];
    expect(citadas.filter((i) => i && !existsSync(`public${i}`))).toEqual([]);
    expect(minerais.length + moradores.length + peixes.length + plantacoes.length).toBeLessThan(indice.length);
  });
  it('só apontam para itens e páginas que existem', () => {
    const chaves = [...receitas, ...fabricacao].flatMap((r) => r.ingredientes.map((i) => i.item)).concat(salas.flatMap((s) => s.conjuntos.flatMap((c) => c.itens.map((i) => i.item))));
    expect(chaves.filter((k) => !fichas[k])).toEqual([]);
    const caminhos = new Set(indice.map((r) => r.caminho));
    const links = [...Object.values(fichas).flatMap((f) => [f.pagina, f.de?.pagina]), ...moradores.flatMap((m) => m.ama.map((a) => a.pagina))].filter((p) => p != null);
    expect(links.filter((p) => !caminhos.has(p))).toEqual([]);
  });
});
