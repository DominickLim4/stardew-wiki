import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { lerMarcados } from '../nucleo/marcados';
import { buscar, indice } from './busca';
import { indiceMundo } from './buscaMundo';
import { minerais, moradores } from './dados';
import { pinos, REGIOES, somar, terreno } from './ilha';
import { casaDe, LOCAIS, localDe, situacao } from './locais';
import { faltaPara, PECAS, premioPronto } from './museu';
import conquistas from './mundo/conquistas.json';
import dadosGente from './mundo/gente.json';
import ilha from './mundo/ilha.json';
import missoes from './mundo/missoes.json';
import monstros from './mundo/monstros.json';
import museu from './mundo/museu.json';
import notas from './mundo/notas.json';
import vila from './mundo/vila.json';
import { chavesDoDia, descrever, diaDaSemana, horaTexto, LUGARES, passoNaHora, rotinaDoDia, type Dia } from './rotina';
import type { Gente, Noz, PremioMuseu } from './tiposMundo';

const GENTE = dadosGente as unknown as Record<string, Gente>, NOZES = ilha.nozes as Noz[];
const dia = (d: Partial<Dia> = {}): Dia => ({ estacao: 'primavera', dia: 1, chuva: false, ...d });

describe('rotina dos moradores', () => {
  it('escolhe a chave na ordem do jogo: data, chuva, dia da semana, estação', () => {
    const r = { spring_4: '900 Town 1 1', rain: '1000 Saloon 1 1', spring_Thu: '1100 Beach 1 1', Fri: '1200 Forest 1 1', spring: '1300 Mountain 1 1' };
    expect(rotinaDoDia(r, dia({ dia: 4, chuva: true }))[0]!.lugar).toBe('Town');
    expect(rotinaDoDia(r, dia({ dia: 11, chuva: true }))[0]!.lugar).toBe('Saloon');
    expect(rotinaDoDia(r, dia({ dia: 11 }))[0]!.lugar).toBe('Beach');
    expect(rotinaDoDia(r, dia({ dia: 5 }))[0]!.lugar).toBe('Forest');
    expect(rotinaDoDia(r, dia({ dia: 1 }))[0]!.lugar).toBe('Mountain');
    expect(rotinaDoDia(r, dia({ estacao: 'outono', dia: 1 }))[0]!.lugar).toBe('Mountain');
  });
  it('segue GOTO, ignora condição de amizade e não entra em laço', () => {
    expect(rotinaDoDia({ Mon: 'GOTO spring', spring: '630 Town 2 3 0' }, dia())).toEqual([{ minutos: 390, lugar: 'Town', x: 2, y: 3 }]);
    expect(rotinaDoDia({ Mon: 'NOT friendship Sam 6/800 Beach 1 1/1700 Town 1 1', spring: '900 Town 1 1' }, dia())).toHaveLength(2);
    expect(rotinaDoDia({ Mon: 'GOTO Mon' }, dia())).toEqual([]);
  });
  it('neve não conta como chuva e o dia vai até as 2h', () => {
    expect(chavesDoDia(dia({ estacao: 'inverno', chuva: true }))).not.toContain('rain');
    expect([diaDaSemana(1).id, diaDaSemana(14).id, diaDaSemana(26).id]).toEqual(['seg', 'dom', 'sex']);
    expect([horaTexto(390), horaTexto(1440), horaTexto(1560)]).toEqual(['6h30', '0h', '2h']);
    const p = rotinaDoDia({ spring: '900 Town 1 1/1200 Beach 1 1' }, dia());
    expect([passoNaHora(p, 500), passoNaHora(p, 719)?.lugar, passoNaHora(p, 720)?.lugar]).toEqual([null, 'Town', 'Beach']);
  });
  it('todo morador tem história, e todo passo de todo dia do ano leva a um lugar com nome', () => {
    for (const m of moradores) expect(GENTE[m.id]?.abre.length, m.nome).toBeGreaterThan(40);
    const semNome = new Set<string>(), foraDoMapa = new Set<string>(), sem = new Set<string>();
    for (const [id, g] of Object.entries(GENTE)) for (const roteiro of [g.rotina, g.depois ?? null]) if (roteiro) for (const estacao of ['primavera', 'verao', 'outono', 'inverno'] as const) for (let d = 1; d <= 28; d++) for (const chuva of [false, true]) {
      const passos = rotinaDoDia(roteiro, { estacao, dia: d, chuva });
      if (!passos.length) sem.add(id);
      for (const p of passos) {
        const l = LUGARES[p.lugar];
        if (!l) semNome.add(p.lugar); else if (l.local && !localDe(l.local)) semNome.add(l.local);
        if (l?.mapa) { const m = vila.mapas[l.mapa]; if (p.x < 0 || p.y < 0 || p.x > m.largura || p.y > m.altura) foraDoMapa.add(`${id} ${p.lugar} ${p.x},${p.y}`); }
        expect(descrever(p)).toBeTruthy();
      }
    }
    expect([...semNome]).toEqual([]); expect([...foraDoMapa]).toEqual([]); expect([...sem]).toEqual([]);
  });
});

