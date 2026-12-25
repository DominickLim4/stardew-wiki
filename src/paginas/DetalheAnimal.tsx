import { useState } from 'react';
import { useParams } from 'react-router';
import { rendeNaEstacao } from '../data/criacao';
import { animais, DIAS_DA_ESTACAO, NOME_ANIMAL, ouro, tempoDeJogo } from '../data/dados';
import { GRAVACOES } from '../data/gravacoes';
import type { Animal, ProdutoAnimal } from '../data/tipos';
import { Licao } from '../nucleo/Licao';
import { Detalhe } from './Detalhe';
import { Item, ListaItens } from './Itens';
import NaoEncontrada from './NaoEncontrada';

const COLETA = { chao: 'Fica no chão do galinheiro ou celeiro', balde: 'Com o balde de leite', tesoura: 'Com a tesoura', cavar: 'O próprio animal desenterra, solto ao ar livre' };

function Caminho({ a, p, titulo }: { a: Animal; p: ProdutoAnimal; titulo: string }) {
  return (
    <li>
      <h3>{titulo}</h3>
      <div className="caminho">
        <span className="caminho-bicho"><img src={a.imagem} alt="" /></span>
        <Item item={p.item} nota={`Cru: ${ouro(p.venda)}`} />
        {p.vira && <><span className="caminho-maquina"><Item item={p.vira.maquina} nota={tempoDeJogo(p.vira.minutos)} /></span><Item item={p.vira.item} quantidade={p.vira.quantidade} nota={`Vale ${ouro(p.vira.venda)}`} /></>}
      </div>
    </li>
  );
}

function Rendimento({ a }: { a: Animal }) {
  const [quantos, setQuantos] = useState(4), [maquina, setMaquina] = useState(false);
  const usa = maquina && !!a.produto!.vira, r = rendeNaEstacao(a, quantos, usa)!;
  return (
    <section className="rendimento">
      <h2>Quanto rende em uma estação</h2>
      <div className="rendimento-campos">
        <label><span>{quantos} {quantos === 1 ? 'animal' : 'animais'}</span><input type="range" min={1} max={12} value={quantos} onChange={(e) => setQuantos(Number(e.target.value))} aria-label="Quantos animais" /></label>
        {a.produto!.vira && <div className="estacoes" role="group" aria-label="Como vender"><button type="button" aria-pressed={!maquina} onClick={() => setMaquina(false)}>Vender cru</button><button type="button" aria-pressed={maquina} onClick={() => setMaquina(true)}>Passar na máquina</button></div>}
      </div>
      <div className="pasto" aria-hidden="true">{Array.from({ length: quantos }, (_, i) => <img key={i} src={a.imagem} alt="" style={{ '--i': i } as React.CSSProperties} />)}</div>
      <p className="calculadora-conta" role="status">{r.unidades.toLocaleString('pt-BR')} vezes {ouro(r.unidade)} em {DIAS_DA_ESTACAO} dias. <strong>Entram {ouro(r.total)}</strong></p>
      {r.diasParaPagar && <p>{usa ? 'Passando na máquina' : 'Vendendo cru'}, cada animal se paga em cerca de {r.diasParaPagar} dias, já contando o tempo de crescer.</p>}
      <p className="nota">Conta com animal adulto e bem cuidado, qualidade comum e sem o produto especial.{a.coleta === 'cavar' ? ' Porco não acha trufa na chuva nem no inverno.' : ''} Sem grama no pasto, some um feno por animal por dia.</p>
    </section>
  );
}

export default function DetalheAnimal() {
  const { id } = useParams();
  const a = animais.find((x) => x.id === id);
  if (!a) return <NaoEncontrada />;
  const licao = GRAVACOES.find((g) => g.id === ({ balde: 'ordenhar', tesoura: 'tosquiar' } as Record<string, string>)[a.coleta ?? '']) ?? GRAVACOES.find((g) => g.id === 'carinho')!;
  const casa = a.casas.at(-1);
  return (
    <Detalhe
      tema="pasto" secao={{ nome: 'Animais', caminho: '/animais' }} lista={animais} atual={a.id} nome={a.nome} ingles={a.ingles} imagem={a.imagem} resposta={`${a.obter}.`}
      fatos={[
        ...(a.preco ? [['Preço', ouro(a.preco)] as [string, string]] : []), ['Mora no', casa?.nome ?? (a.tipo === 'companheiro' ? 'Sua fazenda' : NOME_ANIMAL[a.tipo])],
        ...(a.cresce ? [['Fica adulto em', `${a.cresce} dias`] as [string, string]] : []), ...(a.intervalo ? [['Produz', a.intervalo === 1 ? 'Todo dia' : `A cada ${a.intervalo} dias`] as [string, string]] : []), ...(a.coleta ? [['Como coletar', COLETA[a.coleta]] as [string, string]] : []),
      ]}
    >
      {a.produto && <section><h2>Do bicho ao dinheiro</h2><ul className="caminhos"><Caminho a={a} p={a.produto} titulo="Todo animal adulto" />{a.especial && <Caminho a={a} p={a.especial} titulo="Com bastante amizade" />}</ul></section>}
      {a.produto && <Rendimento key={a.id} a={a} />}
      {a.variantes.length > 1 && <section><h2>Escolha o seu</h2><ul className="variantes">{a.variantes.map((v, i) => <li key={v}><img src={v} alt={`${a.nome}, opção ${i + 1}`} loading="lazy" /></li>)}</ul></section>}
      {a.casas.length > 0 && (
        <section><h2>{a.casas.length > 1 ? 'A casa, por etapas' : 'O que construir'}</h2>
          <ol className="predios">{a.casas.map((c) => (
            <li key={c.nome}><img src={c.imagem} alt="" loading="lazy" /><div><h3>{c.nome}</h3><p>{ouro(c.ouro)}, pronto em {c.dias} dias{c.vagas ? `, cabem ${c.vagas} animais` : ''}.</p><ListaItens lista={c.materiais} /></div></li>
          ))}</ol>
          <p className="nota">Tudo se encomenda na loja da Robin.</p>
        </section>
      )}
      {a.produto && <section><h2>Veja como se faz</h2><Licao licao={licao} /></section>}
    </Detalhe>
  );
}
