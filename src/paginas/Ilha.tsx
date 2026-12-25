import gsap from 'gsap';
import { useMemo, useRef, useState } from 'react';
import dados from '../data/mundo/ilha.json';
import { OUTRAS, pinos, REGIOES, somar } from '../data/ilha';
import type { Melhoria, Noz, RegiaoIlha } from '../data/tiposMundo';
import { Terreno } from '../ilha/Terreno';
import { alvoInicial, useAlvo } from '../nucleo/alvo';
import { festejar } from '../nucleo/festejar';
import { useMarcados } from '../nucleo/marcados';
import { movimentoReduzido } from '../nucleo/movimento';
import { Guias, Citados, Folha, Progresso, Recomecar } from './Comuns';

const NOZES = dados.nozes as Noz[], MELHORIAS = dados.melhorias as Melhoria[], VALIDAS: ReadonlySet<string> = new Set(NOZES.map((n) => n.id)), TOTAL = somar(NOZES);
// Uma captura do jogo em src/mapas/<região>.png toma o lugar do desenho.
const IMAGENS = Object.fromEntries(Object.entries(import.meta.glob<string>('../mapas/*.{png,webp,jpg}', { eager: true, query: '?url', import: 'default' })).map(([c, url]) => [c.replace(/^.*\/|\.\w+$/g, ''), url]));
const TODAS = [...REGIOES, ...OUTRAS];

