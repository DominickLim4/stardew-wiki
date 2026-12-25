import { useState } from 'react';
import { CASA_ETAPAS, COMO_COMECA, COMODOS, FASES_FILHO, PASSOS, QUARTOS } from '../data/casamento';
import { moradores, nomeEstacao, ouro } from '../data/dados';
import dadosGente from '../data/mundo/gente.json';
import type { Gente } from '../data/tiposMundo';
import { alvoInicial, useAlvo } from '../nucleo/alvo';
import { Elo } from '../nucleo/Transicao';
import { Citados, Folha, Guias, Peca, Surpresa } from './Comuns';

const GENTE = dadosGente as unknown as Record<string, Gente>, PARES = moradores.filter((m) => m.casavel || m.id === 'krobus');
type Aba = 'namoro' | 'casado' | 'filhos' | 'casa';
const ABAS: { id: Aba; nome: string }[] = [{ id: 'namoro', nome: 'Namoro' }, { id: 'casado', nome: 'Vida de casado' }, { id: 'filhos', nome: 'Filhos' }, { id: 'casa', nome: 'Casa e reformas' }];
const abaDe = (id: string): Aba | undefined => ABAS.find((a) => a.id === id)?.id ?? (PARES.some((p) => p.id === id) ? 'namoro' : CASA_ETAPAS.some((c) => c.id === id) ? 'casa' : undefined);

export default function Casamento() {
  const [aba, setAba] = useState<Aba>(() => abaDe(alvoInicial()) ?? 'namoro');
  useAlvo((id) => { const a = abaDe(id); if (a) setAba(a); });
  return (
    <Folha titulo="Casamento e casa" tema="tomate" classe="casamento" resumo="Do primeiro presente ao quarto do bebê, e o que cada reforma muda." figura={<img src="/sprites/itens/bouquet.png" alt="" />}>
      <Guias rotulo="Assunto" valor={aba} mudar={setAba} opcoes={ABAS} />
      <div className="cs-aba" key={aba} id={aba}>{aba === 'namoro' ? <Namoro /> : aba === 'casado' ? <Casado /> : aba === 'filhos' ? <Filhos /> : <Casa />}</div>
    </Folha>
  );
}

function Namoro() {
  return <>
    <section><h2>Do oi ao altar, em 6 passos</h2>
      <ol className="cs-passos">{PASSOS.map((p) => <li key={p.nome}><span className="cs-coracao"><i aria-hidden="true" />{p.coracoes}{p.coracoes !== 'Fim' && <span className="so-leitor"> corações</span>}</span><img src={p.imagem} alt="" loading="lazy" /><div><h3>{p.nome}</h3><p>{p.faca}</p><small>{p.onde}</small></div></li>)}</ol></section>
    <Par />
    <section><h2>Dúvidas comuns</h2><ul className="cs-duvidas">
      <li><strong>Posso casar com qualquer pessoa?</strong>Sim, com as 12 pessoas solteiras. O seu personagem pode ser homem ou mulher, tanto faz.</li>
      <li><strong>Dá para namorar mais de uma?</strong>Dá, até casar. Mas tem um risco. <Surpresa chamada="Mostrar o que pode acontecer">Se você namorar todas as pessoas do mesmo grupo e vir todos os eventos de 10 corações, elas se juntam para tirar satisfação e ficam uma semana sem falar com você. Levar um Pé de Coelho no bolso evita a briga.</Surpresa></li>
      <li><strong>Como termino um namoro?</strong>Entregue um Buquê Murcho. Ele sai da fornalha: coloque um buquê com 1 carvão.</li>
      <li><strong>E o Krobus?</strong>Ele não casa, mas pode morar com você. Com 10 corações, troque 200 Essências Nulas pelo Pingente de Fantasma Nulo, na barraca do deserto.</li>
    </ul></section>
  </>;
}

