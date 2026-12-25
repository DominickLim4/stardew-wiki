import { useState } from 'react';
import { ESTACOES, fichas, itens, listaEstacoes } from '../data/dados';
import type { IdEstacao } from '../data/tipos';
import { Catalogo, Opcoes } from './Catalogo';

const ORIGENS = [{ id: '', nome: 'Todas' }, { id: 'coleta', nome: 'Coleta e materiais' }, { id: 'animal', nome: 'Animais' }, { id: 'maquina', nome: 'Máquinas' }] as const;
const origemDe = (i: (typeof itens)[number]) => { const p = fichas[i.chave]!.de?.pagina; return !p ? 'coleta' : p.startsWith('/animais') ? 'animal' : 'maquina'; };

export default function ItensCatalogo() {
  const [estacao, setEstacao] = useState<IdEstacao | ''>(''), [origem, setOrigem] = useState<(typeof ORIGENS)[number]['id']>('');
  const lista = itens.filter((i) => (!estacao || i.estacoes?.includes(estacao)) && (!origem || origemDe(i) === origem));
  return (
    <Catalogo
      titulo="Itens" tema="verde" resumo="Coletas, materiais e produtos: onde conseguir e para que serve cada um."
      total={itens.length} limpar={() => { setEstacao(''); setOrigem(''); }}
      itens={lista.map((i) => ({ id: i.id, nome: i.nome, ingles: i.ingles, imagem: i.imagem, caminho: i.pagina!, detalhe: estacao && i.estacoes ? listaEstacoes(i.estacoes) : i.onde! }))}
      filtros={<>
        <Opcoes rotulo="De onde vem" valor={origem} mudar={setOrigem} opcoes={[...ORIGENS]} />
        <Opcoes rotulo="Só aparece em" valor={estacao} mudar={setEstacao} opcoes={[{ id: '', nome: 'Tanto faz' }, ...ESTACOES]} />
      </>}
    />
  );
}
