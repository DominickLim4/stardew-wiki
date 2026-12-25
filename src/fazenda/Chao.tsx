import type { ReactNode, Ref } from 'react';
import type { Fazenda } from '../data/fazendas';

/** Captura do jogo que a pessoa salvou em src/mapas toma o lugar da imagem do pacote. */
const CAPTURAS = import.meta.glob<string>('../mapas/fazenda-*.{png,webp,jpg}', { eager: true, query: '?url', import: 'default' });
export const imagemDa = (f: Fazenda) => Object.entries(CAPTURAS).find(([k]) => k.replace(/^.*fazenda-|\.\w+$/g, '') === f.id)?.[1] ?? f.imagem;

/** O mapa da fazenda. O que vai por cima se posiciona em porcentagem do tamanho em ladrilhos. */
export const ChaoDaFazenda = ({ f, children, ref, classe = '' }: { f: Fazenda; children?: ReactNode; ref?: Ref<HTMLDivElement>; classe?: string }) => (
  <div ref={ref} className={`fz-chao ${classe}`} style={{ aspectRatio: `${f.largura} / ${f.altura}` }}><img src={imagemDa(f)} alt={`Mapa da ${f.nome}`} draggable={false} />{children}</div>
);
