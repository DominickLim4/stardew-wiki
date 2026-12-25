import { calendario, DIAS_DA_ESTACAO, moradores, nomeEstacao } from '../data/dados';
import { SeletorEstacao, useEstacao } from '../nucleo/Estacao';
import { Elo } from '../nucleo/Transicao';

const SEMANA = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'];

export function Calendario() {
  const { estacao } = useEstacao();
  const festas = calendario[estacao];
  return (
    <section className="calendario" aria-labelledby="titulo-calendario">
      <div className="miolo">
        <div className="calendario-texto">
          <h2 id="titulo-calendario">Datas para não esquecer</h2>
          <SeletorEstacao />
          <h3>Festas {estacao === 'primavera' ? 'da' : 'do'} {nomeEstacao(estacao).toLowerCase()}</h3>
          <ul className="festas">{festas.map((f) => <li key={f.nome}><strong>{f.inicio === f.fim ? f.inicio : `${f.inicio} a ${f.fim}`}</strong><Elo para="/festivais">{f.nome}</Elo></li>)}</ul>
          <p>Os rostos marcam aniversários. Clique para ver o que a pessoa ama.</p>
        </div>
        <table className="mes" key={estacao}>
          <caption className="so-leitor">Calendário: {nomeEstacao(estacao)}</caption>
          <thead><tr>{SEMANA.map((d) => <th key={d} scope="col">{d}</th>)}</tr></thead>
          <tbody>
            {[0, 1, 2, 3].map((s) => (
              <tr key={s}>
                {Array.from({ length: DIAS_DA_ESTACAO / 4 }, (_, i) => {
                  const dia = s * 7 + i + 1, festa = festas.find((f) => dia >= f.inicio && dia <= f.fim);
                  const quem = moradores.filter((m) => m.aniversario?.estacao === estacao && m.aniversario.dia === dia);
                  return (
                    <td key={dia} data-festa={festa ? '' : undefined} style={{ '--i': dia } as React.CSSProperties}>
                      <span>{dia}</span>{festa && <em>{festa.nome}</em>}
                      {quem.map((m) => <Elo key={m.id} para={`/moradores/${m.id}`} aria-label={`Aniversário: ${m.nome}`} title={m.nome}><img data-voa src={m.imagem} alt="" /></Elo>)}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
