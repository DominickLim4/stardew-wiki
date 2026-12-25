import { useState } from 'react';
import { nomeEstacao } from '../data/dados';
import dados from '../data/mundo/livros.json';
import type { IdEstacao } from '../data/tipos';
import type { Poder } from '../data/tiposMundo';
import { alvoInicial, useAlvo } from '../nucleo/alvo';
import { SeletorEstacao, useEstacao } from '../nucleo/Estacao';
import { useMarcados } from '../nucleo/marcados';
import { Elo } from '../nucleo/Transicao';
import { Folha, Guias, Progresso, Recomecar } from './Comuns';

const PODERES = dados.poderes as Poder[], VALIDOS: ReadonlySet<string> = new Set([...PODERES.map((p) => p.id), ...dados.perdidos.map((_, i) => `perdido-${i + 1}`)]);
type Aba = Poder['tipo'] | 'perdidos';
const ABAS: { id: Aba; nome: string; resumo: string }[] = [
  { id: 'poder', nome: 'Livros de poder', resumo: 'Leia uma vez e o efeito vale para sempre. Ler de novo só dá experiência.' },
  { id: 'experiencia', nome: 'Livros de experiência', resumo: 'Cada leitura dá 250 de experiência na habilidade. O Livro das Estrelas dá para todas.' },
  { id: 'especial', nome: 'Itens especiais', resumo: 'Não são livros, mas ficam na mesma aba do jogo: chaves e saberes que liberam lugares e ações.' },
  { id: 'perdidos', nome: 'Livros perdidos', resumo: 'São 21, e aparecem ao cavar e ao abrir tesouros. Leia na biblioteca, dentro do museu.' },
];
const abaDe = (id: string): Aba | undefined => PODERES.find((p) => p.id === id)?.tipo ?? (id.startsWith('perdido-') ? 'perdidos' : undefined);

export default function Livros() {
  const { marcados, alternar, limpar } = useMarcados('livros', VALIDOS), [aba, setAba] = useState<Aba>(() => abaDe(alvoInicial()) ?? 'poder'), { estacao } = useEstacao(), dias = (dados.livreiroDias as Record<IdEstacao, number[]>)[estacao];
  useAlvo((id) => { const x = abaDe(id); if (x) setAba(x); });
  const lista = PODERES.filter((p) => p.tipo === aba);
  return (
    <Folha titulo="Livros" tema="madeira" classe="livros" resumo="Para que serve cada um e onde comprar ou achar." topo={<Progresso feito={marcados.size} total={VALIDOS.size} nome="já são seus" />} figura={<img src="/sprites/mundo/livro-perdido.png" alt="" />}>
      <Guias rotulo="Tipo de livro" valor={aba} mudar={setAba} opcoes={ABAS.map((a) => ({ id: a.id, nome: a.nome, nota: a.id === 'perdidos' ? 21 : PODERES.filter((p) => p.tipo === a.id).length }))} />
      <p className="chamada">{ABAS.find((a) => a.id === aba)!.resumo}</p>
      {aba === 'perdidos'
        ? <ol className="perdidos">{dados.perdidos.map((p, i) => <li key={p.nome} id={`perdido-${i + 1}`}><label><input type="checkbox" className="caixinha" checked={marcados.has(`perdido-${i + 1}`)} onChange={() => alternar(`perdido-${i + 1}`)} /><span><strong>{i + 1}. {p.nome}</strong><small>{p.resumo}.</small></span></label></li>)}</ol>
        : <ul className="estante" key={aba}>{lista.map((p) => (
          <li key={p.id} id={p.id} data-feito={marcados.has(p.id) || undefined}>
            <label><img src={p.imagem ?? '/sprites/mundo/livro-perdido.png'} alt="" loading="lazy" /><strong>{p.nome}</strong><small lang="en">{p.ingles}</small><input type="checkbox" className="caixinha" aria-label={`Já tenho: ${p.nome}`} checked={marcados.has(p.id)} onChange={() => alternar(p.id)} /></label>
            <p className="estante-faz">{p.faz}.</p><p>{p.onde}</p>{p.pagina && <Elo para={p.pagina}>Ver o item</Elo>}
          </li>))}</ul>}
      <section className="livreiro">
        <div><h2>Quando o livreiro vem</h2><SeletorEstacao />
          <ol className="livreiro-mes" aria-label={`Dias possíveis: ${nomeEstacao(estacao)}`}>{Array.from({ length: 28 }, (_, i) => <li key={i} data-sim={dias.includes(i + 1) || undefined}>{i + 1}{dias.includes(i + 1) && <span className="so-leitor"> pode vir</span>}</li>)}</ol>
          <p>O jogo sorteia dois desses dias por estação. No calendário na frente do armazém aparece um livrinho no dia certo.</p><Elo para="/vila#livreiro/loja" className="botao">Ver o que ele vende</Elo></div>
        <div><h2>Livro repetido vira troca</h2><p className="nota">Depois que você lê o primeiro livro, o livreiro também aceita os repetidos em troca de outras coisas.</p><ul className="lojas">{dados.trocas.map((t) => <li key={`${t.livro}-${t.recebe}`}><span>{t.livro}</span><strong>{t.quantidade} {t.recebe}</strong></li>)}</ul></div>
      </section>
      <Recomecar vazio={!marcados.size} limpar={limpar} />
    </Folha>
  );
}
