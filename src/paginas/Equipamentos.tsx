import { useState } from 'react';
import { normalizar } from '../data/busca';
import { fichas, minerais, ouro } from '../data/dados';
import { ALCANCE, amuletos, aneis, armas, botas, CAMINHO, CUSTO_FORJA, DUPLAS, ENCANTOS, ferramentas, forjar, GEMAS, JEITO, NOME_GRUPO_ANEL, NOME_TIPO_ARMA, outras, varas, type Arma, type Gema, type GrupoAnel, type TipoArma } from '../data/equipamentos';
import { alvoInicial, useAlvo } from '../nucleo/alvo';
import { Elo } from '../nucleo/Transicao';
import { Folha, Guias } from './Comuns';

type Aba = 'ferramentas' | 'armas' | 'forja' | 'botas' | 'aneis' | 'amuletos';
const ABAS: { id: Aba; nome: string }[] = [{ id: 'ferramentas', nome: 'Ferramentas' }, { id: 'armas', nome: 'Armas' }, { id: 'forja', nome: 'Forja' }, { id: 'botas', nome: 'Botas' }, { id: 'aneis', nome: 'Anéis' }, { id: 'amuletos', nome: 'Amuletos' }];
const tem = (l: { id: string }[], id: string) => l.some((x) => x.id === id);
const abaDe = (id: string): Aba | undefined => ABAS.some((a) => a.id === id) ? id as Aba : tem(armas, id) ? 'armas' : tem(botas, id) ? 'botas' : tem(aneis, id) ? 'aneis' : tem(amuletos, id) ? 'amuletos' : tem(ferramentas, id) || tem(varas, id) || tem(outras, id) ? 'ferramentas' : undefined;
const porNome = new Map([...Object.values(fichas), ...minerais.map((m) => ({ ...m, pagina: `/minerais/${m.id}` }))].map((f) => [f.nome, f]));
const sinal = (n: number) => (n > 0 ? `+${n}` : String(n).replace('-', '−'));

export default function Equipamentos() {
  const [aba, setAba] = useState<Aba>(() => abaDe(alvoInicial()) ?? 'ferramentas');
  useAlvo((id) => { const a = abaDe(id); if (a) setAba(a); });
  return (
    <Folha titulo="Equipamentos" tema="madeira" classe="equipamentos" resumo="O que melhorar primeiro, onde achar cada peça e quanto custa." figura={<><img src="/sprites/equipamentos/ferramentas/pickaxe-iridium.png" alt="" /><img src="/sprites/equipamentos/armas/galaxy-sword.png" alt="" /></>}>
      <Guias rotulo="Tipo de equipamento" valor={aba} mudar={setAba} opcoes={ABAS} />
      <div className="eq-aba" key={aba} id={aba}>{aba === 'ferramentas' ? <Ferramentas /> : aba === 'armas' ? <Armas /> : aba === 'forja' ? <Forja /> : aba === 'botas' ? <Botas /> : aba === 'aneis' ? <Aneis /> : <Amuletos />}</div>
    </Folha>
  );
}

function Material({ nome, quantidade }: { nome: string; quantidade: number }) {
  const f = porNome.get(nome), d = <>{f?.imagem && <img data-voa src={f.imagem} alt="" />}<span>{quantidade} {quantidade > 1 ? nome.replace(/^Barra/, 'Barras') : nome}</span></>;
  return f?.pagina ? <Elo para={f.pagina}>{d}</Elo> : <span>{d}</span>;
}