function Par() {
  const [id, setId] = useState(() => PARES.find((p) => p.id === alvoInicial())?.id ?? PARES[0]!.id), m = PARES.find((p) => p.id === id)!, g = GENTE[id]!;
  useAlvo((alvo) => { if (PARES.some((p) => p.id === alvo)) setId(alvo); });
  return (
    <section className="cs-par" aria-labelledby="titulo-par"><h2 id="titulo-par">Com quem?</h2><p className="chamada">Escolha uma pessoa para ver os presentes, os eventos e o quarto que ela traz.</p>
      <div className="cs-gente" role="group" aria-label="Pessoa">{PARES.map((p) => <button key={p.id} id={p.id} type="button" aria-pressed={p.id === id} onClick={() => setId(p.id)}><img src={p.imagem} alt="" loading="lazy" /><span>{p.nome}</span></button>)}</div>
      <div className="cs-ficha" key={id}>
        <div className="cs-quem"><h3>{m.nome}</h3><p>{g.abre}</p>
          {m.aniversario && <p>Aniversário: <strong>{m.aniversario.dia} {m.aniversario.estacao === 'primavera' ? 'da' : 'do'} {nomeEstacao(m.aniversario.estacao).toLowerCase()}</strong></p>}
          <Elo para={`/moradores/${id}`} className="botao">Ver rotina e história</Elo></div>
        <figure className="cs-quarto"><img src={QUARTOS[id]} alt={`Quarto ${id === 'krobus' ? 'que o Krobus monta' : `de ${m.nome}`} na sua casa`} loading="lazy" /><figcaption>O cômodo que aparece na sua casa</figcaption></figure>
        <div className="cs-presentes"><h4>Presentes que ama</h4><ul className="lista-itens">{m.ama.slice(0, 6).map((a) => <li key={a.ingles}><Peca item={a} /></li>)}</ul>{g.gosta.length > 0 && <><h4>Também gosta</h4><Citados itens={g.gosta.slice(0, 6)} /></>}</div>
        <div className="cs-eventos"><h4>Como ver cada evento</h4><ol>{COMO_COMECA[id]!.map(([c, como]) => { const conta = g.eventos.find((e) => e.coracoes === c); return <li key={c}><span className="cs-coracao"><i aria-hidden="true" />{c}<span className="so-leitor"> corações</span></span><div><p>{como}</p>{conta && <Surpresa chamada="O que acontece">{conta.texto}</Surpresa>}</div></li>; })}</ol>
          <p className="nota">Os eventos de 14 corações só acontecem depois do casamento. Quando a dica diz “com a pessoa lá”, confira a hora na rotina dela.</p></div>
      </div>
    </section>
  );
}

function Casado() {
  return <>
    <section><h2>O que muda depois do sim</h2><ul className="cs-duvidas">
      <li><strong>Um quarto novo</strong>A pessoa se muda para a sua casa e monta um cômodo com o jeito dela. Do lado de fora, também ganha um cantinho no quintal.</li>
      <li><strong>Ajuda na fazenda</strong>Em alguns dias, você acorda com tudo regado, animais alimentados ou cercas consertadas. Quanto mais corações, mais ajuda.</li>
      <li><strong>Café da manhã</strong>De vez em quando, ela entrega um prato pronto quando você fala com ela.</li>
      <li><strong>De 10 para 14 corações</strong>O limite de amizade sobe. Com 14, abre um último evento.</li>
    </ul></section>
    <section><h2>Uma rotina curta e feliz</h2><ol className="cs-rotina">
      <li><img src="/sprites/moradores/abigail.png" alt="" /><strong>Converse e dê um beijo</strong><p>Todo dia, logo ao acordar. Um dia sem conversa tira amizade.</p></li>
      <li><img src="/sprites/plantacoes/morango.png" alt="" /><strong>Dê presentes</strong><p>Casado, o limite de 2 por semana acaba: vale um por dia.</p></li>
      <li><img src="/sprites/mundo/fruta-estrela.png" alt="" /><strong>Chegue a 12 corações e meio</strong><p>Nesse ponto, ela dá uma Fruta-estrela, que aumenta sua energia para sempre.</p></li>
    </ol></section>
    <section><h2>Quando dá errado</h2><ul className="cs-duvidas">
      <li><strong>Ciúme</strong>Dar presente a outra pessoa solteira pode deixar quem casou com você com ciúme, e a amizade cai.</li>
      <li><strong>Divórcio</strong>Assine o livro na casa do prefeito. Custa 50.000 ouros e vale a partir da manhã seguinte. Até a noite, dá para cancelar.</li>
      <li><strong>Depois do divórcio</strong>A pessoa volta para a casa dela e não quer mais conversa. <Surpresa chamada="Existe um jeito de recomeçar?">Sim. Na cabana da Bruxa, o Templo Negro da Memória apaga o passado por 30.000 ouros. A pessoa esquece tudo, e vocês podem começar de novo.</Surpresa></li>
    </ul></section>
  </>;
}

