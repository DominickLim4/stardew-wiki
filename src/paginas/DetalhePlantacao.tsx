import { useEffect, useState } from 'react';
import { useParams } from 'react-router';
import { faseNoDia, rendimento } from '../data/cultivo';
import { DIAS_DA_ESTACAO, nomeEstacao, ouro, plantacoes } from '../data/dados';
import type { Plantacao } from '../data/tipos';
import { movimentoReduzido } from '../nucleo/movimento';
import { Detalhe, QuemAma } from './Detalhe';
import { Usos } from './Itens';
import NaoEncontrada from './NaoEncontrada';

function Crescimento({ p }: { p: Plantacao }) {
  const fim = Math.min(DIAS_DA_ESTACAO, p.dias + 1 + (p.rebrota ?? 0) * 2);
  const [dia, setDia] = useState(1), [tocando, setTocando] = useState(() => !movimentoReduzido());
  useEffect(() => {
    if (!tocando) return;
    const id = setInterval(() => { if (!document.hidden) setDia((d) => (d >= fim ? 1 : d + 1)); }, 420);
    return () => clearInterval(id);
  }, [tocando, fim]);
  const fase = faseNoDia(p, dia);
  return (
    <section className="crescimento">
      <div className="crescimento-texto"><h2>Veja crescer</h2>
        <p>{p.rebrota ? `Primeira colheita depois de ${p.dias} dias; depois, a cada ${p.rebrota}. Não arranque o pé.` : `Pronta depois de ${p.dias} dias de rega. Depois de colher, plante de novo.`}{p.trelica && ' Cresce em treliça: você não atravessa, então deixe um caminho.'}{p.gigante && ' Em quadrados de 3 por 3, pode virar uma planta gigante.'}</p>
      </div>
      <div className="crescimento-terra" role="img" aria-label={`${p.nome} no dia ${dia}`}>
        {[0, 1, 2, 3, 4].map((i) => <span key={i} style={{ '--i': i } as React.CSSProperties}><img key={fase} src={p.fases[fase]} alt="" /></span>)}
      </div>
      <div className="crescimento-controle">
        <button type="button" className="botao" onClick={() => setTocando(!tocando)}>{tocando ? 'Pausar' : 'Tocar'}</button>
        <label><span>Dia {dia}{fase === p.pronta ? ': colher' : ''}</span><input type="range" min={1} max={fim} value={dia} onChange={(e) => { setTocando(false); setDia(Number(e.target.value)); }} aria-label="Dia depois de plantar" /></label>
      </div>
    </section>
  );
}

function Calculadora({ p }: { p: Plantacao }) {
  const [plantio, setPlantio] = useState(1), [quantidade, setQuantidade] = useState(10);
  const r = rendimento(p, plantio, quantidade), ultimo = DIAS_DA_ESTACAO - p.dias;
  return (
    <section className="calculadora">
      <h2>Quanto rende na sua terra</h2>
      <div className="calculadora-campos">
        <label><span>Plantei no dia <b>{plantio}</b></span><input type="range" min={1} max={DIAS_DA_ESTACAO} value={plantio} onChange={(e) => setPlantio(Number(e.target.value))} aria-label="Dia do plantio" /></label>
        <label><span>Quantos pés</span><input type="number" min={1} max={999} value={quantidade} onChange={(e) => setQuantidade(Math.max(1, Math.min(999, Math.trunc(Number(e.target.value)) || 1)))} /></label>
      </div>
      <ol className="calculadora-mes" aria-label="Dias da estação">
        {Array.from({ length: DIAS_DA_ESTACAO }, (_, i) => {
          const d = i + 1, colhe = r.colheitas.includes(d);
          return <li key={d} data-planta={d === plantio || undefined} data-colhe={colhe || undefined}><span>{d}</span>{colhe ? <img src={p.imagem} alt="colheita" /> : d === plantio ? <img src={p.semente} alt="plantio" /> : null}</li>;
        })}
      </ol>
      <p className="calculadora-conta" role="status">
        {r.colheitas.length === 0
          ? (ultimo >= 1 ? `Não dá tempo nesta estação. Plante até o dia ${ultimo}.` : 'Não termina dentro de uma única estação de 28 dias.')
          : <>{r.colheitas.length} {r.colheitas.length === 1 ? 'colheita' : 'colheitas'}. Venda de {ouro(r.receita)}{r.custo !== null && <>, menos {ouro(r.custo)} em sementes</>}. <strong>{r.lucro !== null ? `Sobram ${ouro(r.lucro)}` : `Recebe ${ouro(r.receita)}`}</strong></>}
      </p>
      <p className="nota">Conta com rega diária, qualidade comum, sem fertilizante e só esta estação.</p>
    </section>
  );
}

export default function DetalhePlantacao() {
  const { id } = useParams();
  const p = plantacoes.find((x) => x.id === id);
  if (!p) return <NaoEncontrada />;
  const barata = p.sementes.toSorted((a, b) => a.preco - b.preco)[0];
  return (
    <Detalhe
      tema="verde" secao={{ nome: 'Plantações', caminho: '/plantacoes' }} lista={plantacoes} atual={p.id} nome={p.nome} ingles={p.ingles} imagem={p.imagem}
      resposta={`${p.estacoes.length === 4 ? 'Cresce o ano todo' : `Plante ${new Intl.ListFormat('pt-BR').format(p.estacoes.map((e) => `${e === 'primavera' ? 'na' : 'no'} ${nomeEstacao(e).toLowerCase()}`))}`} e colha em ${p.dias} dias.`}
      fatos={[
        ['Vende por', ouro(p.venda)], ['Semente', barata ? `${ouro(barata.preco)}, ${barata.lugar}` : p.origem ?? 'Não é vendida em loja'],
        ['Colheita', p.rebrota ? `Volta a cada ${p.rebrota} dias` : 'Uma vez por semente'], ...(p.ano2 ? [['Disponível', 'A partir do ano 2'] as [string, string]] : []), ...(p.energia ? [['Energia ao comer', `${p.energia}`] as [string, string]] : []),
      ]}
    >
      <Crescimento p={p} />
      <Calculadora key={p.id} p={p} />
      {p.sementes.length > 1 && <section><h2>Onde comprar a semente</h2><ul className="lojas">{p.sementes.map((s) => <li key={s.lugar}><span>{s.lugar}</span><strong>{ouro(s.preco)}</strong></li>)}</ul></section>}
      <Usos ingles={p.ingles} />
      <QuemAma caminho={`/plantacoes/${p.id}`} />
    </Detalhe>
  );
}