describe('mapa da vila', () => {
  it('cada prédio tem moradores, loja, imagem e área que existem', () => {
    expect(new Set(LOCAIS.map((l) => l.id)).size).toBe(LOCAIS.length);
    for (const l of LOCAIS) {
      const m = vila.mapas[l.mapa], [x, y, w, h] = l.area;
      expect(x >= 0 && y >= 0 && x + w <= m.largura + 0.5 && y + h <= m.altura + 0.5, l.nome).toBe(true);
      for (const id of l.moradores) expect(moradores.some((k) => k.id === id), id).toBe(true);
      if (l.loja) expect(vila.lojas, l.loja).toHaveProperty(l.loja);
      if (l.casa) expect(existsSync(`public${(vila.casas as Record<string, string>)[l.casa]}`), l.casa).toBe(true);
    }
    expect(moradores.filter((m) => !casaDe(m.id)).map((m) => m.nome)).toEqual(['Sandy']);
  });
  it('sabe quando o armazém está aberto', () => {
    const a = localDe('armazem')!;
    expect(situacao(a, 540, 'seg')).toMatchObject({ aberto: true });
    expect(situacao(a, 1020, 'seg')).toMatchObject({ aberto: false });
    expect(situacao(a, 600, 'qua')).toMatchObject({ aberto: false, texto: 'Fechado hoje' });
  });
  it('o Pierre muda as sementes com a estação e não vende nenhuma de estação no inverno', () => {
    const de = (e: string) => vila.lojas.pierre.filter((p) => (p.estacoes as string[] | null)?.includes(e)).map((p) => p.ingles);
    expect(de('primavera')).toContain('Parsnip Seeds'); expect(de('verao')).toContain('Melon Seeds'); expect(de('outono')).toContain('Pumpkin Seeds'); expect(de('inverno')).toEqual([]);
  });
});

describe('Ilha Gengibre', () => {
  it('tem as 130 nozes, com ids únicos e posição dentro do mapa', () => {
    expect(somar(NOZES)).toBe(130); expect(new Set(NOZES.map((n) => n.id)).size).toBe(NOZES.length);
    for (const n of NOZES) if (n.x !== null) { const r = REGIOES.find((x) => x.id === n.regiao)!; expect(n.x < r.largura && n.y! < r.altura, n.id).toBe(true); }
  });
  it('não desenha água embaixo de noz com posição exata', () => {
    const molhadas = NOZES.filter((n) => n.x !== null && !n.aprox && ['mar', 'rio', 'lava'].includes(terreno(REGIOES.find((r) => r.id === n.regiao)!, n.x + 0.5, n.y! + 0.5))).map((n) => n.id);
    expect(molhadas).toEqual([]);
  });
  it('junta nozes do mesmo ponto num pino só', () => {
    const norte = NOZES.filter((n) => n.regiao === 'norte');
    expect(pinos(norte).flatMap((p) => p.nozes)).toHaveLength(norte.length); expect(pinos(norte).some((p) => p.nozes.length === 6)).toBe(true);
  });
});

describe('museu e listas para marcar', () => {
  const premios = museu.premios as PremioMuseu[];
  it('aceita 95 peças: 42 artefatos e 53 minerais, todos com ficha', () => {
    expect([PECAS.length, museu.artefatos.length, museu.minerais.length]).toEqual([95, 42, 53]);
    expect(museu.minerais.filter((i) => !minerais.some((m) => m.ingles === i))).toEqual([]);
    expect(new Set(PECAS.map((p) => p.id)).size).toBe(95);
    for (const p of premios) for (const id of p.ids ?? []) expect(PECAS.some((x) => x.id === id), id).toBe(true);
  });
  it('conta o que falta para cada tipo de prêmio', () => {
    const doados = new Set(['dwarf-scroll-i', 'dwarf-scroll-ii']), pergaminhos = premios.find((p) => p.ids?.length === 4)!, flauta = premios.find((p) => p.ids?.[0] === 'bone-flute')!;
    expect(faltaPara(premios.find((p) => p.n === 5)!, doados)).toBe(3); expect(faltaPara(pergaminhos, doados)).toBe(2);
    expect(faltaPara(flauta, doados)).toBe(1); expect(faltaPara(premios.find((p) => p.tipo === 'minerais')!, doados)).toBe(11);
    expect(premios.every((p) => premioPronto(p, new Set(PECAS.map((x) => x.id))))).toBe(true);
  });
  it('ignora lista guardada estragada ou com ids que não existem mais', () => {
    const v = new Set(['a', 'b']);
    expect([...lerMarcados('["a","x",3]', v)]).toEqual(['a']); expect(lerMarcados('{ruim', v).size).toBe(0); expect(lerMarcados(null, v).size).toBe(0); expect(lerMarcados('{"a":1}', v).size).toBe(0);
  });
  it('traz as listas completas, sem id repetido', () => {
    expect([missoes.missoes.length, missoes.pedidos.length, notas.notas.length, conquistas.conquistas.length, conquistas.frutas.length]).toEqual([58, 28, 38, 49, 7]);
    for (const l of [[...missoes.missoes, ...missoes.pedidos], notas.notas, conquistas.conquistas, monstros.monstros]) expect(new Set((l as { id: string | number }[]).map((x) => x.id)).size).toBe(l.length);
  });
});

describe('busca do mundo', () => {
  const tudo = [...indice, ...indiceMundo], um = (t: string) => buscar(t, 24, tudo)[0];
  it('acha loja, missão, monstro, festival e nota', () => {
    expect(um('loja do Pierre')?.caminho).toBe('/vila#armazem/loja'); expect(um('Robin\'s Lost Axe')?.tipo).toBe('Missão'); expect(um('gosma verde')?.caminho).toBe('/monstros#gosma-verde');
    expect(um('luau')?.tipo).toBe('Festival'); expect(um('nota secreta 13')?.nome).toBe('Nota secreta 13'); expect(um('ilha gengibre')?.caminho).toBe('/ilha-gengibre');
  });
  it('não repete a mesma linha e todas as imagens existem', () => {
    const chaves = indiceMundo.map((r) => r.caminho + r.nome); expect(chaves.filter((c, i) => chaves.indexOf(c) !== i)).toEqual([]);
    expect([...new Set(indiceMundo.map((r) => r.imagem))].filter((i) => !existsSync(`public${i}`))).toEqual([]);
  });
});
