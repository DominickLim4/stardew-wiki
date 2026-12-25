import gsap from 'gsap';
import { useRef, type ReactNode } from 'react';
import { moradores } from '../data/dados';
import { marcasDaPagina, type MarcaDePagina } from '../data/tarefas';
import { useMarcados } from '../nucleo/marcados';
import { useEntrada } from '../nucleo/revelar';
import { Elo } from '../nucleo/Transicao';

interface Vizinho { id: string; nome: string; imagem: string }
/** Moldura comum das páginas de um item: palco com o sprite grande, resposta curta e corpo. */
export function Detalhe({ tema, secao, lista, atual, nome, ingles, imagem, resposta, fatos, children }: {
  tema: string; secao: { nome: string; caminho: string }; lista: Vizinho[]; atual: string; nome: string; ingles: string; imagem: string; resposta: string;
  fatos: [string, ReactNode][]; children?: ReactNode;
}) {
  const raiz = useRef<HTMLElement>(null);
  const i = lista.findIndex((x) => x.id === atual), antes = lista[(i - 1 + lista.length) % lista.length]!, depois = lista[(i + 1) % lista.length]!;
  const marcas = marcasDaPagina(`${secao.caminho}/${atual}`);
  useEntrada(raiz, () => {
    gsap.from('.detalhe-texto > *', { y: 30, opacity: 0, duration: 0.55, stagger: 0.06, ease: 'power3.out', delay: 0.3 });
    gsap.from('.detalhe-corpo > *', { y: 50, opacity: 0, duration: 0.6, stagger: 0.09, ease: 'power3.out', delay: 0.5, clearProps: 'transform,opacity' });
  });
  return (
    <article ref={raiz} className="detalhe" data-tema={tema}>
      <title>{`${nome} | Stardew Wiki`}</title>
      <header className="detalhe-palco"><div className="miolo">
        <div className="detalhe-figura"><img data-pouso src={imagem} alt="" width="240" height="240" /></div>
        <div className="detalhe-texto">
          <Elo para={secao.caminho} className="voltar">{secao.nome}</Elo>
          <h1>{nome}</h1>
          {ingles !== nome && <p className="ingles" lang="en">{ingles}</p>}
          <p className="resposta">{resposta}</p>
          <dl>{fatos.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
          {marcas.length > 0 && <div className="ja-fiz">{marcas.map((m) => <JaFiz key={m.lista} marca={m} />)}</div>}
        </div>
      </div></header>
      <div className="miolo detalhe-corpo">{children}</div>
      <nav className="vizinhos miolo" aria-label={`Outros em ${secao.nome}`}>
        <Elo para={`${secao.caminho}/${antes.id}`}><img data-voa src={antes.imagem} alt="" /><span><small>Anterior</small>{antes.nome}</span></Elo>
        <Elo para={`${secao.caminho}/${depois.id}`}><span><small>Próximo</small>{depois.nome}</span><img data-voa src={depois.imagem} alt="" /></Elo>
      </nav>
    </article>
  );
}

/** Marca na lista da Perfeição sem sair da página do item. */
function JaFiz({ marca: m }: { marca: MarcaDePagina }) {
  const { marcados, alternar } = useMarcados(m.lista, m.validos);
  return <p data-feito={marcados.has(m.id) || undefined}><label><input type="checkbox" className="caixinha" checked={marcados.has(m.id)} onChange={() => alternar(m.id)} />{m.frase}</label><Elo para={`/perfeicao/${m.categoria}`}>Conta para a Perfeição</Elo></p>;
}

export function QuemAma({ caminho }: { caminho: string }) {
  const quem = moradores.filter((m) => m.ama.some((a) => a.pagina === caminho));
  if (!quem.length) return null;
  return (
    <section><h2>Quem ama receber</h2>
      <ul className="quem-ama">{quem.map((m) => <li key={m.id}><Elo para={`/moradores/${m.id}`}><img data-voa src={m.imagem} alt="" width="80" height="80" /><span>{m.nome}</span></Elo></li>)}</ul>
    </section>
  );
}
