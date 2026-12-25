import { useEffect, useRef, useState } from 'react';
import { useParams } from 'react-router';
import { normalizar } from '../data/busca';
import { listaEstacoes, nomeEstacao } from '../data/dados';
import { categoria, CATEGORIAS, pontos, porcento, somar, type Categoria } from '../data/perfeicao';
import type { GrupoTarefas, Tarefa } from '../data/tarefas';
import { useEstacao } from '../nucleo/Estacao';
import { festejar } from '../nucleo/festejar';
import { useMarcados } from '../nucleo/marcados';
import { Elo } from '../nucleo/Transicao';
import { Folha, Guias, Progresso, Recomecar } from './Comuns';
import NaoEncontrada from './NaoEncontrada';
import { LinhaTarefa } from './PecasPerfeicao';

type Filtro = 'falta' | 'feito' | 'tudo';

export default function PerfeicaoLista() {
  const c = categoria(useParams().id);
  return c ? <Lista key={c.id} c={c} /> : <NaoEncontrada />;
}

function Lista({ c }: { c: Categoria }) {
  const { marcados, alternar, limpar, trocar } = useMarcados(c.lista, c.validos), { estacao } = useEstacao();
  const comFiltro = c.grupos.flatMap((g) => g.tarefas).length > 7;
  const [filtro, setFiltro] = useState<Filtro>(() => (comFiltro && marcados.size ? 'falta' : 'tudo')), [texto, setTexto] = useState(''), [soEstacao, setSoEstacao] = useState(false);
  /** Mexidas desde a última troca de filtro: continuam na tela, para dar para desfazer. */
  const [mexidas, setMexidas] = useState<ReadonlySet<string>>(new Set()), [lote, setLote] = useState<{ grupo: string; antes: Set<string> } | null>(null);
  const raiz = useRef<HTMLDivElement>(null), feito = somar(c, marcados), cheia = feito >= c.total, antes = useRef(cheia), t = normalizar(texto);
  useEffect(() => { if (cheia && !antes.current) festejar(raiz.current!); antes.current = cheia; }, [cheia]);

  const tarefas = c.grupos.flatMap((g) => g.tarefas), feitas = tarefas.filter((x) => marcados.has(x.id)).length, temEstacao = tarefas.some((x) => x.estacoes), niveis = c.id === 'niveis';
  const cabe = (x: Tarefa) => (filtro === 'tudo' || mexidas.has(x.id) || marcados.has(x.id) === (filtro === 'feito')) && (!soEstacao || !x.estacoes || x.estacoes.includes(estacao)) && (!t || normalizar(`${x.nome} ${x.ingles} ${x.nota}`).includes(t));
  const grupos = c.grupos.map((g) => ({ ...g, vista: g.tarefas.filter(cabe) })).filter((g) => g.vista.length), achadas = grupos.reduce((n, g) => n + g.vista.length, 0);
  const filtrar = (f: Filtro) => { setFiltro(f); setMexidas(new Set()); setLote(null); };
  const marcar = (id: string) => { alternar(id); setMexidas((m) => new Set(m).add(id)); setLote(null); };
  const marcarGrupo = (g: GrupoTarefas) => { const ids = g.tarefas.map((x) => x.id); setLote({ grupo: g.id, antes: marcados }); setMexidas((m) => new Set([...m, ...ids])); trocar(new Set([...marcados, ...ids])); };
  const i = CATEGORIAS.indexOf(c), ant = CATEGORIAS[(i + CATEGORIAS.length - 1) % CATEGORIAS.length]!, prox = CATEGORIAS[(i + 1) % CATEGORIAS.length]!, vale = pontos(c, feito);

  return (
    <Folha titulo={c.nome} tema="ouro" classe="perfeicao pf-parte" resumo={c.conta} figura={<img data-pouso src={c.imagem} alt="" />}
      topo={<><Elo para="/perfeicao" className="voltar">Todas as partes da Perfeição</Elo><Progresso feito={feito} total={c.total} nome={c.unidade} /><p className="pf-vale">{cheia ? `Você garantiu os ${c.peso}% desta parte.` : c.tudoOuNada ? `Vale ${c.peso}%, mas só quando a lista fechar.` : `Já rendeu ${porcento(vale)} dos ${c.peso}% desta parte.`}</p></>}>
      <div className="pf-avisos"><p><strong>Cuidado</strong>{c.cuidado}</p><p><strong>Dica</strong>{c.dica} <Elo para={c.mais.para}>{c.mais.nome}</Elo></p></div>
      {niveis ? <Niveis c={c} marcados={marcados} trocar={trocar} /> : <>
        {comFiltro && <div className="pf-filtro">
          <Guias rotulo="O que mostrar" valor={filtro} mudar={filtrar} opcoes={[{ id: 'falta', nome: 'Falta', nota: tarefas.length - feitas }, { id: 'feito', nome: 'Já fiz', nota: feitas }, { id: 'tudo', nome: 'Tudo', nota: tarefas.length }]} />
          <input type="search" className="campo" placeholder="Procurar nesta lista" aria-label="Procurar nesta lista" value={texto} onChange={(e) => setTexto(e.target.value)} />
          {temEstacao && <label className="marca-filtro"><input type="checkbox" checked={soEstacao} onChange={(e) => setSoEstacao(e.target.checked)} />Só o que dá para pegar {estacao === 'primavera' ? 'na' : 'no'} {nomeEstacao(estacao).toLowerCase()}</label>}
          <p className="so-leitor" role="status">{achadas} na lista</p>
        </div>}
        <div ref={raiz} className="pf-grupos">{grupos.map((g) => { const f = g.tarefas.filter((x) => marcados.has(x.id)).length, inteiro = !t && !soEstacao; return (
          <section key={g.id}><div className="pf-grupo-topo"><h2>{g.nome} <small>{f}/{g.tarefas.length}</small></h2>
            {lote?.grupo === g.id ? <button type="button" className="pf-lote" onClick={() => { trocar(lote.antes); setLote(null); }}>Desfazer</button> : inteiro && f < g.tarefas.length && g.tarefas.length > 1 && <button type="button" className="pf-lote" onClick={() => marcarGrupo(g)} aria-label={`Marcar todos em ${g.nome}`}>Marcar todos</button>}</div>
            <ul className="pf-lista">{g.vista.map((x) => <LinhaTarefa key={x.id} tarefa={x} feita={marcados.has(x.id)} marcar={() => marcar(x.id)} nota={c.id === 'peixes' && x.estacoes ? `${x.nota}. ${listaEstacoes(x.estacoes)}` : undefined} />)}</ul>
          </section>); })}</div>
        {grupos.length === 0 && <div className="vazio"><p>{t || soEstacao ? 'Nada na lista com esse filtro.' : filtro === 'falta' ? 'Não falta nada aqui. Parte completa!' : 'Você ainda não marcou nada aqui.'}</p><button type="button" className="botao" onClick={() => { setTexto(''); setSoEstacao(false); filtrar('tudo'); }}>Mostrar tudo</button></div>}
      </>}
      <Recomecar vazio={!marcados.size} limpar={() => { limpar(); setMexidas(new Set()); setLote(null); }} />
      <nav className="vizinhos" aria-label="Outras partes da Perfeição">
        <Elo para={`/perfeicao/${ant.id}`}><img data-voa src={ant.imagem} alt="" /><span><small>Anterior</small>{ant.nome}</span></Elo>
        <Elo para={`/perfeicao/${prox.id}`}><span><small>Próxima</small>{prox.nome}</span><img data-voa src={prox.imagem} alt="" /></Elo>
      </nav>
    </Folha>
  );
}

/** Habilidades: em vez de 50 caixinhas, um controle de 0 a 10 para cada uma. */
function Niveis({ c, marcados, trocar }: { c: Categoria; marcados: ReadonlySet<string>; trocar: (m: Set<string>) => void }) {
  return (
    <ul className="pf-niveis">{c.grupos.map((g) => { const nivel = g.tarefas.filter((x) => marcados.has(x.id)).length; return (
      <li key={g.id} data-feito={nivel === 10 || undefined}><img src={g.tarefas[0]!.imagem} alt="" width="64" height="64" />
        <label><span><strong>{g.nome}</strong><small>{g.tarefas[0]!.nota}</small></span><input type="range" min="0" max="10" value={nivel} aria-valuetext={`Nível ${nivel}`} onChange={(e) => { const n = Number(e.target.value), novo = new Set(marcados); g.tarefas.forEach((x, k) => (k < n ? novo.add(x.id) : novo.delete(x.id))); trocar(novo); }} /></label>
        <b aria-hidden="true">{nivel}</b></li>); })}</ul>
  );
}
