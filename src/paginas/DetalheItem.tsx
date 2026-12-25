import { useParams } from 'react-router';
import { itens, listaEstacoes } from '../data/dados';
import { Elo } from '../nucleo/Transicao';
import { Detalhe, QuemAma } from './Detalhe';
import { Usos } from './Itens';
import NaoEncontrada from './NaoEncontrada';

export default function DetalheItem() {
  const { id } = useParams();
  const i = itens.find((x) => x.id === id);
  if (!i) return <NaoEncontrada />;
  return (
    <Detalhe
      tema="verde" secao={{ nome: 'Itens', caminho: '/itens' }} lista={itens} atual={i.id} nome={i.nome} ingles={i.ingles} imagem={i.imagem} resposta={`${i.onde}.`}
      fatos={[...(i.estacoes ? [['Quando', listaEstacoes(i.estacoes)] as [string, string]] : []), ...(i.de ? [['Vem de', <Elo key="de" para={i.de.pagina}>{i.de.nome}</Elo>] as [string, React.ReactNode]] : [])]}
    >
      <Usos ingles={i.ingles} />
      <QuemAma caminho={i.pagina!} />
    </Detalhe>
  );
}
