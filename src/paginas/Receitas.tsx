import { useDeferredValue, useMemo, useState } from 'react';
import { normalizar } from '../data/busca';
import { INGREDIENTES, pratosCom } from '../data/cozinha';
import { ficha, NOME_FONTE, ouro, receitas } from '../data/dados';
import { GRAVACOES } from '../data/gravacoes';
import type { FonteReceita } from '../data/tipos';
import { Licao } from '../nucleo/Licao';
import { Catalogo, Opcoes } from './Catalogo';

const EFEITOS = [...new Set(receitas.flatMap((r) => r.efeitos.map((e) => e.nome)))].sort((a, b) => a.localeCompare(b, 'pt-BR'));
const POUCOS = 16;

function Geladeira({ tenho, mudar }: { tenho: Set<string>; mudar: (s: Set<string>) => void }) {
  const [tudo, setTudo] = useState(false), [texto, setTexto] = useState('');
  const procura = normalizar(texto);
  const lista = INGREDIENTES.filter((i, n) => (procura ? normalizar(`${ficha(i).nome} ${ficha(i).ingles}`).includes(procura) : tudo || n < POUCOS || tenho.has(i)));
  const prontos = useMemo(() => pratosCom(tenho).filter((p) => !p.falta.length).length, [tenho]);
  const alternar = (i: string) => { const s = new Set(tenho); if (!s.delete(i)) s.add(i); mudar(s); };
  return (
    <section className="geladeira" aria-labelledby="titulo-geladeira"><div className="miolo">
      <div className="geladeira-topo">
        <h2 id="titulo-geladeira">O que tem na sua geladeira?</h2>
        <p role="status">{tenho.size === 0 ? 'Toque no que você tem e veja o que dá para cozinhar.' : prontos === 0 ? 'Nenhum prato fecha ainda. Veja abaixo o que falta.' : `${prontos} ${prontos === 1 ? 'prato pronto' : 'pratos prontos'} para cozinhar agora.`}</p>
        <input type="search" value={texto} onChange={(e) => setTexto(e.target.value)} placeholder="Achar ingrediente" aria-label="Achar ingrediente" />
      </div>
      <ul>{lista.map((i) => <li key={i}><button type="button" aria-pressed={tenho.has(i)} onClick={() => alternar(i)}>{ficha(i).imagem && <img src={ficha(i).imagem!} alt="" />}{ficha(i).nome}</button></li>)}</ul>
      {!lista.length && <p>Nenhum prato leva isso.</p>}
      <p className="geladeira-pe">
        {!procura && <button type="button" onClick={() => setTudo(!tudo)}>{tudo ? 'Mostrar menos' : `Mostrar os ${INGREDIENTES.length} ingredientes`}</button>}
        {tenho.size > 0 && <button type="button" onClick={() => mudar(new Set())}>Esvaziar</button>}
      </p>
    </div></section>
  );
}

export default function Receitas() {
  const [tenho, setTenho] = useState<Set<string>>(new Set()), [efeito, setEfeito] = useState(''), [fonte, setFonte] = useState<FonteReceita | ''>('');
  const adiado = useDeferredValue(tenho);
  const pratos = useMemo(() => (adiado.size ? pratosCom(adiado) : receitas.map((receita) => ({ receita, falta: null }))), [adiado]);
  const itens = pratos.filter(({ receita: r }) => (!efeito || r.efeitos.some((e) => e.nome === efeito)) && (!fonte || r.fontes.some((f) => f.tipo === fonte)));
  const resumo = (r: (typeof receitas)[number], falta: string[] | null) => {
    if (falta) return falta.length === 0 ? 'Dá para fazer' : falta.length < 3 ? `Falta ${falta.map((f) => ficha(f).nome.toLowerCase()).join(' e ')}` : `Faltam ${falta.length} ingredientes`;
    const e = efeito && r.efeitos.find((x) => x.nome === efeito);
    return e ? `${e.nome} +${e.valor}` : r.efeitos.length ? r.efeitos.map((x) => x.nome).join(', ') : `${r.energia} de energia, ${ouro(r.venda)}`;
  };
  return (
    <Catalogo
      titulo="Receitas" tema="tomate" resumo="O que cada prato leva, o que ele faz por você e quem ensina."
      total={receitas.length} limpar={() => { setTenho(new Set()); setEfeito(''); setFonte(''); }}
      antes={<Geladeira tenho={tenho} mudar={setTenho} />}
      itens={itens.map(({ receita: r, falta }) => ({ id: r.id, nome: r.nome, ingles: r.ingles, imagem: r.imagem, caminho: `/receitas/${r.id}`, detalhe: resumo(r, falta), ...(falta?.length === 0 ? { tom: 'pronto' } : {}) }))}
      filtros={<>
        <Opcoes rotulo="Efeito" valor={efeito} mudar={setEfeito} opcoes={[{ id: '', nome: 'Qualquer um' }, ...EFEITOS.map((e) => ({ id: e, nome: e }))]} />
        <Opcoes rotulo="Como aprende" valor={fonte} mudar={setFonte} opcoes={[{ id: '', nome: 'Todos' }, ...Object.entries(NOME_FONTE).map(([id, nome]) => ({ id: id as FonteReceita, nome }))]} />
      </>}
      depois={<Licao licao={GRAVACOES.find((g) => g.id === 'cozinhar')!} />}
    />
  );
}
