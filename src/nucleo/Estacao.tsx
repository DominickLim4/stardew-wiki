import { createContext, use, useEffect, useState, type ReactNode } from 'react';
import type { IdEstacao } from '../data/tipos';
import { ESTACOES } from '../data/dados';

const CHAVE = 'stardew-wiki:estacao';
const Contexto = createContext<{ estacao: IdEstacao; mudar: (e: IdEstacao) => void } | null>(null);

function inicial(): IdEstacao {
  try {
    const salva = localStorage.getItem(CHAVE);
    if (ESTACOES.some((e) => e.id === salva)) return salva as IdEstacao;
  } catch { /* armazenamento bloqueado: segue com a primavera */ }
  return 'primavera';
}

export function ProvedorEstacao({ children }: { children: ReactNode }) {
  const [estacao, mudar] = useState(inicial);
  useEffect(() => {
    document.documentElement.dataset.estacao = estacao;
    try { localStorage.setItem(CHAVE, estacao); } catch { /* preferência só desta visita */ }
  }, [estacao]);
  return <Contexto value={{ estacao, mudar }}>{children}</Contexto>;
}
export const useEstacao = () => use(Contexto)!;

export function SeletorEstacao({ rotulo = 'Estação do ano' }: { rotulo?: string }) {
  const { estacao, mudar } = useEstacao();
  return (
    <div className="estacoes" role="group" aria-label={rotulo}>
      {ESTACOES.map((e) => (
        <button key={e.id} type="button" data-valor={e.id} aria-pressed={estacao === e.id} onClick={() => mudar(e.id)}>{e.nome}</button>
      ))}
    </div>
  );
}
