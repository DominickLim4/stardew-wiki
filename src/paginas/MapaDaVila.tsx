import { useCallback, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router';
import { calendario, moradores } from '../data/dados';
import { casaDe, LOCAIS, localDe } from '../data/locais';
import dadosGente from '../data/mundo/gente.json';
import { rotinaDoDia } from '../data/rotina';
import type { Gente, IdMapa } from '../data/tiposMundo';
import { EscolheDia, LinhaDoDia, useDia } from '../nucleo/Relogio';
import { Elo } from '../nucleo/Transicao';
import { Casa, nomesDe } from '../vila/Casa';
import { MapaVila, MAPAS, ondeEstao } from '../vila/Mapa';
import { Guias, Folha } from './Comuns';

const GENTE = dadosGente as unknown as Record<string, Gente>;
const AREAS = Object.entries(MAPAS).map(([id, m]) => ({ id: id as IdMapa, nome: id === 'vila' ? 'Vila' : m.nome }));

export default function MapaDaVila() {
  const { hash } = useLocation(), ir = useNavigate(), tempo = useDia();
  // O endereço guarda o prédio aberto (#armazem) e a loja (#armazem/loja): o botão voltar do navegador fecha.
  const [id, parte] = decodeURIComponent(hash.slice(1)).split('/'), local = localDe(id ?? '');
  const [area, setArea] = useState<IdMapa>(local?.mapa ?? 'vila'), mapa = local?.mapa ?? area;
  const [minutos, setMinutos] = useState(600), [ultimo, setUltimo] = useState<string | null>(null);
  const passos = useMemo(() => new Map(moradores.map((m) => [m.id, m.ingles === 'Kent' ? [] : rotinaDoDia(GENTE[m.id]?.rotina ?? null, { estacao: tempo.estacao, dia: tempo.dia, chuva: tempo.chuva })])), [tempo.estacao, tempo.dia, tempo.chuva]);
  // O Leo só chega ao vale mais tarde, e o Kent, no ano 2: no começo do jogo eles não estão no mapa.
  const pessoas = useMemo(() => ondeEstao(passos, minutos, casaDe), [passos, minutos]), noVale = pessoas.filter((p) => p.id !== 'leo' && p.id !== 'kent');
  const festa = calendario[tempo.estacao].find((f) => tempo.dia >= f.inicio && tempo.dia <= f.fim), feriado = festa && festa.inicio === festa.fim;
  const mudar = useCallback((f: (m: number) => number) => setMinutos(f), []);
  const voltar = () => { setUltimo(local!.id); setArea(local!.mapa); ir({ hash: '' }, { preventScrollReset: true }); };
  return (
    <Folha titulo="Mapa da vila" tema="verde" classe="vila-mapa" resumo="Clique em uma casa para entrar. Mude a hora e veja onde cada pessoa está.">
      <LinhaDoDia minutos={minutos} mudar={mudar} dia={tempo.dia} />
      {feriado && <p className="aviso-festa"><strong>Hoje é {festa.nome}.</strong> As lojas fecham e quase todo mundo vai para a festa. <Elo para="/festivais">Ver como funciona</Elo></p>}
      <div className="vila-palco" data-aberta={local ? '' : undefined}>
        <div className="vila-lado">
          <Guias rotulo="Área do mapa" valor={mapa} mudar={(v) => { setArea(v); if (local) ir({ hash: '' }, { preventScrollReset: true }); }} opcoes={AREAS} />
          {local
            ? <Casa key={local.id} local={local} pessoas={pessoas} minutos={minutos} dia={tempo.dia} lojaAberta={parte === 'loja'} abrirLoja={(sim) => ir({ hash: sim ? `${local.id}/loja` : local.id }, { preventScrollReset: true, replace: !sim })} voltar={voltar} />
            : <MapaVila key={mapa} mapa={mapa} pessoas={noVale} minutos={minutos} chuva={tempo.chuva} focar={ultimo} abrir={(l) => ir({ hash: l.id }, { preventScrollReset: true })} />}
        </div>
      </div>
      <section className="vila-dia"><div><h2>Escolha o dia</h2><p>A rotina muda com a estação, o dia da semana e a chuva. Aqui vale o começo do jogo: sem ônibus e com pouca amizade.</p></div><EscolheDia tempo={tempo} /></section>
      <section><h2>Todos os lugares</h2>
        <div className="lista-locais">{AREAS.map((a) => <div key={a.id}><h3>{a.nome}</h3><ul>{LOCAIS.filter((l) => l.mapa === a.id).map((l) => <li key={l.id}><a href={`#${l.id}`} onClick={(e) => { e.preventDefault(); ir({ hash: l.id }, { preventScrollReset: true }); }}><strong>{l.nome}</strong><small>{nomesDe(l).join(', ') || (l.loja ? 'Loja' : 'Lugar')}</small></a></li>)}</ul></div>)}</div>
      </section>
    </Folha>
  );
}
