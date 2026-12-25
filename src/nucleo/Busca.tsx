import gsap from 'gsap';
import { createContext, use, useCallback, useDeferredValue, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { buscar, indice } from '../data/busca';
import { movimentoReduzido } from './movimento';
import { useIr } from './Transicao';

const Contexto = createContext<{ aberta: boolean; abrir: (texto?: string) => void; fechar: () => void; inicial: string } | null>(null);
export const useBusca = () => use(Contexto)!;

export function ProvedorBusca({ children }: { children: ReactNode }) {
  const [estado, setEstado] = useState({ aberta: false, inicial: '' });
  const abrir = useCallback((inicial = '') => setEstado({ aberta: true, inicial }), []);
  const fechar = useCallback(() => setEstado({ aberta: false, inicial: '' }), []);
  useEffect(() => {
    const tecla = (e: KeyboardEvent) => {
      const digitando = (e.target as Element).closest('input:not([type=range]), textarea, select, [contenteditable]');
      if ((e.key === '/' && !digitando && !e.metaKey && !e.ctrlKey) || (e.key.toLowerCase() === 'k' && (e.metaKey || e.ctrlKey))) { e.preventDefault(); abrir(); }
    };
    addEventListener('keydown', tecla);
    return () => removeEventListener('keydown', tecla);
  }, [abrir]);
  return <Contexto value={{ ...estado, abrir, fechar }}>{children}</Contexto>;
}

const EXEMPLOS = ['peixe chuva', 'presente Abigail', 'loja do Pierre', 'nota secreta', 'diamante'];

export function Busca() {
  const { aberta, inicial, fechar } = useBusca();
  const ir = useIr();
  const caixa = useRef<HTMLDialogElement>(null);
  const campo = useRef<HTMLInputElement>(null);
  const [texto, setTexto] = useState('');
  const [marcado, setMarcado] = useState(0);
  const adiado = useDeferredValue(texto);
  // Missões, notas, monstros e o resto só são baixados quando a busca abre pela primeira vez.
  const [tudo, setTudo] = useState(indice);
  useEffect(() => { if (aberta && tudo === indice) void import('../data/buscaMundo').then((m) => setTudo([...indice, ...m.indiceMundo])); }, [aberta, tudo]);
  const resultados = useMemo(() => buscar(adiado, 24, tudo), [adiado, tudo]);

  useEffect(() => {
    const d = caixa.current!;
    if (aberta && !d.open) {
      setTexto(inicial); setMarcado(0);
      d.showModal();
      campo.current?.focus();
      if (!movimentoReduzido()) gsap.fromTo(d.firstElementChild, { y: -36, scale: 0.96, opacity: 0 }, { y: 0, scale: 1, opacity: 1, duration: 0.4, ease: 'back.out(1.6)' });
    } else if (!aberta && d.open) d.close();
  }, [aberta, inicial]);

  const escolher = (i: number) => {
    const r = resultados[i];
    if (!r) return;
    const origem = document.getElementById(`resultado-${i}`);
    ir(r.caminho, origem);
    fechar();
  };
  const tecla = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (!resultados.length) return;
      const novo = (marcado + (e.key === 'ArrowDown' ? 1 : -1) + resultados.length) % resultados.length;
      setMarcado(novo);
      document.getElementById(`resultado-${novo}`)?.scrollIntoView({ block: 'nearest' });
    } else if (e.key === 'Enter') { e.preventDefault(); escolher(marcado); }
  };

  return (
    <dialog ref={caixa} className="busca" aria-label="Buscar na wiki" onClose={fechar} onClick={(e) => { if (e.target === e.currentTarget) fechar(); }}>
      <div className="busca-corpo">
        <div className="busca-campo">
          <img src="/sprites/cena/lupa.png" alt="" width="48" height="48" />
          <input
            ref={campo} value={texto} onChange={(e) => { setTexto(e.target.value); setMarcado(0); }} onKeyDown={tecla}
            placeholder="Planta, peixe, missão, monstro…" aria-label="O que você procura?" role="combobox" aria-expanded={resultados.length > 0}
            aria-controls="resultados" aria-activedescendant={resultados.length ? `resultado-${marcado}` : undefined} autoComplete="off" spellCheck={false} enterKeyHint="go"
          />
          <button type="button" onClick={fechar}>Fechar</button>
        </div>
        {resultados.length > 0 && (
          <ul id="resultados" role="listbox" aria-label="Resultados">
            {resultados.map((r, i) => (
              <li key={r.caminho + r.nome} id={`resultado-${i}`} role="option" aria-selected={i === marcado} onPointerMove={() => setMarcado(i)} onClick={() => escolher(i)}>
                <img data-voa src={r.imagem} alt="" />
                <span><strong>{r.nome}</strong> <small lang="en">{r.ingles !== r.nome && r.ingles}</small><em>{r.resposta}</em></span>
                <b>{r.tipo}</b>
              </li>
            ))}
          </ul>
        )}
        {!resultados.length && (
          <div className="busca-vazia">
            {adiado.trim()
              ? <p>Nada com “{adiado.trim()}”. Tente o nome em inglês, o lugar ou a estação.</p>
              : <p>{tudo.length} verbetes. Funciona em português ou inglês, com ou sem acento.</p>}
            <div>{EXEMPLOS.map((x) => <button key={x} type="button" onClick={() => { setTexto(x); setMarcado(0); campo.current?.focus(); }}>{x}</button>)}</div>
          </div>
        )}
        <p className="so-leitor" role="status">{adiado.trim() ? `${resultados.length} resultados` : ''}</p>
      </div>
    </dialog>
  );
}
