import { createContext, use, useEffect, useState, type ReactNode } from 'react';
import { lerEstado, type EstadoCentro } from '../data/centro';

const CHAVE = 'stardew-wiki:centro';
const Contexto = createContext<{ estado: EstadoCentro; mudar: (f: (e: EstadoCentro) => EstadoCentro) => void } | null>(null);
const ler = () => { try { return lerEstado(localStorage.getItem(CHAVE)); } catch { return lerEstado(null); } };

/** O que a pessoa já entregou no Centro Comunitário, guardado só neste navegador. */
export function ProvedorCentro({ children }: { children: ReactNode }) {
  const [estado, mudar] = useState(ler);
  useEffect(() => { try { localStorage.setItem(CHAVE, JSON.stringify(estado)); } catch { /* vale só nesta visita */ } }, [estado]);
  useEffect(() => {
    // Outra aba marcou algo: acompanha.
    const ouvir = (e: StorageEvent) => { if (e.key === CHAVE) mudar(lerEstado(e.newValue)); };
    addEventListener('storage', ouvir);
    return () => removeEventListener('storage', ouvir);
  }, []);
  return <Contexto value={{ estado, mudar }}>{children}</Contexto>;
}
export const useCentro = () => use(Contexto)!;