function Ferramentas() {
  const [id, setId] = useState(() => ferramentas.find((f) => f.id === alvoInicial())?.id ?? 'watering-can'), [nivel, setNivel] = useState(1), f = ferramentas.find((x) => x.id === id)!, i = Math.min(nivel, f.niveis.length - 1), n = f.niveis[i]!;
  useAlvo((alvo) => { if (tem(ferramentas, alvo)) setId(alvo); });
  const total = f.niveis.slice(0, i + 1).reduce((s, x) => s + (x.preco ?? 0), 0), mapa = f.id === 'hoe' || f.id === 'watering-can';
  return <>
    <section><h2>Melhore na ferraria do Clint</h2><p className="chamada">Você entrega a ferramenta e busca 2 dias depois. Escolha uma e suba o nível para ver o que muda.</p>
      <div className="eq-escolhe" role="group" aria-label="Ferramenta">{ferramentas.map((x) => <button key={x.id} id={x.id} type="button" aria-pressed={x.id === id} onClick={() => setId(x.id)}><img src={x.niveis.findLast((y) => y.imagem)!.imagem!} alt="" /><span>{x.nome}</span></button>)}</div>
      <div className="eq-ferramenta">
        <div className="eq-figura" key={`${id}${i}`} aria-hidden="true">{n.imagem ? <img src={n.imagem} alt="" /> : <img src="/sprites/cena/caixa.png" alt="" />}</div>
        <div className="eq-texto">
          <h3>{f.nome} <span lang="en">{f.ingles}</span></h3><p>{f.para}</p>
          <div className="eq-niveis" role="group" aria-label="Nível da ferramenta">{f.niveis.map((x, k) => <button key={x.metal} type="button" data-metal={x.metal} aria-pressed={k === i} onClick={() => setNivel(k)}>{x.metal}</button>)}</div>
          <div aria-live="polite" className="eq-agora"><p className="eq-faz">{n.faz}</p>
            {n.preco !== null && n.material ? <p className="eq-custo"><strong>{ouro(n.preco)}</strong><Material {...n.material} /></p> : <p className="eq-custo"><strong>Sem custo</strong><span>{f.id === 'pan' ? 'Presente do Willy' : 'Você já começa com ela'}</span></p>}
            {total > (n.preco ?? 0) && <p>Somando todos os níveis até aqui: {ouro(total)}.</p>}</div>
        </div>
        {mapa && <Alcance n={i} agua={f.id === 'watering-can'} />}
      </div>
      <ul className="eq-dicas"><li><strong>Regador</strong>Entregue na véspera de um dia de chuva. Assim nada fica sem água.</li><li><strong>Machado</strong>Com o de aço, você corta o tronco que fecha o Bosque Secreto e pega madeira de lei todo dia.</li><li><strong>Picareta</strong>É a que mais acelera as Minas. Para muita gente, a primeira melhoria.</li></ul>
    </section>
    <section><h2>Varas de pesca</h2><Lista itens={varas} direita={(v) => <><b>{v.preco ? ouro(v.preco) : 'Não se compra'}</b>{v.pesca && <small>Pesca nível {v.pesca}</small>}</>} /></section>
    <section><h2>Outras ferramentas</h2><Lista itens={outras} direita={(v) => <b>{v.preco ? ouro(v.preco) : 'Não se compra'}</b>} /></section>
  </>;
}

/** Quadradinhos de terra que a enxada ou o regador pegam de uma vez. */
function Alcance({ n, agua }: { n: number; agua: boolean }) {
  const [largura, frente] = ALCANCE[n]!, lados = (largura - 1) / 2;
  return <figure className="eq-alcance"><div role="img" aria-label={`Pega ${largura * frente} ${largura * frente === 1 ? 'quadrado' : 'quadrados'}: ${largura} de largura por ${frente} para a frente`} data-agua={agua || undefined}>
    {Array.from({ length: 35 }, (_, k) => { const y = k % 5, x = Math.floor(k / 5), dentro = 6 - x < frente && Math.abs(y - 2) <= lados; return <i key={k} data-dentro={dentro || undefined} style={{ '--i': 6 - x + Math.abs(y - 2) } as React.CSSProperties} />; })}</div>
    <figcaption>{largura * frente} {largura * frente === 1 ? 'quadrado' : 'quadrados'} por vez{n > 0 && ', segurando o botão'}</figcaption></figure>;
}

function Lista<T extends { id: string; nome: string; ingles: string; imagem: string; faz: string; onde?: string }>({ itens, direita }: { itens: T[]; direita?: (x: T) => React.ReactNode }) {
  return <ul className="eq-lista">{itens.map((x) => <li key={x.id} id={x.id}><img src={x.imagem} alt="" loading="lazy" /><div><strong>{x.nome}</strong><em lang="en">{x.ingles}</em><p>{x.faz}</p>{x.onde && <small>{x.onde}</small>}</div>{direita && <div className="eq-direita">{direita(x)}</div>}</li>)}</ul>;
}

