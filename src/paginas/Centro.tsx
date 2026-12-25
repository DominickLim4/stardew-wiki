import gsap from 'gsap';
import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router';
import { alternar, ativos, completo, entreguesDe, escolher, faltaNaEstacao, limite, opcionais, progresso, SALA_EXTRA, VAZIO, type Modo } from '../data/centro';
import { ficha, nomeEstacao, ouro, salas } from '../data/dados';
import { GRAVACOES } from '../data/gravacoes';
import type { Conjunto, Sala } from '../data/tipos';
import { useCentro } from '../nucleo/Centro';
import { SeletorEstacao, useEstacao } from '../nucleo/Estacao';
import { festejar } from '../nucleo/festejar';
import { Licao } from '../nucleo/Licao';
import { movimentoReduzido } from '../nucleo/movimento';
import { useEntrada } from '../nucleo/revelar';
import { Elo } from '../nucleo/Transicao';
import { Item } from './Itens';

const MODOS: { id: Modo; nome: string }[] = [{ id: 'padrao', nome: 'Conjuntos normais' }, { id: 'sorteado', nome: 'Conjuntos misturados' }];

function Quadro({ c }: { c: Conjunto }) {
  const { estado, mudar } = useCentro();
  const raiz = useRef<HTMLElement>(null), feitos = entreguesDe(estado, c), pronto = completo(estado, c), antes = useRef(pronto);
  useEffect(() => { if (pronto && !antes.current) festejar(raiz.current!); antes.current = pronto; }, [pronto]);
  const premio = c.premio && ficha(c.premio.item);
  return (
    <article ref={raiz} className="conjunto" data-pronto={pronto || undefined}>
      <header><img src={c.imagem} alt="" width="68" height="68" loading="lazy" /><div><h3>{c.nome}</h3>
        <p role="status">{pronto ? 'Completo' : c.ouros ? 'Falta pagar' : c.precisa < c.itens.length ? `${feitos.length} de ${c.precisa}, à sua escolha` : `${feitos.length} de ${c.precisa}`}</p></div></header>
      <ul>
        {c.ouros ? (
          <li><label className="entrega"><input type="checkbox" checked={pronto} onChange={() => mudar((e) => alternar(e, c, 0))} /><img src="/sprites/cena/ouro.png" alt="" /><span><strong>{ouro(c.ouros)}</strong></span></label></li>
        ) : c.itens.map((i, n) => {
          const f = ficha(i.item), feito = feitos.includes(n);
          return (
            <li key={n}>
              <label className="entrega" data-feito={feito || undefined}>
                <input type="checkbox" checked={feito} disabled={!feito && pronto} onChange={() => mudar((e) => alternar(e, c, n))} />
                {f.imagem ? <img src={f.imagem} alt="" loading="lazy" /> : <i />}
                <span><strong>{i.quantidade > 1 && `${i.quantidade} `}{f.nome}{i.qualidade && ` (${i.qualidade})`}</strong>{f.onde && <small>{f.onde}</small>}</span>
              </label>
              {f.pagina && <Elo para={f.pagina} className="entrega-ver" aria-label={`Ver ${f.nome}`}>Ver</Elo>}
            </li>
          );
        })}
      </ul>
      {premio && <p className="conjunto-premio">Prêmio: {premio.imagem && <img src={premio.imagem} alt="" />}{premio.pagina ? <Elo para={premio.pagina}>{premio.nome}{c.premio!.quantidade > 1 && ` ×${c.premio!.quantidade}`}</Elo> : <span>{premio.nome}</span>}</p>}
    </article>
  );
}

function Escolha({ sala }: { sala: Sala }) {
  const { estado, mudar } = useCentro();
  const lista = opcionais(sala), agora = ativos(sala, estado);
  if (estado.modo === 'padrao' || !lista.length) return null;
  const livre = sala.id === 'caldeira' || sala.id === 'mural', cheio = agora.length >= limite(sala);
  return (
    <fieldset className="escolha-conjuntos"><legend>Quais saíram no seu jogo?{livre && ` Marque ${limite(sala)}: ${agora.length} até agora.`}</legend>
      {lista.map((c) => { const tem = agora.includes(c); return <label key={c.id}><input type="checkbox" checked={tem} disabled={livre ? !tem && cheio : tem} onChange={() => mudar((e) => escolher(e, sala, c.id))} />{c.nome.replace('Conjunto ', '')}</label>; })}
    </fieldset>
  );
}

function Agora() {
  const { estado } = useCentro(), { estacao } = useEstacao();
  const lista = faltaNaEstacao(estado, estacao), so = lista.filter((f) => f.soAgora), resto = lista.filter((f) => !f.soAgora);
  const na = estacao === 'primavera' ? 'na' : 'no', nome = nomeEstacao(estacao).toLowerCase();
  const grade = (l: typeof lista) => <ul className="lista-itens">{l.map((f) => <li key={`${f.conjunto.id}-${f.chave}`}><Item item={f.chave} quantidade={f.quantidade} nota={`${f.conjunto.nome}${f.qualidade ? `, qualidade ${f.qualidade}` : ''}`} /></li>)}</ul>;
  return (
    <section className="agora" aria-labelledby="titulo-agora">
      <div className="agora-topo"><h2 id="titulo-agora">Não deixe {estacao === 'primavera' ? 'a' : 'o'} {nome} acabar sem</h2><SeletorEstacao /></div>
      {so.length > 0 && <><h3>Só dá {na} {nome}</h3>{grade(so)}</>}
      {resto.length > 0 && <><h3>Dá agora e em outra estação</h3>{grade(resto)}</>}
      {!lista.length && <p className="chamada">Nada pendente que dependa desta estação. Aproveite para adiantar o resto.</p>}
    </section>
  );
}

