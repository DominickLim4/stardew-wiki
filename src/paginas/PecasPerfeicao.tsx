import type { Tarefa } from '../data/tarefas';
import { Elo } from '../nucleo/Transicao';

/** Uma tarefa para marcar: a caixinha pega a linha toda e "Ver" abre a página do item. */
export function LinhaTarefa({ tarefa: t, feita, marcar, nota }: { tarefa: Tarefa; feita: boolean; marcar: () => void; nota?: string }) {
  return (
    <li data-feito={feita || undefined}>
      <label><input type="checkbox" className="caixinha" checked={feita} onChange={marcar} /><img data-voa src={t.imagem} alt="" width="44" height="44" loading="lazy" />
        <span><strong>{t.nome}{t.valor > 1 && ` (vale ${t.valor})`}</strong><small>{nota ?? t.nota}</small></span></label>
      {t.pagina && <Elo para={t.pagina} aria-label={`Ver ${t.nome}`}>Ver</Elo>}
    </li>
  );
}
