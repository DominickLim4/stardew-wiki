import { progresso, SALA_EXTRA } from '../data/centro';
import { salas } from '../data/dados';
import { useCentro } from '../nucleo/Centro';
import { Elo } from '../nucleo/Transicao';

/** Cada sala do Centro Comunitário e o que ela devolve para a vila. */
export function CentroInicio() {
  const { estado } = useCentro();
  return (
    <section className="centro-inicio" aria-labelledby="titulo-centro">
      <div className="miolo">
        <h2 id="titulo-centro">Seis salas, seis presentes para a vila</h2>
        <p className="chamada">Escolha o que você quer destravar primeiro e marque o que já entregou.</p>
        <ul>{salas.filter((s) => s.id !== SALA_EXTRA).map((s) => {
          const p = progresso(estado, [s]);
          return (
            <li key={s.id} data-brota><Elo para={`/centro-comunitario#${s.id}`} data-pronta={p.prontos === p.total || undefined}>
              <img src={s.conjuntos[0]!.imagem} alt="" width="102" height="102" loading="lazy" />
              <span><small>{s.nome}</small><strong>{s.premio}</strong><em>{p.prontos === p.total ? 'Sala pronta' : `${p.prontos} de ${p.total} conjuntos`}</em></span>
            </Elo></li>
          );
        })}</ul>
      </div>
    </section>
  );
}
