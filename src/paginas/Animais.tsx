import { useState } from 'react';
import { animais, ficha, NOME_ANIMAL, ouro } from '../data/dados';
import { GRAVACOES } from '../data/gravacoes';
import type { Animal } from '../data/tipos';
import { Licao } from '../nucleo/Licao';
import { Catalogo, Opcoes } from './Catalogo';

export default function Animais() {
  const [tipo, setTipo] = useState<Animal['tipo'] | ''>(''), [loja, setLoja] = useState(false);
  const lista = animais.filter((a) => (!tipo || a.tipo === tipo) && (!loja || a.preco));
  return (
    <Catalogo
      titulo="Animais" tema="pasto" resumo="Quanto custa, onde mora, o que produz e quanto rende cada bicho."
      total={animais.length} limpar={() => { setTipo(''); setLoja(false); }}
      itens={lista.map((a) => ({ id: a.id, nome: a.nome, ingles: a.ingles, imagem: a.imagem, caminho: `/animais/${a.id}`, tom: 'bicho', detalhe: a.produto ? `${ficha(a.produto.item).nome} ${a.intervalo === 1 ? 'todo dia' : `a cada ${a.intervalo} dias`}${a.preco ? `, ${ouro(a.preco)}` : ''}` : 'Faz companhia na fazenda' }))}
      filtros={<>
        <Opcoes rotulo="Onde mora" valor={tipo} mudar={setTipo} opcoes={[{ id: '', nome: 'Todos' }, ...Object.entries(NOME_ANIMAL).map(([id, nome]) => ({ id: id as Animal['tipo'], nome }))]} />
        <label className="marca-filtro"><input type="checkbox" checked={loja} onChange={(e) => setLoja(e.target.checked)} />À venda na Marnie</label>
      </>}
      depois={<div className="licoes-lista">{['carinho', 'feno'].map((id) => <Licao key={id} licao={GRAVACOES.find((g) => g.id === id)!} />)}</div>}
    />
  );
}
