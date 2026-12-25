import { useState } from 'react';
import { ESTACOES, listaEstacoes, ouro, plantacoes } from '../data/dados';
import type { IdEstacao } from '../data/tipos';
import { Catalogo, Opcoes } from './Catalogo';

type Ordem = 'nome' | 'dias' | 'venda';
export default function Plantacoes() {
  const [estacao, setEstacao] = useState<IdEstacao | ''>(''), [ordem, setOrdem] = useState<Ordem>('nome'), [rebrota, setRebrota] = useState(false);
  const itens = plantacoes.filter((p) => (!estacao || p.estacoes.includes(estacao)) && (!rebrota || p.rebrota))
    .toSorted((a, b) => (ordem === 'dias' ? a.dias - b.dias : ordem === 'venda' ? b.venda - a.venda : 0));
  return (
    <Catalogo
      titulo="Plantações" tema="verde" resumo="Quando plantar, quantos dias leva e quanto cada uma rende."
      total={plantacoes.length}
      limpar={() => { setEstacao(''); setRebrota(false); }}
      itens={itens.map((p) => ({ id: p.id, nome: p.nome, ingles: p.ingles, imagem: p.imagem, caminho: `/plantacoes/${p.id}`, quadros: p.fases.slice(0, p.pronta + 1), detalhe: ordem === 'venda' ? ouro(p.venda) : `${listaEstacoes(p.estacoes)}, ${p.dias} dias` }))}
      filtros={<>
        <Opcoes rotulo="Estação" valor={estacao} mudar={setEstacao} opcoes={[{ id: '', nome: 'Todas' }, ...ESTACOES]} />
        <Opcoes rotulo="Ordem" valor={ordem} mudar={setOrdem} opcoes={[{ id: 'nome', nome: 'Nome' }, { id: 'dias', nome: 'Cresce mais rápido' }, { id: 'venda', nome: 'Vende mais caro' }]} />
        <label className="marca-filtro"><input type="checkbox" checked={rebrota} onChange={(e) => setRebrota(e.target.checked)} />Colhe mais de uma vez</label>
      </>}
    />
  );
}
