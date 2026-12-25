import { useMemo, useState } from 'react';
import { listaEstacoes, nomeEstacao } from '../data/dados';
import { CATEGORIAS, FASES, pontos, porcento, soAgora, somar } from '../data/perfeicao';
import { SeletorEstacao, useEstacao } from '../nucleo/Estacao';
import { useMarcados } from '../nucleo/marcados';
import { Elo } from '../nucleo/Transicao';
import { Folha, Surpresa } from './Comuns';
import { LinhaTarefa } from './PecasPerfeicao';

/** Lê as 11 listas. A ordem de CATEGORIAS nunca muda, então os ganchos também não. */
function useTudo() {
  const listas = CATEGORIAS.map((c) => useMarcados(c.lista, c.validos));
  return CATEGORIAS.map((c, i) => { const feito = somar(c, listas[i]!.marcados); return { c, ...listas[i]!, feito, vale: pontos(c, feito) }; });
}
type Parte = ReturnType<typeof useTudo>[number];
const PRIMEIRAS = 12;

export default function Perfeicao() {
  const partes = useTudo(), total = partes.reduce((n, p) => n + p.vale, 0), [foco, focar] = useState<string | null>(null), prontas = partes.filter((p) => p.feito >= p.c.total).length;
  return (
    <Folha titulo="Perfeição" tema="ouro" classe="perfeicao" resumo="Tudo que o jogo cobra para chegar a 100%, em 11 listas para ir marcando." figura={<img src="/sprites/mundo/perfeicao/gold-clock.png" alt="" />}
      topo={<div className="pf-placar"><p><strong>{porcento(total)}%</strong><span>{partes.every((p) => !p.feito) ? 'Marque o que você já fez e o número sobe.' : prontas === 0 ? 'Nenhuma das 11 partes completa ainda.' : total >= 99.99 ? 'Perfeição completa. Parabéns!' : `${prontas} das 11 partes ${prontas === 1 ? 'está completa' : 'estão completas'}`}</span></p>
        <div className="pf-barra" role="img" aria-label={`${porcento(total)}% de perfeição`}>{partes.map((p) => <i key={p.c.id} style={{ flexGrow: p.c.peso }} data-foco={foco === p.c.id || undefined} data-ainda={(p.c.tudoOuNada && p.feito > 0 && p.vale === 0) || undefined}><b style={{ width: `${(p.feito / p.c.total) * 100}%` }} /></i>)}</div></div>}>
      <p className="pf-save"><img src="/sprites/cena/bau.png" alt="" /><span><strong>Já está no meio do jogo?</strong> O site lê o arquivo da sua fazenda e marca estas listas por você.</span><Elo para="/meu-jogo" className="botao">Ler o meu save</Elo></p>
      <div className="pf-regras">
        <div><h2>Como o jogo faz a conta</h2><p>Cada lista vale uma parte dos 100%. Em oito delas, cada item já soma um pouco. Nas outras três, só conta quando a lista fecha: monstros, frutas-estrela e o Relógio Dourado.</p></div>
        <ul>
          <li><strong>Onde ver no jogo</strong>No Medidor de Perfeição, dentro da Sala de Nozes de Qi, na Ilha Gengibre. A sala abre com 100 nozes.</li>
          <li><strong>Travou no finzinho?</strong>O Fizz, em uma caverna da ilha, vende Isenções de Perfeição. Cada uma custa 500.000 ouros e vale 1%.</li>
          <li><strong>O que você ganha</strong><Surpresa chamada="Mostrar o prêmio">O caminho para o pico da montanha abre, com uma cena especial. E a Marnie passa a vender o Ovo Dourado, por 100.000 ouros.</Surpresa></li>
        </ul>
      </div>
      {FASES.map((f, i) => (
        <section key={f.id} className="pf-fase"><h2>{f.nome}</h2><p className="chamada">{f.motivo}</p>
          <ul>{partes.filter((p) => p.c.fase === f.id).map((p) => <Cartao key={p.c.id} parte={p} focar={focar} />)}</ul>
          {i === 0 && <Agora partes={partes} />}
        </section>))}
      <p className="nota">As marcas ficam guardadas só neste navegador. Nozes, metas de monstros e frutas-estrela usam a mesma lista das páginas delas: marcou lá, aparece aqui.</p>
    </Folha>
  );
}

function Cartao({ parte: { c, feito, vale }, focar }: { parte: Parte; focar: (id: string | null) => void }) {
  const falta = c.total - feito, pronto = falta <= 0;
  return (
    <li data-feito={pronto || undefined}><Elo para={`/perfeicao/${c.id}`} onPointerEnter={() => focar(c.id)} onPointerLeave={() => focar(null)} onFocus={() => focar(c.id)} onBlur={() => focar(null)}>
      <img data-voa src={c.imagem} alt="" width="72" height="72" />
      <span className="pf-cartao-texto"><strong>{c.nome}</strong><small>{c.conta}</small></span>
      <span className="pf-cartao-conta"><b>{pronto ? 'Completo' : `${feito} de ${c.total}`}</b><small>{pronto ? `${c.peso}% garantidos` : c.tudoOuNada ? `Vale ${c.peso}%, só quando fechar` : `${porcento(vale)} de ${c.peso}%`}</small></span>
      <i className="pf-trilho" data-ainda={(c.tudoOuNada && !pronto) || undefined}><b style={{ width: `${(feito / c.total) * 100}%` }} /></i>
    </Elo></li>
  );
}

/** O que falta e some quando a estação acaba. O que a pessoa marca fica na tela, para dar para desfazer. */
function Agora({ partes }: { partes: Parte[] }) {
  const { estacao } = useEstacao(), [todas, mostrar] = useState(false);
  const listas = { envio: partes.find((p) => p.c.id === 'envio')!, peixes: partes.find((p) => p.c.id === 'peixes')! } as Record<string, Parte>;
  // Só a estação refaz a lista; marcar um item não pode tirá-lo debaixo do dedo.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const faltam = useMemo(() => soAgora(estacao, { envio: listas['envio']!.marcados, peixes: listas['peixes']!.marcados }), [estacao]);
  const feitas = faltam.filter((x) => listas[x.categoria]!.marcados.has(x.tarefa.id)).length, resta = faltam.length - feitas, vista = todas ? faltam : faltam.slice(0, PRIMEIRAS), nome = nomeEstacao(estacao).toLowerCase();
  return (
    <div className="pf-agora">
      <div className="pf-agora-topo"><div><h3>Não deixe passar</h3><p role="status">{resta === 0 ? 'Você já tem tudo que depende desta estação.' : `Você ainda precisa de ${resta} ${resta === 1 ? 'coisa' : 'coisas'} desta estação.`}</p></div><SeletorEstacao rotulo="Estação em que você está" /></div>
      <ul className="pf-lista" key={estacao}>{vista.map(({ categoria, tarefa: t }) => <LinhaTarefa key={categoria + t.id} tarefa={t} feita={listas[categoria]!.marcados.has(t.id)} marcar={() => listas[categoria]!.alternar(t.id)} nota={`${categoria === 'peixes' ? 'Pescar' : 'Enviar'}. ${t.estacoes!.length === 1 ? `Só ${estacao === 'primavera' ? 'na' : 'no'} ${nome}` : listaEstacoes(t.estacoes!)}`} />)}</ul>
      {faltam.length > PRIMEIRAS && <button type="button" className="botao" aria-expanded={todas} onClick={() => mostrar(!todas)}>{todas ? 'Mostrar menos' : `Mostrar mais ${faltam.length - PRIMEIRAS}`}</button>}
    </div>
  );
}
