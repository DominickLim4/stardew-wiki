import { useEffect, useRef, useState } from 'react';
import { minerais } from '../data/dados';
import dados from '../data/mundo/museu.json';
import { PECAS, premioPronto, faltaPara, type Prateleira } from '../data/museu';
import type { PremioMuseu } from '../data/tiposMundo';
import { alvoInicial, useAlvo } from '../nucleo/alvo';
import { festejar } from '../nucleo/festejar';
import { useMarcados } from '../nucleo/marcados';
import { Elo } from '../nucleo/Transicao';
import { Folha, Guias, Progresso, Recomecar } from './Comuns';

const VALIDOS: ReadonlySet<string> = new Set(PECAS.map((p) => p.id)), PREMIOS = dados.premios as PremioMuseu[];
const ABAS: { id: Prateleira; nome: string }[] = [{ id: 'artefatos', nome: 'Artefatos' }, { id: 'gemas', nome: 'Gemas' }, { id: 'minerais', nome: 'Minerais' }];

export default function Museu() {
  const { marcados, alternar, limpar } = useMarcados('museu', VALIDOS), [aba, setAba] = useState<Prateleira>(() => PECAS.find((p) => p.id === alvoInicial())?.prateleira ?? 'artefatos'), [so, setSo] = useState(false), grade = useRef<HTMLUListElement>(null);
  useAlvo((id) => { const p = PECAS.find((x) => x.id === id); if (p) setAba(p.prateleira); });
  const daqui = PECAS.filter((p) => p.prateleira === aba), feitos = daqui.filter((p) => marcados.has(p.id)).length, cheia = feitos === daqui.length, antes = useRef({ aba, cheia });
  useEffect(() => { if (cheia && !antes.current.cheia && antes.current.aba === aba) festejar(grade.current!); antes.current = { aba, cheia }; }, [aba, cheia]);
  const ganhos = PREMIOS.filter((p) => premioPronto(p, marcados)), faltam = PREMIOS.filter((p) => !premioPronto(p, marcados)), proximo = faltam.filter((p) => p.tipo === 'total')[0];
  const oQue = (p: PremioMuseu) => (p.tipo === 'conjunto' ? p.nome : `${p.n} ${p.tipo === 'total' ? 'doações' : p.tipo}`);
  return (
    <Folha titulo="Museu" tema="azul" classe="museu" resumo="Marque o que já doou ao Gunther. Fica guardado neste navegador." topo={<Progresso feito={marcados.size} total={PECAS.length} nome="doações" />} figura={<img src="/sprites/mundo/casas/museum.png" alt="" />}>
      <Guias rotulo="Vitrine" valor={aba} mudar={setAba} opcoes={ABAS.map((a) => { const l = PECAS.filter((p) => p.prateleira === a.id); return { ...a, nota: `${l.filter((p) => marcados.has(p.id)).length}/${l.length}` }; })} />
      <div className="museu-barra"><label className="marca-filtro"><input type="checkbox" checked={so} onChange={(e) => setSo(e.target.checked)} />Mostrar só o que falta</label>{proximo && <p>Próximo prêmio: <strong>{proximo.premio}</strong>, {faltaPara(proximo, marcados) === 1 ? 'falta 1 doação' : `faltam ${faltaPara(proximo, marcados)} doações`}</p>}</div>
      {so && cheia && <p className="chamada">Esta vitrine está completa.</p>}
      <ul ref={grade} className="museu-grade" key={aba}>{daqui.filter((p) => !so || !marcados.has(p.id)).map((p) => (
        <li key={p.id} id={p.id} data-feito={marcados.has(p.id) || undefined}>
          <label><input type="checkbox" className="caixinha" checked={marcados.has(p.id)} onChange={() => alternar(p.id)} /><img src={p.imagem} alt="" loading="lazy" /><strong>{p.nome}</strong><small>{p.onde}</small></label>
          {p.pagina && <Elo para={p.pagina} aria-label={`Ver ${p.nome}`}>Ver</Elo>}
        </li>))}</ul>
      <section><h2>Prêmios do Gunther</h2><p className="chamada">{ganhos.length} de {PREMIOS.length} liberados. Fale com ele depois de doar.</p>
        <ul className="museu-premios">{[...faltam, ...ganhos].map((p) => { const pronto = premioPronto(p, marcados), falta = faltaPara(p, marcados); return <li key={p.premio + oQue(p)} data-feito={pronto || undefined}><small>{oQue(p)}</small><strong>{p.premio}</strong><span>{pronto ? 'Liberado' : falta === 1 ? 'Falta 1' : `Faltam ${falta}`}</span></li>; })}</ul></section>
      <p className="nota">O Gunther só aceita uma peça de cada. Guarde repetidas de {minerais.find((m) => m.ingles === 'Amethyst')!.nome} e {minerais.find((m) => m.ingles === 'Quartz')!.nome}: outras pessoas pedem.</p>
      <Recomecar vazio={!marcados.size} limpar={limpar} />
    </Folha>
  );
}