const MAIOR = Math.max(...armas.map((a) => a.dano?.[1] ?? 0));
function Dano({ dano, base }: { dano: [number, number]; base?: [number, number] }) {
  return <span className="eq-dano"><i style={{ left: `${(dano[0] / (MAIOR * 1.3)) * 100}%`, width: `${((dano[1] - dano[0] + 1) / (MAIOR * 1.3)) * 100}%` }} />{base && <u style={{ left: `${(base[0] / (MAIOR * 1.3)) * 100}%`, width: `${((base[1] - base[0] + 1) / (MAIOR * 1.3)) * 100}%` }} />}</span>;
}
type Ordem = 'dano' | 'velocidade' | 'critico' | 'nivel';
const ORDENS: { id: Ordem; nome: string; valor: (a: Arma) => number }[] = [
  { id: 'dano', nome: 'Maior dano', valor: (a) => (a.dano ? a.dano[0] + a.dano[1] : 0) }, { id: 'velocidade', nome: 'Mais rápida', valor: (a) => a.velocidade }, { id: 'critico', nome: 'Mais crítico', valor: (a) => a.critico }, { id: 'nivel', nome: 'Começo do jogo', valor: (a) => -(a.nivel ?? 0) },
];
function Armas() {
  const alvo = armas.find((a) => a.id === alvoInicial()), [tipo, setTipo] = useState<TipoArma | 'todas'>(alvo?.tipo ?? 'espada'), [ordem, setOrdem] = useState<Ordem>('dano'), [texto, setTexto] = useState(''), t = normalizar(texto), valor = ORDENS.find((o) => o.id === ordem)!.valor;
  useAlvo((id) => { const a = armas.find((x) => x.id === id); if (a) { setTipo(a.tipo); setTexto(''); } });
  const vistas = armas.filter((a) => (tipo === 'todas' || t ? true : a.tipo === tipo) && (!t || normalizar(`${a.nome} ${a.ingles} ${a.onde}`).includes(t))).toSorted((a, b) => valor(b) - valor(a) || ORDENS[0]!.valor(b) - ORDENS[0]!.valor(a));
  return <>
    <section><h2>Um caminho que funciona</h2><p className="chamada">Cinco espadas, na ordem. São as que têm lugar certo para achar, sem depender de sorte.</p>
      <ol className="eq-caminho">{CAMINHO.map((c) => { const a = armas.find((x) => x.id === c.id)!; return <li key={c.id}><img src={a.imagem} alt="" loading="lazy" /><strong>{a.nome}</strong><b>{a.dano![0]} a {a.dano![1]} de dano</b><p>{c.quando}</p></li>; })}</ol></section>
    <section><h2>Todas as armas</h2>
      <div className="eq-filtros"><Guias rotulo="Tipo de arma" valor={tipo} mudar={(v) => { setTipo(v); setTexto(''); }} opcoes={[...(Object.keys(NOME_TIPO_ARMA) as TipoArma[]).map((id) => ({ id: id as TipoArma | 'todas', nome: NOME_TIPO_ARMA[id], nota: armas.filter((a) => a.tipo === id).length })), { id: 'todas' as const, nome: 'Todas', nota: armas.length }]} />
        <label className="escolha">Ordem<select value={ordem} onChange={(e) => setOrdem(e.target.value as Ordem)}>{ORDENS.map((o) => <option key={o.id} value={o.id}>{o.nome}</option>)}</select></label>
        <input className="campo" type="search" value={texto} onChange={(e) => setTexto(e.target.value)} placeholder="Nome ou lugar" aria-label="Procurar arma por nome ou lugar" /></div>
      {tipo !== 'todas' && !t && <p className="eq-jeito">{JEITO[tipo]}</p>}
      <p className="so-leitor" role="status">{vistas.length} armas</p>
      {vistas.length === 0 ? <div className="vazio"><p>Nenhuma arma com “{texto}”.</p><button type="button" className="botao" onClick={() => setTexto('')}>Limpar</button></div> :
        <ul className="eq-armas">{vistas.map((a) => <li key={a.id} id={a.id}><img src={a.imagem} alt="" loading="lazy" /><div className="eq-arma-nome"><strong>{a.nome}</strong><em lang="en">{a.ingles}</em><small>{a.onde}</small></div>
          {a.dano ? <div className="eq-arma-dano"><b>{a.dano[0] === a.dano[1] ? a.dano[0] : `${a.dano[0]} a ${a.dano[1]}`}</b> de dano<Dano dano={a.dano} /></div> : <div className="eq-arma-dano">O dano depende da munição</div>}
          <dl>{a.velocidade !== 0 && <div><dt>Velocidade</dt><dd data-ruim={a.velocidade < 0 || undefined}>{sinal(a.velocidade)}</dd></div>}{a.critico > 0.02 && <div><dt>Crítico</dt><dd>{(a.critico * 100).toLocaleString('pt-BR')}%</dd></div>}{a.defesa > 0 && <div><dt>Defesa</dt><dd>+{a.defesa}</dd></div>}</dl></li>)}</ul>}
      <p className="nota">A chance de crítico só aparece quando passa dos 2% normais.</p></section>
  </>;
}

