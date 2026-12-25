import { GRAVACOES, NOME_GRUPO, videoDe, type GrupoLicao } from '../data/gravacoes';

/** Lista de trabalho de quem grava. Só existe no modo de desenvolvimento. */
export default function Gravacoes() {
  const prontas = GRAVACOES.filter((g) => videoDe(g.id)).length;
  return (
    <div className="catalogo gravacoes" data-tema="azul">
      <title>O que falta gravar | Stardew Wiki</title>
      <header><div className="miolo"><h1>O que falta gravar</h1><p>{prontas} de {GRAVACOES.length} prontas. Salve cada vídeo em <code>src/gravacoes</code> com o nome indicado e ele aparece no site.</p></div></header>
      <div className="miolo">
        {(Object.keys(NOME_GRUPO) as GrupoLicao[]).map((grupo) => (
          <section key={grupo}><h2>{NOME_GRUPO[grupo]}</h2>
            <ul>{GRAVACOES.filter((g) => g.grupo === grupo).map((g) => {
              const src = videoDe(g.id);
              return (
                <li key={g.id} id={g.id} data-pronta={src ? '' : undefined}>
                  <img src={g.imagem} alt="" />
                  <div><h3>{g.nome}</h3><p>{g.roteiro}</p><p><b>Separe antes:</b> {g.prepare}.</p></div>
                  <p className="gravacao-arquivo"><code>{g.id}.mp4</code><span>{src ? 'Pronta' : `${g.segundos} segundos`}</span></p>
                </li>
              );
            })}</ul>
          </section>
        ))}
      </div>
    </div>
  );
}
