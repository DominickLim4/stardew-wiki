import { useParams } from 'react-router';
import { NOME_FONTE, ouro, receitas, tempoReal } from '../data/dados';
import { Detalhe, QuemAma } from './Detalhe';
import { Usos } from './Itens';
import NaoEncontrada from './NaoEncontrada';
import { Preparo } from './Preparo';

const EXPLICA: Record<string, string> = {
  Cultivo: 'plantar e regar gastam menos energia', Pesca: 'barra verde maior na pesca', Coleta: 'cortar árvore gasta menos energia', Mineração: 'minerar gasta menos energia', Sorte: 'mais chance de achados raros',
  Velocidade: 'você anda mais rápido', Defesa: 'os monstros tiram menos vida', Ataque: 'seus golpes tiram mais vida', 'Energia máxima': 'sua barra de energia fica maior', Magnetismo: 'puxa os itens de mais longe', Imunidade: 'protege contra efeitos ruins',
};

export default function DetalheReceita() {
  const { id } = useParams();
  const r = receitas.find((x) => x.id === id);
  if (!r) return <NaoEncontrada />;
  return (
    <Detalhe
      tema="tomate" secao={{ nome: 'Receitas', caminho: '/receitas' }} lista={receitas} atual={r.id} nome={r.nome} ingles={r.ingles} imagem={r.imagem}
      resposta={r.efeitos.length ? `Dá ${new Intl.ListFormat('pt-BR').format(r.efeitos.map((e) => `${e.nome.toLowerCase()} +${e.valor}`))}.` : `Recupera ${r.energia} de energia.`}
      fatos={[['Energia', `+${r.energia}`], ['Vida', `+${r.vida}`], ['Vende por', ouro(r.venda)], ...(r.duracao ? [['O efeito dura', tempoReal(r.duracao)] as [string, string]] : [])]}
    >
      <Preparo key={r.id} modo="fogao" ingredientes={r.ingredientes} nome={r.nome} imagem={r.imagem} />
      {r.efeitos.length > 0 && <section><h2>O que muda depois de comer</h2><ul className="efeitos">{r.efeitos.map((e) => <li key={e.nome}><b>+{e.valor}</b><span><strong>{e.nome}</strong>{EXPLICA[e.nome] && <small>{EXPLICA[e.nome]}</small>}</span></li>)}</ul>
        <p className="nota">Um prato por vez: comer outro com efeito troca o anterior. Uma bebida soma com o prato.</p></section>}
      <section><h2>Quem ensina</h2><ul className="fontes">{r.fontes.map((f) => <li key={f.texto}><small>{NOME_FONTE[f.tipo]}</small>{f.texto}</li>)}</ul>
        <p className="nota">Para cozinhar em casa, você precisa da cozinha, que vem na primeira ampliação feita pela Robin.</p></section>
      <Usos ingles={r.ingles} />
      <QuemAma caminho={`/receitas/${r.id}`} />
    </Detalhe>
  );
}