function Filhos() {
  const [dia, setDia] = useState(0), i = FASES_FILHO.findLastIndex((f) => dia >= f.dia), fase = FASES_FILHO[i]!;
  return <>
    <section><h2>O que precisa para ter filhos</h2><ul className="cs-precisa">
      <li><strong>Segunda reforma</strong>É ela que traz o quarto com berço. Se você tirou o berço, ponha de volta.</li>
      <li><strong>10 corações ou mais</strong>E pelo menos uma semana de casamento.</li>
      <li><strong>Um pouco de sorte</strong>Com isso pronto, há 1 chance em 20 por noite de surgir a pergunta: “Quer ter um filho?”.</li></ul>
      <p className="chamada">Disse sim? O bebê chega 14 dias depois. Casais do mesmo gênero adotam, com o mesmo prazo. Cabem dois filhos, e o segundo só vem quando o primeiro sai do berço.</p></section>
    <section><h2>Como eles crescem</h2>
      <div className="cs-cresce"><p aria-live="polite"><strong>{fase.nome}</strong>{fase.texto}</p>
        <label><span>Dias de vida: <b>{dia}</b></span><input type="range" min={0} max={60} value={dia} aria-valuetext={`${dia} dias, ${fase.nome}`} onChange={(e) => setDia(Number(e.target.value))} /></label>
        <ol>{FASES_FILHO.map((f, k) => <li key={f.nome} data-agora={k === i || undefined} data-passou={k < i || undefined} style={{ flexGrow: (FASES_FILHO[k + 1]?.dia ?? 61) - f.dia }}><button type="button" onClick={() => setDia(f.dia)}><b>{f.nome}</b><small>{k === 0 ? 'Ao nascer' : `${f.dia} dias`}</small></button></li>)}</ol></div>
      <p className="chamada">Eles não ajudam na fazenda nem saem de casa. Interagir todo dia aumenta o carinho deles.</p></section>
    <section><h2>E se eu me arrepender?</h2><Surpresa chamada="Mostrar (contém spoilers)"><p className="cs-aviso">Na cabana da Bruxa, o Altar Negro do Egoísmo transforma os filhos em pombos, em troca de um Fragmento Prismático. Eles vão embora para sempre, e não há como voltar atrás.</p></Surpresa></section>
  </>;
}

function Casa() {
  const [i, setI] = useState(() => Math.max(0, CASA_ETAPAS.findIndex((c) => c.id === alvoInicial()))), c = CASA_ETAPAS[i]!, [r, setR] = useState(0), sala = COMODOS[r]!;
  useAlvo((id) => { const k = CASA_ETAPAS.findIndex((x) => x.id === id); if (k >= 0) setI(k); });
  return <>
    <section><h2>As 3 obras da Robin</h2><p className="chamada">Uma depois da outra, sempre nesta ordem. Cada obra leva 3 dias, e você continua usando a casa.</p>
      <div className="cs-etapas" role="group" aria-label="Etapa da casa">{CASA_ETAPAS.map((x, k) => <button key={x.id} id={x.id} type="button" aria-pressed={k === i} onClick={() => setI(k)}>{x.nome}</button>)}</div>
      <div className="cs-casa"><div className="cs-casa-figura" data-porao={c.id === 'cellar' || undefined}><img key={c.id} src={c.imagem} alt="" /></div>
        <div aria-live="polite"><h3>{c.nome}</h3><p>{c.ganha}</p><ul className="cs-muda">{c.muda.map((m) => <li key={m}>{m}</li>)}</ul>
          <p className="cs-preco"><strong>{c.preco ? ouro(c.preco) : 'Já é sua'}</strong></p>{c.materiais.length > 0 && <ul className="lista-itens">{c.materiais.map((m) => <li key={m.ingles}><Peca item={m} quantidade={m.quantidade} nota={`${m.quantidade} unidades`} /></li>)}</ul>}</div></div></section>
    <section><h2>Reformas de cômodos</h2><p className="chamada">Aparecem no balcão da Robin depois da segunda reforma. Ficam prontas na hora e podem ser desfeitas.</p>
      <div className="cs-comodos"><ul role="group" aria-label="Reforma">{COMODOS.map((x, k) => <li key={x.id}><button type="button" aria-pressed={k === r} onClick={() => setR(k)}><strong>{x.nome}</strong><small>{x.preco ? ouro(x.preco) : 'De graça'}</small></button></li>)}</ul>
        <figure aria-live="polite"><img key={sala.id} src={sala.imagem} alt={`Planta da casa com a reforma ${sala.nome}`} loading="lazy" /><figcaption><strong>{sala.nome}</strong>{sala.faz}<em lang="en">{sala.ingles}</em></figcaption></figure></div>
      <p className="nota">Antes de desfazer uma reforma, tire os móveis e os baús do cômodo. A Robin não derruba paredes com coisas dentro.</p></section>
  </>;
}
