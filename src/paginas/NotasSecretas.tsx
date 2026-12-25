import gsap from 'gsap';
import { useEffect, useRef, useState } from 'react';
import dados from '../data/mundo/notas.json';
import type { Nota } from '../data/tiposMundo';
import { alvoInicial, useAlvo } from '../nucleo/alvo';
import { useMarcados } from '../nucleo/marcados';
import { movimentoReduzido } from '../nucleo/movimento';
import { Citados, Folha, Guias, Progresso, Recomecar, Surpresa } from './Comuns';

const NOTAS = dados.notas as Nota[], TIPOS = dados.tipos, VALIDAS: ReadonlySet<string> = new Set(NOTAS.map((n) => String(n.id)));
const achar = (texto: string) => NOTAS.find((n) => `nota-${n.id}` === texto);

export default function NotasSecretas() {
  const { marcados, alternar, limpar } = useMarcados('notas', VALIDAS), [id, setId] = useState(() => (achar(alvoInicial()) ?? NOTAS[0]!).id), nota = NOTAS.find((n) => n.id === id)!, papel = useRef<HTMLDivElement>(null);
  useAlvo((x) => { const n = achar(x); if (n) setId(n.id); });
  const daqui = NOTAS.filter((n) => n.diario === nota.diario), nome = nota.diario ? 'Página do diário' : 'Nota secreta';
  useEffect(() => { if (!movimentoReduzido()) gsap.fromTo(papel.current, { rotationX: -70, y: -20, opacity: 0, transformOrigin: '50% 0%', transformPerspective: 900 }, { rotationX: 0, y: 0, opacity: 1, duration: 0.5, ease: 'back.out(1.5)', clearProps: 'transform' }); }, [id]);
  return (
    <Folha titulo="Notas secretas" tema="madeira" classe="notas" resumo="O que cada papel mostra e, se você quiser, o que ele esconde." topo={<Progresso feito={marcados.size} total={NOTAS.length} nome="papéis encontrados" />}>
      <Guias rotulo="Tipo de papel" valor={nota.diario ? 'diario' : 'vila'} mudar={(v) => setId(NOTAS.find((n) => n.diario === (v === 'diario'))!.id)} opcoes={[{ id: 'vila', nome: 'Notas da vila', nota: '27' }, { id: 'diario', nome: 'Diário da Ilha Gengibre', nota: '11' }]} />
      <p className="chamada">{nota.diario ? 'As páginas caem na Ilha Gengibre: capinando, cavando, minerando, pescando e lutando.' : 'Só começam a cair depois que você ganha a lupa: no inverno, saia da fazenda para o ponto de ônibus entre 6h e 16h, e a missão do mistério começa.'}</p>
      <div className="notas-grade">
        <ul className="notas-pilha">{daqui.map((n) => <li key={n.id}><button type="button" aria-pressed={n.id === id} data-feito={marcados.has(String(n.id)) || undefined} aria-label={`${nome} ${n.numero}: ${TIPOS[n.tipo]}`} onClick={() => { setId(n.id); if (innerWidth < 861) papel.current?.scrollIntoView({ block: 'center', behavior: movimentoReduzido() ? 'auto' : 'smooth' }); }}>{n.numero}</button></li>)}</ul>
        <div ref={papel} className="notas-papel" id={`nota-${id}`} aria-live="polite">
          <p className="notas-tipo">{TIPOS[nota.tipo]}</p>
          <h2>{nome} {nota.numero}</h2>
          <p className="notas-mostra">{nota.mostra}</p>
          <Surpresa key={id} chamada="Mostrar a resposta"><p>{nota.resolve}</p><Citados itens={nota.itens} /></Surpresa>
          <label className="marca-filtro"><input type="checkbox" className="caixinha" checked={marcados.has(String(id))} onChange={() => alternar(String(id))} />Já encontrei</label>
        </div>
      </div>
      <Recomecar vazio={!marcados.size} limpar={limpar} />
    </Folha>
  );
}
