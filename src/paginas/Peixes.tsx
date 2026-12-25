import { useState } from 'react';
import { ESTACOES, NOME_CATEGORIA, peixes } from '../data/dados';
import type { CategoriaPeixe, IdEstacao } from '../data/tipos';
import { Catalogo, Opcoes } from './Catalogo';

export default function Peixes() {
  const [estacao, setEstacao] = useState<IdEstacao | ''>(''), [clima, setClima] = useState<'' | 'sol' | 'chuva'>(''), [tipo, setTipo] = useState<CategoriaPeixe | ''>('');
  const itens = peixes.filter((p) => (!estacao || p.estacoes.includes(estacao)) && (!clima || p.clima === clima || p.clima === 'qualquer') && (!tipo || p.categoria === tipo));
  return (
    <Catalogo
      titulo="Peixes" tema="azul" resumo="Onde, quando e com que tempo cada um morde."
      total={peixes.length}
      limpar={() => { setEstacao(''); setClima(''); setTipo(''); }}
      itens={itens.map((p) => ({ id: p.id, nome: p.nome, ingles: p.ingles, imagem: p.imagem, caminho: `/peixes/${p.id}`, detalhe: p.lugar }))}
      filtros={<>
        <Opcoes rotulo="Estação" valor={estacao} mudar={setEstacao} opcoes={[{ id: '', nome: 'Todas' }, ...ESTACOES]} />
        <Opcoes rotulo="Tempo" valor={clima} mudar={setClima} opcoes={[{ id: '', nome: 'Tanto faz' }, { id: 'sol', nome: 'Sol' }, { id: 'chuva', nome: 'Chuva' }]} />
        <Opcoes rotulo="Tipo" valor={tipo} mudar={setTipo} opcoes={[{ id: '', nome: 'Todos' }, ...Object.entries(NOME_CATEGORIA).map(([id, nome]) => ({ id: id as CategoriaPeixe, nome }))]} />
      </>}
    />
  );
}