export default function Ilha() {
  const { marcados, alternar, limpar } = useMarcados('nozes', VALIDAS), [atual, setAtual] = useState<RegiaoIlha>(() => NOZES.find((n) => n.id === alvoInicial())?.regiao ?? 'sul'), [pino, setPino] = useState<string | null>(null), lista = useRef<HTMLUListElement>(null), mapa = useRef<HTMLDivElement>(null);
  useAlvo((id) => { const n = NOZES.find((x) => x.id === id); if (n) { setAtual(n.regiao); setPino(n.x === null ? null : `${n.x}-${n.y}`); } });
  const info = TODAS.find((r) => r.id === atual)!, regiao = REGIOES.find((r) => r.id === atual), daqui = useMemo(() => NOZES.filter((n) => n.regiao === atual), [atual]);
  const pontos = useMemo(() => pinos(daqui), [daqui]), livres = useMemo(() => [...pontos.map((p): [number, number] => [p.x, p.y]), ...(regiao?.marcos.map(([, x, y]): [number, number] => [x, y]) ?? [])], [pontos, regiao]);
  const tenho = somar(NOZES, marcados), numero = new Map(pontos.flatMap((p, i) => p.nozes.map((n) => [n.id, i + 1] as const)));
  const trocar = (id: RegiaoIlha) => { setAtual(id); setPino(null); };
  const marcar = (id: string) => {
    const vaiCompletar = !marcados.has(id) && daqui.every((n) => n.id === id || marcados.has(n.id));
    alternar(id);
    if (vaiCompletar && mapa.current) festejar(mapa.current);
  };
  const escolher = (id: string) => {
    setPino(id);
    const alvo = lista.current?.querySelector<HTMLElement>(`[data-pino='${id}']`);
    if (!alvo) return;
    const caixa = lista.current!;
    // Em tela larga só a lista rola; no celular ela não tem rolagem própria e a página vai até o item.
    if (caixa.scrollHeight > caixa.clientHeight + 4) caixa.scrollTo({ top: alvo.offsetTop - 12, behavior: movimentoReduzido() ? 'auto' : 'smooth' });
    else alvo.scrollIntoView({ block: 'center', behavior: movimentoReduzido() ? 'auto' : 'smooth' });
    if (!movimentoReduzido()) gsap.fromTo(alvo.parentElement!.querySelectorAll(`[data-pino='${id}']`), { x: 14 }, { x: 0, duration: 0.6, ease: 'elastic.out(1.2, .4)', clearProps: 'transform' });
  };
  return (
    <Folha titulo="Ilha Gengibre" tema="azul" classe="ilha" resumo="As 130 nozes douradas, uma por uma. Toque num pino para ver como pegar e marque o que já tem."
      topo={<Progresso feito={tenho} total={TOTAL} nome="nozes" />} figura={<img src="/sprites/mundo/noz.png" alt="" />}>
      <Guias rotulo="Região da ilha" valor={atual} mudar={trocar} opcoes={TODAS.map((r) => { const l = NOZES.filter((n) => n.regiao === r.id); return { id: r.id, nome: r.nome, nota: `${somar(l, marcados)}/${somar(l)}` }; })} />
      <p className="ilha-chegar">{info.chegar}</p>
      <div className="ilha-grade" data-lista={regiao ? undefined : ''}>
        {regiao && (
          <div className="ilha-janela" key={regiao.id}><div ref={mapa} className="ilha-mapa" style={{ '--ladrilhos': regiao.largura, aspectRatio: `${regiao.largura} / ${regiao.altura}`, '--prop': regiao.largura / regiao.altura } as React.CSSProperties}>
            {IMAGENS[regiao.id] ? <img src={IMAGENS[regiao.id]} alt="" /> : <Terreno regiao={regiao} livres={livres} />}
            {regiao.marcos.map(([nome, x, y]) => <span key={nome} className="ilha-marco" style={{ left: `${(x / regiao.largura) * 100}%`, top: `${(y / regiao.altura) * 100}%` }}>{nome}</span>)}
            {pontos.map((p, i) => {
              const feito = p.nozes.every((n) => marcados.has(n.id));
              return <button key={p.id} id={`pino-${p.id}`} type="button" className="ilha-pino" aria-pressed={pino === p.id} data-feito={feito || undefined} aria-label={`${i + 1}. ${p.nozes.map((n) => n.nome).join('; ')}${feito ? ' (já peguei)' : ''}`} title={p.nozes[0]!.nome} onClick={() => escolher(p.id)}
                style={{ left: `${((p.x + 0.5) / regiao.largura) * 100}%`, top: `${((p.y + 0.5) / regiao.altura) * 100}%`, '--i': i } as React.CSSProperties}>{i + 1}</button>;
            })}
          </div></div>
        )}
        <ul ref={lista} className="ilha-lista" key={`l-${atual}`}>
          {daqui.map((n) => { const id = n.x === null ? '' : `${n.x}-${n.y}`; return (
            <li key={n.id} id={n.id} data-pino={id} data-atual={(id && pino === id) || undefined} data-feito={marcados.has(n.id) || undefined}>
              <label><input type="checkbox" checked={marcados.has(n.id)} onChange={() => marcar(n.id)} /><span><strong>{numero.has(n.id) && `${numero.get(n.id)}. `}{n.nome}</strong><em>{n.quantidade} {n.quantidade === 1 ? 'noz' : 'nozes'}</em></span></label>
              <p>{n.como}</p>
              {id && <button type="button" onClick={() => { setPino(id); document.getElementById(`pino-${id}`)?.scrollIntoView({ block: 'center', inline: 'center', behavior: movimentoReduzido() ? 'auto' : 'smooth' }); }}>Mostrar no mapa</button>}
              <Citados itens={n.itens} />
            </li>
          ); })}
        </ul>
      </div>
      {regiao && !IMAGENS[regiao.id] && <p className="nota">O mapa é um desenho simplificado: a posição das nozes vem do jogo, mas o contorno do terreno é aproximado.</p>}
      <section><h2>No que gastar as nozes</h2><p className="chamada">Procure o papagaio em cada lugar e entregue as nozes. Tudo junto custa {MELHORIAS.reduce((s, m) => s + m.custo, 0)}.</p>
        <ul className="ilha-gastos">{MELHORIAS.map((m) => <li key={m.id}><b><img src="/sprites/mundo/noz.png" alt="nozes: " />{m.custo}</b><div><strong>{m.nome}</strong><p>{m.onde}</p></div></li>)}
          <li><b><img src="/sprites/mundo/noz.png" alt="nozes: " />100</b><div><strong>Sala das Nozes do Sr. Qi</strong><p>Parte oeste. Aqui as nozes não são gastas: basta ter encontrado 100 no total.</p></div></li></ul>
      </section>
      <Recomecar vazio={!marcados.size} limpar={limpar} />
    </Folha>
  );
}
