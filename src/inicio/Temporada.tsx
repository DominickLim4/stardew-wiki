import { useEffect, useRef, useState } from 'react';
import { diasDeColheita, faseNoDia, rendimento } from '../data/cultivo';
import { DIAS_DA_ESTACAO, nomeEstacao, plantacoes } from '../data/dados';
import type { Plantacao } from '../data/tipos';
import { SeletorEstacao, useEstacao } from '../nucleo/Estacao';
import { Elo } from '../nucleo/Transicao';

const LOJA = 'Armazém do Pierre';

/** Dinheiro de um pé até o dia: o que já foi vendido menos as sementes já compradas. */
function saldo(p: Plantacao, dia: number) {
  const colheitas = diasDeColheita(p, 1), feitas = colheitas.filter((d) => d <= dia).length;
  const preco = p.sementes.length ? Math.min(...p.sementes.map((s) => s.preco)) : 0;
  const compradas = p.rebrota ? 1 : Math.min(Math.max(1, colheitas.length), feitas + 1);
  return feitas * p.colheita.min * p.venda - compradas * preco;
}

export function Temporada() {
  const { estacao } = useEstacao();
  const trilho = useRef<HTMLElement>(null);
  const [dia, setDia] = useState(1);
  const lista = plantacoes.filter((p) => p.estacoes.includes(estacao) && p.estacoes.length < 4 && !p.ano2 && p.sementes.some((s) => s.lugar === LOJA))
    .map((p) => ({ p, lucro: rendimento(p, 1).lucro ?? 0 })).sort((a, b) => b.lucro - a.lucro).slice(0, 5).map((x) => x.p);
  const plantas = lista.length ? lista : plantacoes.filter((p) => p.estacoes.includes(estacao) && p.estacoes.length < 4);

  // A rolagem da página faz os dias passarem; o controle deslizante move a rolagem.
  useEffect(() => {
    let id = 0;
    const ler = () => {
      id = 0;
      const el = trilho.current;
      if (!el) return;
      const r = el.getBoundingClientRect(), curso = r.height - innerHeight;
      if (curso > 80) setDia(1 + Math.round(Math.max(0, Math.min(1, -r.top / curso)) * (DIAS_DA_ESTACAO - 1)));
    };
    const rolar = () => { id ||= requestAnimationFrame(ler); };
    addEventListener('scroll', rolar, { passive: true });
    ler();
    return () => { removeEventListener('scroll', rolar); cancelAnimationFrame(id); };
  }, []);
  const irPara = (d: number) => {
    setDia(d);
    const el = trilho.current!, r = el.getBoundingClientRect(), curso = r.height - innerHeight;
    if (curso > 80) scrollTo({ top: scrollY + r.top + ((d - 1) / (DIAS_DA_ESTACAO - 1)) * curso, behavior: 'instant' });
  };

  return (
    <section ref={trilho} className="temporada" aria-labelledby="titulo-temporada">
      <div className="temporada-fixo">
        <div className="temporada-topo miolo">
          <div>
            <h2 id="titulo-temporada">28 dias em uma rolada</h2>
            <p className="chamada">{plantas.length > 1 ? `As ${plantas.length} que mais rendem por pé no ano 1, com semente do Pierre no dia 1 e rega diária.` : 'No inverno quase nada cresce ao ar livre. Esta é a exceção.'}</p>
            <SeletorEstacao />
          </div>
          <p className="folhinha"><span>{nomeEstacao(estacao)}</span><strong key={dia}>{dia}</strong></p>
        </div>
        <div className="leiras">
          <ul className="miolo">
            {plantas.map((p) => {
              const fase = faseNoDia(p, dia), colheitas = diasDeColheita(p, 1), s = saldo(p, dia), hoje = colheitas.includes(dia);
              return (
                <li key={p.id} data-colheita={hoje || undefined}>
                  <Elo para={`/plantacoes/${p.id}`} className="leira-nome"><img data-voa src={p.imagem} alt="" /><strong>{p.nome}</strong></Elo>
                  <div className="leira-pes" aria-hidden="true">{[0, 1, 2, 3, 4, 5].map((i) => <span key={i} style={{ '--i': i } as React.CSSProperties}><img key={fase} src={p.fases[fase]} alt="" /></span>)}</div>
                  <div className="leira-dias" role="img" aria-label={`Colheita nos dias ${colheitas.join(', ')}`}>
                    {Array.from({ length: DIAS_DA_ESTACAO }, (_, i) => <i key={i} data-passou={i < dia || undefined} data-colhe={colheitas.includes(i + 1) || undefined} />)}
                  </div>
                  <p className="leira-saldo" data-positivo={s > 0 || undefined}><strong>{s.toLocaleString('pt-BR')}</strong> ouros{p.sementes.length === 0 && ', sem contar a semente'}</p>
                </li>
              );
            })}
          </ul>
        </div>
        <label className="temporada-regua miolo"><span>Dia {dia}</span>
          <input type="range" min={1} max={DIAS_DA_ESTACAO} value={dia} onChange={(e) => irPara(Number(e.target.value))} aria-label="Dia da estação" />
        </label>
      </div>
    </section>
  );
}
