import { useCallback, useEffect, useState } from 'react';

/** Lê a lista guardada no navegador e descarta o que não reconhece. */
export function lerMarcados(texto: string | null, validos: ReadonlySet<string>): Set<string> {
  try {
    const x: unknown = JSON.parse(texto ?? '[]');
    return new Set(Array.isArray(x) ? x.filter((i): i is string => typeof i === 'string' && validos.has(i)) : []);
  } catch { return new Set(); }
}
/** Lista de coisas marcadas pela pessoa, guardada só neste navegador. */
export function useMarcados(nome: string, validos: ReadonlySet<string>) {
  const chave = `stardew-wiki:${nome}`;
  const [marcados, mudar] = useState(() => { try { return lerMarcados(localStorage.getItem(chave), validos); } catch { return new Set<string>(); } });
  useEffect(() => { try { localStorage.setItem(chave, JSON.stringify([...marcados])); } catch { /* vale só nesta visita */ } }, [chave, marcados]);
  useEffect(() => {
    const ouvir = (e: StorageEvent) => { if (e.key === chave) mudar(lerMarcados(e.newValue, validos)); };
    addEventListener('storage', ouvir);
    return () => removeEventListener('storage', ouvir);
  }, [chave, validos]);
  const alternar = useCallback((id: string) => mudar((antes) => { const novo = new Set(antes); if (!novo.delete(id)) novo.add(id); return novo; }), []);
  const limpar = useCallback(() => mudar(new Set()), []);
  return { marcados, alternar, limpar, trocar: mudar };
}
