import { useState } from 'react';
import { minerais, NOME_TIPO } from '../data/dados';
import type { TipoMineral } from '../data/tipos';
import { Catalogo, Opcoes } from './Catalogo';

export default function Minerais() {
  const [tipo, setTipo] = useState<TipoMineral | ''>('');
  return (
    <Catalogo
      titulo="Minerais" tema="pedra" resumo="De que nível da mina, de que geodo ou de que fornalha sai cada um."
      total={minerais.length}
      limpar={() => setTipo('')}
      itens={minerais.filter((m) => !tipo || m.tipo === tipo).map((m) => ({ id: m.id, nome: m.nome, ingles: m.ingles, imagem: m.imagem, caminho: `/minerais/${m.id}`, detalhe: m.fontes[0] ?? (m.forja ? 'Feita na fornalha' : NOME_TIPO[m.tipo]) }))}
      filtros={<Opcoes rotulo="Tipo" valor={tipo} mudar={setTipo} opcoes={[{ id: '', nome: 'Todos' }, ...Object.entries(NOME_TIPO).map(([id, nome]) => ({ id: id as TipoMineral, nome }))]} />}
    />
  );
}
