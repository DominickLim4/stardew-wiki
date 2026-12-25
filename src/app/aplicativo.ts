import { useSyncExternalStore } from 'react';

export interface Copia { total: number; falta: number; baixando: boolean; erro?: boolean }
interface Estado { /** Só existe no site montado, com HTTPS ou em localhost. */ existe: boolean; copia: Copia | null; novidade: boolean; podeInstalar: boolean; instalado: boolean }
interface PedidoInstalar extends Event { prompt: () => Promise<{ outcome: 'accepted' | 'dismissed' }> }

let estado: Estado = { existe: import.meta.env.PROD && 'serviceWorker' in navigator, copia: null, novidade: false, podeInstalar: false, instalado: matchMedia('(display-mode: standalone)').matches || (navigator as { standalone?: boolean }).standalone === true };
const ouvintes = new Set<() => void>();
const mudar = (novo: Partial<Estado>) => { estado = { ...estado, ...novo }; ouvintes.forEach((f) => f()); };
export const useAplicativo = () => useSyncExternalStore((f) => { ouvintes.add(f); return () => ouvintes.delete(f); }, () => estado);

let pedido: PedidoInstalar | null = null, esperando: ServiceWorker | null = null;
const falar = async (o: 'situacao' | 'baixar') => {
  const { active } = await navigator.serviceWorker.ready, canal = new MessageChannel();
  canal.port1.onmessage = (e: MessageEvent<Copia>) => mudar({ copia: e.data });
  active!.postMessage(o, [canal.port2]);
};
export const verCopia = () => { if (estado.existe) void falar('situacao'); };
export const baixarTudo = async () => {
  // Pede ao navegador para não apagar a cópia quando faltar espaço. Ele pode recusar, e tudo segue igual.
  await navigator.storage?.persist?.().catch(() => false);
  if (estado.copia) mudar({ copia: { ...estado.copia, baixando: true, erro: false } });
  await falar('baixar');
};
export const instalar = async () => { const p = pedido; if (!p) return; pedido = null; mudar({ podeInstalar: false }); const { outcome } = await p.prompt(); if (outcome === 'accepted') mudar({ instalado: true }); };
/** Troca para a versão nova e recarrega. Só acontece quando a pessoa pede, para não perder o que ela fazia. */
export const atualizar = () => { navigator.serviceWorker.addEventListener('controllerchange', () => location.reload(), { once: true }); esperando?.postMessage('trocar'); };

export function ligarAplicativo() {
  addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); pedido = e as PedidoInstalar; mudar({ podeInstalar: true }); });
  addEventListener('appinstalled', () => { pedido = null; mudar({ podeInstalar: false, instalado: true }); });
  if (!estado.existe) return;
  const registrar = async () => {
    try {
      const r = await navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sem-internet.js`);
      const olhar = (w: ServiceWorker | null) => { if (!w) return; const ver = () => { if (w.state === 'installed' && navigator.serviceWorker.controller) { esperando = w; mudar({ novidade: true }); } }; ver(); w.addEventListener('statechange', ver); };
      olhar(r.waiting); olhar(r.installing); r.addEventListener('updatefound', () => olhar(r.installing));
    } catch { mudar({ existe: false }); }
  };
  if (document.readyState === 'complete') void registrar(); else addEventListener('load', () => void registrar(), { once: true });
}
