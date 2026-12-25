import { animais, fabricacao, ficha, itens, listaEstacoes, minerais, moradores, NOME_ANIMAL, NOME_CATEGORIA, NOME_FABRICACAO, NOME_TIPO, nomeEstacao, ouro, peixes, plantacoes, receitas, salas, textoIngredientes } from './dados';

export interface Resultado { nome: string; ingles: string; tipo: string; resposta: string; caminho: string; imagem: string; chaves: string }

export const normalizar = (t: string) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
export const item = (r: Omit<Resultado, 'chaves'>, extras: string[]): Resultado => ({ ...r, chaves: normalizar(extras.join(' ')) });

const leva = (lista: { item: string; quantidade: number }[]) => `Leva ${textoIngredientes(lista)}`;

export const indice: Resultado[] = [
  ...plantacoes.map((p) => item(
    { nome: p.nome, ingles: p.ingles, tipo: 'Plantação', caminho: `/plantacoes/${p.id}`, imagem: p.imagem, resposta: `${listaEstacoes(p.estacoes)} · ${p.dias} dias · ${ouro(p.venda)}` },
    ['plantacao planta semente cultivo', ...p.estacoes.map(nomeEstacao), p.rebrota ? 'rebrota' : ''])),
  ...moradores.map((m) => item(
    { nome: m.nome, ingles: m.ingles, tipo: 'Morador', caminho: `/moradores/${m.id}`, imagem: m.imagem, resposta: `Ama ${m.ama.slice(0, 3).map((a) => a.nome.toLowerCase()).join(', ')}` },
    ['morador presente aniversario ama', m.casavel ? 'casar casamento namorar' : '', m.ocupacao, m.endereco, m.aniversario ? nomeEstacao(m.aniversario.estacao) : ''])),
  ...peixes.map((p) => item(
    { nome: p.nome, ingles: p.ingles, tipo: 'Peixe', caminho: `/peixes/${p.id}`, imagem: p.imagem, resposta: `${p.lugar} · ${listaEstacoes(p.estacoes)}` },
    ['peixe pesca pescar', NOME_CATEGORIA[p.categoria], p.lugar, p.clima === 'chuva' ? 'chuva' : '', ...p.estacoes.map(nomeEstacao)])),
  ...minerais.map((m) => item(
    { nome: m.nome, ingles: m.ingles, tipo: NOME_TIPO[m.tipo], caminho: `/minerais/${m.id}`, imagem: m.imagem, resposta: m.fontes[0] ?? (m.forja ? 'Feita na fornalha' : 'Veja como conseguir') },
    ['mineral mina minerar', NOME_TIPO[m.tipo], ...m.fontes])),
  ...receitas.map((r) => item(
    { nome: r.nome, ingles: r.ingles, tipo: 'Receita', caminho: `/receitas/${r.id}`, imagem: r.imagem, resposta: leva(r.ingredientes) },
    ['receita cozinha cozinhar comida prato', ...r.ingredientes.map((i) => ficha(i.item).nome), ...r.efeitos.map((e) => e.nome), ...r.fontes.map((f) => f.texto)])),
  ...fabricacao.map((f) => item(
    { nome: f.nome, ingles: f.ingles, tipo: 'Artesanato', caminho: `/artesanato/${f.id}`, imagem: f.imagem, resposta: leva(f.ingredientes) },
    ['artesanato fabricar fazer', NOME_FABRICACAO[f.categoria], f.fonte, ...f.ingredientes.map((i) => ficha(i.item).nome)])),
  ...animais.map((a) => item(
    { nome: a.nome, ingles: a.ingles, tipo: 'Animal', caminho: `/animais/${a.id}`, imagem: a.imagem, resposta: a.produto ? `${ficha(a.produto.item).nome} ${a.intervalo === 1 ? 'todo dia' : `a cada ${a.intervalo} dias`}` : 'Faz companhia na fazenda' },
    ['animal bicho fazenda criar', NOME_ANIMAL[a.tipo], a.produto ? ficha(a.produto.item).nome : 'pet', a.especial ? ficha(a.especial.item).nome : ''])),
  ...itens.map((i) => item({ nome: i.nome, ingles: i.ingles, tipo: 'Item', caminho: i.pagina!, imagem: i.imagem, resposta: i.onde! }, ['item material onde conseguir', i.onde ?? '', ...(i.estacoes ?? []).map(nomeEstacao)])),
  ...salas.map((s) => item(
    { nome: s.nome, ingles: s.nome, tipo: 'Centro', caminho: `/centro-comunitario#${s.id}`, imagem: s.conjuntos[0]!.imagem, resposta: s.premio },
    ['centro comunitario conjunto conjuntos bundle junimo', ...s.conjuntos.flatMap((c) => [c.nome, c.ingles])])),
];

const nomes = new WeakMap<Resultado, string[]>();
const rotulosDe = (r: Resultado) => { let n = nomes.get(r); if (!n) nomes.set(r, (n = [normalizar(r.nome), normalizar(r.ingles)])); return n; };

/** Todas as palavras precisam bater; acertos no nome valem mais que acertos em lugar, estação ou tipo. */
export function buscar(texto: string, limite = 24, lista: Resultado[] = indice): Resultado[] {
  const consulta = normalizar(texto);
  if (!consulta) return [];
  const palavras = consulta.split(' ').filter((p) => p.length > 1 || consulta.length === 1).filter((p) => !['de', 'do', 'da', 'no', 'na', 'em', 'para', 'o', 'que'].includes(p));
  if (!palavras.length) return [];
  const achados: { r: Resultado; pontos: number }[] = [];
  for (const r of lista) {
    const rotulos = rotulosDe(r);
    let pontos = 0;
    for (const n of rotulos) pontos = Math.max(pontos, n === consulta ? 100 : n.startsWith(consulta) ? 80 : 0);
    let todas = true;
    for (const palavra of palavras) {
      const inicio = (t: string) => t.split(' ').some((x) => x.startsWith(palavra));
      const valor = rotulos.some(inicio) ? 20 : palavra.length > 2 && rotulos.some((t) => t.includes(palavra)) ? 8 : inicio(r.chaves) ? 4 : 0;
      if (!valor) { todas = false; break; }
      pontos += valor;
    }
    if (todas) achados.push({ r, pontos });
  }
  return achados.sort((a, b) => b.pontos - a.pontos || a.r.nome.length - b.r.nome.length || a.r.nome.localeCompare(b.r.nome, 'pt-BR')).slice(0, limite).map((a) => a.r);
}
