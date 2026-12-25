import { useState } from 'react';
import { ESTACOES, nomeEstacao } from '../data/dados';
import dados from '../data/mundo/festas.json';
import type { Festa } from '../data/tiposMundo';
import { diaDaSemana } from '../data/rotina';
import { alvoInicial, useAlvo } from '../nucleo/alvo';
import { useEstacao } from '../nucleo/Estacao';
import { movimentoReduzido } from '../nucleo/movimento';
import { Elo } from '../nucleo/Transicao';
import { Folha, Guias, Peca } from './Comuns';

const FESTAS = dados as unknown as Festa[];

export default function Festivais() {
  const { estacao, mudar } = useEstacao(), [primeira] = useState(alvoInicial), alvo = FESTAS.find((f) => f.id === primeira);
  // Um link direto (#luau) abre na estação da festa, sem trocar a estação que a pessoa escolheu para o site.
  const [aba, setAba] = useState(alvo?.estacao ?? estacao), daqui = FESTAS.filter((f) => f.estacao === aba);
  useAlvo((id) => { const f = FESTAS.find((x) => x.id === id); if (f) setAba(f.estacao); });
  const descer = (id: string) => document.getElementById(id)?.scrollIntoView({ block: 'start', behavior: movimentoReduzido() ? 'auto' : 'smooth' });
  return (
    <Folha titulo="Festivais" tema="tomate" classe="festivais" resumo="Quando é, a que horas chegar e o que não deixar passar em cada um.">
      <Guias rotulo="Estação" valor={aba} mudar={(e) => { setAba(e); mudar(e); }} opcoes={ESTACOES.map((e) => ({ id: e.id, nome: e.nome, nota: FESTAS.filter((f) => f.estacao === e.id).length }))} />
      <ol className="festa-linha" aria-label={`Dias da estação: ${nomeEstacao(aba)}`} key={`linha-${aba}`}>
        {Array.from({ length: 28 }, (_, i) => { const f = daqui.find((x) => i + 1 >= x.inicio && i + 1 <= x.fim); return <li key={i} data-festa={f ? '' : undefined}>{f ? <button type="button" onClick={() => descer(f.id)} title={f.nome}><span className="so-leitor">{f.nome}, dia </span>{i + 1}</button> : i + 1}</li>; })}
      </ol>
      <div className="festa-lista" key={aba}>
        {daqui.map((f) => (
          <article key={f.id} id={f.id} className="festa">
            <div className="festa-foto"><img src={f.imagem} alt="" loading="lazy" /><p><b>{f.inicio === f.fim ? f.inicio : `${f.inicio} a ${f.fim}`}</b><span>{f.estacao === 'primavera' ? 'da' : 'do'} {nomeEstacao(f.estacao).toLowerCase()}{f.inicio === f.fim && <>, {diaDaSemana(f.inicio).nome}</>}</span></p></div>
            <div className="festa-texto">
              <h2>{f.nome}</h2><p className="ingles" lang="en">{f.ingles}</p>
              <p className="festa-resumo">{f.resumo}</p>
              <dl><div><dt>Onde</dt><dd>{f.onde}</dd></div><div><dt>Horário para entrar</dt><dd>{f.entra}</dd></div><div><dt>Prêmio</dt><dd>{f.premio}</dd></div></dl>
              <h3>O que fazer</h3><ol className="festa-faca">{f.faca.map((t) => <li key={t}>{t}</li>)}</ol>
              <h3>Dicas</h3><ul className="festa-dicas">{f.dicas.map((t) => <li key={t}>{t}</li>)}</ul>
              {f.loja.length > 0 && <><h3>Vale comprar</h3><ul className="lista-itens">{f.loja.map((i) => <li key={i.ingles}><Peca item={i} nota={`${i.preco.toLocaleString('pt-BR')} ${i.moeda ?? 'ouros'}`} /></li>)}</ul></>}
              {f.mapa && <Elo para="/vila" className="botao">Abrir o mapa</Elo>}
            </div>
          </article>
        ))}
      </div>
      <p className="nota">Em dia de festa de um dia só, as lojas fecham e o tempo pula para a noite quando você volta para casa. Regue as plantas e cuide dos animais antes de ir.</p>
    </Folha>
  );
}
