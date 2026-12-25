const cache = new Map<string, Promise<HTMLImageElement>>();

export function carregar(src: string): Promise<HTMLImageElement> {
  let promessa = cache.get(src);
  if (!promessa) {
    const img = new Image();
    img.src = src;
    // Uma imagem que falha não pode travar a cena: ela só não é desenhada.
    promessa = img.decode().then(() => img, () => img);
    cache.set(src, promessa);
  }
  return promessa;
}

export const c = (nome: string) => `/sprites/cena/${nome}.png`;
export const NOMES_DA_CENA = ['casa', 'poco', 'caixa', 'correio', 'carvalho', 'bordo', 'pinheiro', 'galinha', 'galinha-marrom', 'vaca', 'espantalho'] as const;
export const imagensDaCena = NOMES_DA_CENA.map(c);

export async function carregarTodos<T extends string>(mapa: Record<T, string>): Promise<Record<T, HTMLImageElement>> {
  const pares = await Promise.all(Object.entries(mapa).map(async ([k, src]) => [k, await carregar(src as string)] as const));
  return Object.fromEntries(pares) as Record<T, HTMLImageElement>;
}
/** Desenha com a base em (x, y), sem suavizar. */
export function base(ctx: CanvasRenderingContext2D, img: HTMLImageElement | undefined, x: number, y: number, l: number, a: number, espelho = false) {
  if (!img?.naturalWidth) return;
  if (!espelho) { ctx.drawImage(img, Math.round(x), Math.round(y - a), l, a); return; }
  ctx.save();
  ctx.translate(Math.round(x) + l, Math.round(y - a));
  ctx.scale(-1, 1);
  ctx.drawImage(img, 0, 0, l, a);
  ctx.restore();
}