const FORJAVEIS = armas.filter((a) => a.dano).toSorted((a, b) => (b.dano![1]) - (a.dano![1]));
function Forja() {
  const [id, setId] = useState('infinity-blade'), [pedras, setPedras] = useState<Gema[]>(['ruby', 'ruby']), arma = armas.find((a) => a.id === id)!, r = forjar(arma, pedras), cheia = pedras.length === 3;
  const imagem = (g: Gema) => `/sprites/${g === 'jade' ? 'minerais/jade' : `itens/${g}`}.png`;
  return <>
    <section><h2>Monte a sua arma</h2><p className="chamada">A forja fica no topo do vulcão, na Ilha Gengibre. Cada arma aceita 3 pedras, e a conta é em Fragmentos de Brasa.</p>
      <div className="eq-forja">
        <div className="eq-bancada"><label className="escolha">Arma<select value={id} onChange={(e) => setId(e.target.value)}>{FORJAVEIS.map((a) => <option key={a.id} value={a.id}>{a.nome}</option>)}</select></label>
          <div className="eq-brasa"><img key={id} src={arma.imagem} alt="" /></div>
          <ol className="eq-encaixes" aria-label="Pedras colocadas">{[0, 1, 2].map((k) => { const g = pedras[k]; return <li key={k}>{g ? <button type="button" aria-label={`Tirar ${GEMAS.find((x) => x.id === g)!.nome}`} onClick={() => setPedras(pedras.filter((_, j) => j !== k))}><img src={imagem(g)} alt="" /></button> : <span aria-label="Encaixe vazio">{CUSTO_FORJA[k]}</span>}</li>; })}</ol></div>
        <div className="eq-pedras"><h3>{cheia ? 'Toque numa pedra colocada para tirar' : 'Escolha uma pedra'}</h3>
          <ul>{GEMAS.map((g) => <li key={g.id}><button type="button" disabled={cheia} onClick={() => setPedras([...pedras, g.id])}><img src={imagem(g.id)} alt="" /><span><strong>{g.nome}</strong><small>{g.efeito}</small></span></button></li>)}</ul></div>
        <div className="eq-saida" aria-live="polite"><p className="eq-saida-dano"><b>{r.dano![0]} a {r.dano![1]}</b> de dano{r.dano![0] !== arma.dano![0] && <small>Antes: {arma.dano![0]} a {arma.dano![1]}</small>}</p><Dano dano={r.dano!} base={arma.dano!} />
          {r.efeitos.length > 0 ? <ul>{r.efeitos.map((e) => <li key={e}>{e}</li>)}</ul> : <p>Sem melhorias ainda.</p>}
          <p className="eq-saida-custo"><img src="/sprites/itens/cinder-shard.png" alt="" /><span><b>{r.custo}</b> Fragmentos de Brasa</span></p></div>
      </div>
      <ul className="eq-dicas"><li><strong>Com diamante</strong>Um diamante preenche os encaixes livres com melhorias sorteadas, por 10 fragmentos. É o jeito mais barato.</li><li><strong>Mudou de ideia?</strong>A própria forja desfaz as melhorias e devolve parte dos fragmentos.</li><li><strong>Com Dente de Dragão</strong>Dá um bônus extra sorteado, por 10 fragmentos, sem gastar encaixe. As armas da Galáxia e do Infinito não aceitam.</li><li><strong>Dois anéis em um</strong>Junte dois anéis diferentes por 20 fragmentos. Assim você usa o efeito de quatro.</li></ul></section>
    <section><h2>Da Galáxia ao Infinito</h2><p className="chamada">Espada, adaga e martelo da Galáxia aceitam 3 Almas da Galáxia, uma por vez, por 20 fragmentos cada. Na terceira, viram armas do Infinito.</p>
      <ol className="eq-infinito">{([['galaxy-sword', 'infinity-blade'], ['galaxy-dagger', 'infinity-dagger'], ['galaxy-hammer', 'infinity-gavel']] as const).map(([de, para]) => { const a = armas.find((x) => x.id === de)!, b = armas.find((x) => x.id === para)!; return <li key={de}><img src={a.imagem} alt="" loading="lazy" /><span className="eq-almas" aria-hidden="true"><i /><i /><i /></span><img src={b.imagem} alt="" loading="lazy" /><p><strong>{b.nome}</strong>{b.dano![0]} a {b.dano![1]} de dano. Antes, {a.dano![0]} a {a.dano![1]}.</p></li>; })}</ol></section>
    <section><h2>Encantamentos</h2><p className="chamada">Um Fragmento Prismático e 20 Fragmentos de Brasa dão um efeito sorteado. Não gostou? Pague de novo e tente outro. Os nomes estão em inglês porque não achamos a tradução oficial.</p>
      {(['armas', 'ferramentas'] as const).map((em) => <div key={em} className="eq-encantos"><h3>{em === 'armas' ? 'Em armas' : 'Em ferramentas'}</h3><ul>{ENCANTOS.filter((e) => e.em === em).map((e) => <li key={e.ingles}><strong>{e.faz}</strong><span lang="en">{e.ingles}</span><small>{e.serve}</small></li>)}</ul></div>)}</section>
  </>;
}