export default function Centro() {
  const raiz = useRef<HTMLDivElement>(null), { estado, mudar } = useCentro(), { hash } = useLocation();
  const [atual, setAtual] = useState(() => salas.find((s) => `#${s.id}` === hash)?.id ?? salas[0]!.id), [limpando, setLimpando] = useState(false);
  useEffect(() => { const s = salas.find((x) => `#${x.id}` === hash); if (s) setAtual(s.id); }, [hash]);
  const sala = salas.find((s) => s.id === atual)!, tudo = progresso(estado), daSala = progresso(estado, [sala]);
  useEntrada(raiz, () => {
    gsap.from('h1', { y: 60, duration: 0.7, ease: 'back.out(1.6)', delay: 0.2 });
    gsap.from('.salas li', { y: 40, opacity: 0, stagger: 0.05, duration: 0.5, ease: 'back.out(1.8)', delay: 0.35, clearProps: 'transform,opacity' });
  });
  const trocar = (id: string) => {
    setAtual(id);
    if (!movimentoReduzido()) requestAnimationFrame(() => gsap.from('.conjuntos > *', { y: 36, opacity: 0, duration: 0.45, stagger: 0.05, ease: 'back.out(1.6)', clearProps: 'transform,opacity' }));
  };
  const vazio = Object.values(estado.entregues).every((v) => !v.length);
  return (
    <div ref={raiz} className="centro catalogo" data-tema="junimo">
      <title>Centro Comunitário | Stardew Wiki</title>
      <header><div className="miolo centro-topo">
        <div><h1>Centro Comunitário</h1><p>Marque o que você já entregou. Fica guardado neste navegador.</p>
          <div className="centro-barra" role="img" aria-label={`${tudo.prontos} de ${tudo.total} conjuntos completos`}><i style={{ width: `${(tudo.prontos / tudo.total) * 100}%` }} /></div>
          <p className="centro-conta"><strong>{tudo.prontos}</strong> de {tudo.total} conjuntos</p></div>
        <img src="/sprites/cena/centro.png" alt="" width="384" height="320" />
      </div></header>
      <div className="miolo">
        <div className="centro-modo">
          <div className="estacoes" role="group" aria-label="Tipo de conjunto">{MODOS.map((m) => <button key={m.id} type="button" aria-pressed={estado.modo === m.id} onClick={() => mudar((e) => ({ ...e, modo: m.id }))}>{m.nome}</button>)}</div>
          <p>{estado.modo === 'padrao' ? 'É o jeito comum. Se ao criar a fazenda você escolheu conjuntos misturados, troque aqui.' : 'Cada fazenda sorteia os seus. Diga quais saíram para você.'}</p>
        </div>
        <ul className="salas" aria-label="Salas">{salas.map((s) => {
          const p = progresso(estado, [s]);
          return <li key={s.id}><button type="button" aria-pressed={s.id === atual} data-pronta={p.prontos === p.total || undefined} onClick={() => trocar(s.id)}><strong>{s.nome}</strong><span>{p.prontos} de {p.total}</span></button></li>;
        })}</ul>
        <section className="sala" id={sala.id} aria-labelledby="titulo-sala">
          <div className="sala-topo"><h2 id="titulo-sala">{sala.nome}</h2><p>{daSala.prontos === daSala.total ? 'Sala pronta! Você ganhou: ' : 'Ao completar: '}<strong>{sala.premio.charAt(0).toLowerCase() + sala.premio.slice(1)}</strong>.{sala.id === SALA_EXTRA && ' Aparece só depois que o Centro Comunitário inteiro fica pronto.'}</p></div>
          <Escolha sala={sala} />
          <div className="conjuntos">{ativos(sala, estado).map((c) => <Quadro key={c.id} c={c} />)}</div>
        </section>
        <Agora />
        <section className="centro-licao"><h2>Como entregar</h2><Licao licao={GRAVACOES.find((g) => g.id === 'entregar-conjunto')!} />
          <p className="nota">O Centro abre a partir do dia 5 da primavera: num dia sem chuva, entre na vila pela parada de ônibus entre 8h e 13h. Depois de ler a primeira placa, espere a carta do Feiticeiro.</p></section>
        {!vazio && <p className="centro-limpar">{limpando ? <><span>Apagar tudo que você marcou?</span><button type="button" className="botao" onClick={() => { mudar((e) => ({ ...VAZIO, modo: e.modo })); setLimpando(false); }}>Sim, apagar</button><button type="button" onClick={() => setLimpando(false)}>Cancelar</button></> : <button type="button" onClick={() => setLimpando(true)}>Começar de novo</button>}</p>}
      </div>
    </div>
  );
}
