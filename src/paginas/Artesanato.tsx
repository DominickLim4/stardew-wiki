import { useState } from 'react';
import { fabricacao, NOME_FABRICACAO, textoIngredientes } from '../data/dados';
import { GRAVACOES } from '../data/gravacoes';
import type { CategoriaFabricacao } from '../data/tipos';
import { Licao } from '../nucleo/Licao';
import { Catalogo, Opcoes } from './Catalogo';

const FONTES = [{ id: '', nome: 'Todas' }, { id: 'inicio', nome: 'Já vem sabendo' }, { id: 'nivel', nome: 'Subindo de nível' }, { id: 'amizade', nome: 'Amizade' }, { id: 'outra', nome: 'Lojas, pedidos e outros' }] as const;
const fonteDe = (t: string) => (t.startsWith('Você já sabe') ? 'inicio' : t.startsWith('Nível') ? 'nivel' : / corações com /.test(t) ? 'amizade' : 'outra');

export default function Artesanato() {
  const [categoria, setCategoria] = useState<CategoriaFabricacao | ''>(''), [fonte, setFonte] = useState<(typeof FONTES)[number]['id']>('');
  const lista = fabricacao.filter((f) => (!categoria || f.categoria === categoria) && (!fonte || fonteDe(f.fonte) === fonte));
  return (
    <Catalogo
      titulo="Artesanato" tema="madeira" resumo="Materiais de cada coisa que você fabrica, onde aprender e o que cada máquina faz."
      total={fabricacao.length} limpar={() => { setCategoria(''); setFonte(''); }}
      itens={lista.map((f) => ({ id: f.id, nome: f.nome, ingles: f.ingles, imagem: f.imagem, caminho: `/artesanato/${f.id}`, detalhe: textoIngredientes(f.ingredientes) }))}
      filtros={<>
        <Opcoes rotulo="Tipo" valor={categoria} mudar={setCategoria} opcoes={[{ id: '', nome: 'Todos' }, ...Object.entries(NOME_FABRICACAO).map(([id, nome]) => ({ id: id as CategoriaFabricacao, nome }))]} />
        <Opcoes rotulo="Como aprende" valor={fonte} mudar={setFonte} opcoes={[...FONTES]} />
      </>}
      depois={<Licao licao={GRAVACOES.find((g) => g.id === 'fabricar')!} />}
    />
  );
}