function Botas() {
  const soma = (b: { defesa: number; imunidade: number }) => b.defesa + b.imunidade;
  return <section><h2>Botas, da melhor para a mais simples</h2><p className="chamada">Defesa diminui o dano. Imunidade evita efeitos ruins, como veneno e lentidão.</p>
    <ul className="eq-botas">{botas.toSorted((a, b) => soma(b) - soma(a)).map((b) => <li key={b.id} id={b.id}><img src={b.imagem} alt="" loading="lazy" /><div className="eq-arma-nome"><strong>{b.nome}</strong><em lang="en">{b.ingles}</em><small>{b.onde}</small></div><Pontos n={b.defesa} nome="Defesa" cor="defesa" /><Pontos n={b.imunidade} nome="Imunidade" cor="imunidade" /></li>)}</ul>
    <p className="nota">Gosta da aparência de uma e dos números de outra? A máquina de costura, na casa da Emily, passa os números de um par para o outro.</p></section>;
}
const Pontos = ({ n, nome, cor }: { n: number; nome: string; cor: string }) => <div className="eq-pontos" data-cor={cor}><span>{nome} <b>{n}</b></span><i aria-hidden="true">{Array.from({ length: 8 }, (_, i) => <u key={i} data-tem={i < n || undefined} />)}</i></div>;

function Aneis() {
  const [grupo, setGrupo] = useState<GrupoAnel | 'todos'>('todos'), vistos = aneis.filter((a) => grupo === 'todos' || a.grupo === grupo);
  useAlvo((id) => { if (tem(aneis, id)) setGrupo('todos'); });
  return <>
    <section><h2>Três duplas para usar</h2><ul className="eq-duplas">{DUPLAS.map((d) => <li key={d.nome}><span>{d.aneis.map((id) => <img key={id} src={aneis.find((a) => a.id === id)!.imagem} alt="" loading="lazy" />)}</span><strong>{d.nome}</strong><b>{d.aneis.map((id) => aneis.find((a) => a.id === id)!.nome).join(' e ')}</b><p>{d.motivo}</p></li>)}</ul></section>
    <section><h2>Todos os anéis</h2><Guias rotulo="Para que serve" valor={grupo} mudar={setGrupo} opcoes={[{ id: 'todos', nome: 'Todos', nota: aneis.length }, ...(Object.keys(NOME_GRUPO_ANEL) as GrupoAnel[]).map((id) => ({ id: id as GrupoAnel | 'todos', nome: NOME_GRUPO_ANEL[id], nota: aneis.filter((a) => a.grupo === id).length }))]} />
      <Lista itens={vistos} direita={(a) => <>{a.preco && <b>{ouro(a.preco)}</b>}{a.pagina && <Elo para={a.pagina} aria-label={`Ver a receita: ${a.nome}`}>Ver receita</Elo>}</>} /></section>
  </>;
}

function Amuletos() {
  return <section><h2>Amuletos</h2><p className="chamada">O espaço para usar um aparece com a Maestria de Combate. Depois disso, monstros e baús podem largar amuletos.</p>
    <Lista itens={amuletos} direita={(a) => <small>{a.reforja ? 'Dá para reforjar' : 'Sempre igual'}</small>} />
    <ul className="eq-dicas"><li><strong>Números sorteados</strong>Dois amuletos iguais podem ter forças diferentes. Leia a descrição antes de vender.</li><li><strong>Reforjar</strong>A Bigorna, que vem com a Maestria de Combate, sorteia os números de novo por 3 Barras de Irídio.</li></ul></section>;
}
