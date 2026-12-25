import { useState } from 'react';
import { ESTACOES, moradores, nomeEstacao } from '../data/dados';
import type { IdEstacao } from '../data/tipos';
import { Catalogo, Opcoes } from './Catalogo';

export default function Moradores() {
  const [estacao, setEstacao] = useState<IdEstacao | ''>(''), [casavel, setCasavel] = useState(false);
  const itens = moradores.filter((m) => (!estacao || m.aniversario?.estacao === estacao) && (!casavel || m.casavel));
  return (
    <Catalogo
      titulo="Moradores" tema="ouro" resumo="A história de cada pessoa, onde ela está a cada hora e o que ama ganhar."
      total={moradores.length}
      limpar={() => { setEstacao(''); setCasavel(false); }}
      itens={itens.map((m) => ({ id: m.id, nome: m.nome, ingles: m.ingles, imagem: m.imagem, caminho: `/moradores/${m.id}`, tom: 'retrato', detalhe: m.aniversario ? `${m.aniversario.dia} ${m.aniversario.estacao === 'primavera' ? 'da' : 'do'} ${nomeEstacao(m.aniversario.estacao).toLowerCase()}` : 'Sem aniversário' }))}
      filtros={<>
        <Opcoes rotulo="Aniversário" valor={estacao} mudar={setEstacao} opcoes={[{ id: '', nome: 'Qualquer estação' }, ...ESTACOES]} />
        <label className="marca-filtro"><input type="checkbox" checked={casavel} onChange={(e) => setCasavel(e.target.checked)} />Dá para casar</label>
      </>}
    />
  );
}
