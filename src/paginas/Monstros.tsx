import { useState } from 'react';
import { normalizar } from '../data/busca';
import dados from '../data/mundo/monstros.json';
import type { Meta, Monstro } from '../data/tiposMundo';
import { useAlvo } from '../nucleo/alvo';
import { useMarcados } from '../nucleo/marcados';
import { Citados, Folha, Guias } from './Comuns';

const MONSTROS = dados.monstros as Monstro[], METAS = dados.metas as Meta[], VALIDAS: ReadonlySet<string> = new Set(METAS.map((m) => m.id));
type Lugar = 'todos' | 'minas' | 'caveira' | 'vulcao' | 'pedreira' | 'perigo';
const noLugar: Record<Lugar, (l: string) => boolean> = { todos: () => true, minas: (l) => /^Minas(,|$)/.test(l), caveira: (l) => l === 'Caverna da Caveira', vulcao: (l) => l.includes('Vulcão'), pedreira: (l) => l.includes('pedreira'), perigo: (l) => l.includes('perigosa') };
const LUGARES: { id: Lugar; nome: string }[] = [{ id: 'todos', nome: 'Todos' }, { id: 'minas', nome: 'Minas' }, { id: 'caveira', nome: 'Caverna da Caveira' }, { id: 'vulcao', nome: 'Vulcão' }, { id: 'pedreira', nome: 'Mina da pedreira' }, { id: 'perigo', nome: 'Áreas perigosas' }];
const lugaresDe = (m: Monstro) => [...m.lugares, ...m.variantes.flatMap((v) => v.lugares)];

export default function Monstros() {
  useAlvo();
  const [lugar, setLugar] = useState<Lugar>('todos'), [texto, setTexto] = useState(''), { marcados, alternar } = useMarcados('metas', VALIDAS), t = normalizar(texto);
  const lista = MONSTROS.filter((m) => lugaresDe(m).some(noLugar[lugar]) && (!t || normalizar([m.nome, m.ingles, ...m.variantes.flatMap((v) => [v.nome, v.ingles]), ...m.larga.map((i) => i.nome)].join(' ')).includes(t)));
  return (
    <Folha titulo="Monstros" tema="pedra" classe="monstros" resumo="Onde cada um aparece, quanto aguenta, como vencer e o que ele larga.">
      <div className="monstros-filtro"><Guias rotulo="Onde aparece" valor={lugar} mudar={setLugar} opcoes={LUGARES} /><input type="search" className="campo" placeholder="Nome ou item que larga" aria-label="Procurar monstro" value={texto} onChange={(e) => setTexto(e.target.value)} /><p role="status">{lista.length} {lista.length === 1 ? 'monstro' : 'monstros'}</p></div>
      {lista.length === 0 && <div className="vazio"><p>Nenhum monstro com esse nome aqui.</p><button type="button" className="botao" onClick={() => { setTexto(''); setLugar('todos'); }}>Mostrar todos</button></div>}
      <ul className="bestiario" key={lugar}>{lista.map((m) => (
        <li key={m.id} id={m.id}>
          <div className="bicho-figura"><img src={m.imagem} alt="" loading="lazy" /></div>
          <div className="bicho-texto"><h2>{m.nome}</h2><p className="ingles" lang="en">{m.ingles}</p>
            <dl><div><dt>Vida</dt><dd>{m.vida.toLocaleString('pt-BR')}</dd></div><div><dt>Dano</dt><dd>{m.dano}</dd></div><div><dt>Experiência</dt><dd>{m.xp}</dd></div></dl>
            <p><b>{m.lugares.join('; ')}.</b> {m.dica}</p>
            {m.variantes.length > 0 && <details><summary>{m.variantes.length === 1 ? 'Mais 1 tipo' : `Mais ${m.variantes.length} tipos`}</summary><ul className="variantes-monstro">{m.variantes.map((v) => <li key={v.ingles + v.lugares.join()}><img src={v.imagem} alt="" loading="lazy" /><span><strong>{v.nome}</strong>{v.vida.toLocaleString('pt-BR')} de vida, {v.dano} de dano. {v.lugares.join('; ')}</span></li>)}</ul></details>}
            <Citados itens={m.larga} />
          </div>
        </li>))}</ul>
      <section><h2>Metas da Guilda dos Aventureiros</h2><p className="chamada">Derrote a quantidade pedida e fale com o Gil, na Guilda, para receber o prêmio.</p>
        <ul className="metas">{METAS.map((m) => <li key={m.id} data-feito={marcados.has(m.id) || undefined}><label><input type="checkbox" className="caixinha" checked={marcados.has(m.id)} onChange={() => alternar(m.id)} /><span><strong>{m.alvo.toLocaleString('pt-BR')} {m.nome.charAt(0).toLowerCase() + m.nome.slice(1)}</strong><small>Vale: {m.monstros.join(', ')}</small></span><span className="metas-premio">{m.premio.imagem && <img src={m.premio.imagem} alt="" loading="lazy" />}{m.premio.nome}</span></label></li>)}</ul>
      </section>
    </Folha>
  );
}
