import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { fichas, ouro } from '../data/dados';
import { areaJunimo, cabe, contas, lerPlano, levar, medidaDe, MODELOS, naCasa, PECAS, pecaDe, raioDe, rega, semEfeito, type Fazenda, type Plano, type Posto } from '../data/fazendas';
import { ChaoDaFazenda, imagemDa } from './Chao';

/** O que está na mão: nada (andar e pegar), a borracha, uma peça ou um modelo pronto. */
type Mao = 'andar' | 'apagar' | `peca:${string}` | `modelo:${string}`;
const ZOOMS = [1, 1.6, 2.4, 3.6], porNome = new Map(Object.values(fichas).map((f) => [f.nome, f]));
const conteudo = (mao: Mao): Plano => (mao.startsWith('peca:') ? [{ p: mao.slice(5), x: 0, y: 0 }] : mao.startsWith('modelo:') ? MODELOS.find((m) => m.id === mao.slice(7))!.pecas : []);
const quadrados = (l: [number, number][]) => l.map(([x, y]) => `M${x} ${y}h1v1h-1z`).join('');
const chaveDe = (id: string) => `stardew-wiki:plano:${id}`;
const DICAS: Record<'andar' | 'apagar', string> = { andar: 'Escolha uma peça da lista. Tocar numa peça do mapa pega ela para mudar de lugar.', apagar: 'Toque no que você quer tirar.' };

/** Quais ladrilhos são água, pela cor média de cada um no desenho. Serve só para avisar. */
function useAgua(f: Fazenda) {
  const [agua, setAgua] = useState<Set<number>>(() => new Set());
  useEffect(() => {
    let vale = true; const img = new Image();
    img.onload = () => {
      const c = document.createElement('canvas'); c.width = f.largura; c.height = f.altura;
      const g = c.getContext('2d', { willReadFrequently: true }); if (!g || !vale) return;
      g.imageSmoothingQuality = 'high'; g.drawImage(img, 0, 0, f.largura, f.altura);
      const d = g.getImageData(0, 0, f.largura, f.altura).data, s = new Set<number>();
      for (let i = 0; i < f.largura * f.altura; i++) { const r = d[i * 4]!, v = d[i * 4 + 1]!, b = d[i * 4 + 2]!; if (b > r + 60 && b > v + 20 && b > 120) s.add(i); }
      setAgua(s);
    };
    img.src = imagemDa(f);
    return () => { vale = false; };
  }, [f]);
  return agua;
}

export function Planejador({ f }: { f: Fazenda }) {
  const [plano, setPlano] = useState<Plano>(() => { try { return lerPlano(localStorage.getItem(chaveDe(f.id)), f); } catch { return []; } }), [passado, setPassado] = useState<Plano[]>([]);
  const [mao, setMao] = useState<Mao>('andar'), [cursor, setCursor] = useState<[number, number] | null>(null), [recado, setRecado] = useState(''), [z, setZ] = useState(0), [grade, setGrade] = useState(true), [alcance, setAlcance] = useState(true), [limpando, setLimpando] = useState(false);
  const janela = useRef<HTMLDivElement>(null), chao = useRef<HTMLDivElement>(null), arrasto = useRef<{ x: number; y: number; sx: number; sy: number } | null>(null), arrastou = useRef(false), teclado = useRef(false);
  const agua = useAgua(f), r = useMemo(() => contas(plano, f), [plano, f]), parados = useMemo(() => semEfeito(plano, f.id), [plano, f]);
  const molhados = useMemo(() => plano.filter((o) => { const p = pecaDe(o.p)!; for (let y = 0; y < p.altura; y++) for (let x = 0; x < p.largura; x++) if (agua.has((o.y + y) * f.largura + o.x + x)) return true; return false; }), [plano, agua, f]);
  /** Quem está na água já tem o seu aviso. */
  const secos = parados.filter((o) => !molhados.includes(o));
  useEffect(() => { try { localStorage.setItem(chaveDe(f.id), JSON.stringify(plano)); } catch { /* vale só nesta visita */ } }, [plano, f.id]);

  const mudar = (novo: Plano) => { setPassado((p) => [...p.slice(-49), plano]); setPlano(novo); setLimpando(false); };
  const desfazer = () => { const antes = passado.at(-1); if (!antes) return; setPlano(antes); setPassado(passado.slice(0, -1)); setRecado('Desfeito.'); };
  /** O objeto fica centrado no ponteiro, menos no teclado, em que o canto é mais fácil de prever. */
  const ajustar = (x: number, y: number): Plano => { const c = conteudo(mao); if (!c.length) return []; const [w, h] = medidaDe(c); return levar(c, x - Math.floor((w - 1) / 2), y - Math.floor((h - 1) / 2)); };
  const agir = (x: number, y: number) => {
    const aqui = naCasa(plano, x, y);
    if (mao === 'apagar') { if (aqui) { mudar(plano.filter((o) => o !== aqui)); setRecado(`${pecaDe(aqui.p)!.nome}: tirei.`); } else setRecado('Aqui não tem nada para tirar.'); return; }
    if (mao === 'andar') { if (aqui) { mudar(plano.filter((o) => o !== aqui)); setMao(`peca:${aqui.p}`); setRecado(`${pecaDe(aqui.p)!.nome} na mão. Toque onde quer pôr.`); } return; }
    const novos = ajustar(x, y), res = cabe(plano, novos, f);
    if (res !== 'ok') { setRecado(res === 'fora' ? 'Não cabe: passa da borda do mapa.' : 'Já tem algo nesse lugar.'); return; }
    mudar([...plano, ...novos]); setRecado(mao.startsWith('modelo:') ? 'Modelo colocado.' : `${pecaDe(novos[0]!.p)!.nome}: colocado na coluna ${novos[0]!.x + 1}, linha ${novos[0]!.y + 1}.`);
  };
  const casaDo = (e: { clientX: number; clientY: number }): [number, number] => { const b = chao.current!.getBoundingClientRect(); return [Math.max(0, Math.min(f.largura - 1, Math.floor(((e.clientX - b.left) / b.width) * f.largura))), Math.max(0, Math.min(f.altura - 1, Math.floor(((e.clientY - b.top) / b.height) * f.altura)))]; };
  const aproximar = (n: number, meio?: [number, number]) => {
    const j = janela.current!, c = chao.current!, cx = meio ? meio[0] / f.largura : (j.scrollLeft + j.clientWidth / 2) / c.offsetWidth, cy = meio ? meio[1] / f.altura : (j.scrollTop + j.clientHeight / 2) / c.offsetHeight;
    c.style.width = `${ZOOMS[n]! * 100}%`; j.scrollLeft = cx * c.offsetWidth - j.clientWidth / 2; j.scrollTop = cy * c.offsetHeight - j.clientHeight / 2; setZ(n);
  };
  // Em tela estreita o mapa abre mais perto: um ladrilho precisa caber no dedo.
  useLayoutEffect(() => { const n = janela.current!.clientWidth / f.largura < 8 ? 2 : 0, [x, y, w, h] = f.zonas[0]!.area; aproximar(n, [x + w / 2, y + h / 2]);
    // Só na abertura.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const seguir = (x: number, y: number) => { const j = janela.current!, c = chao.current!, t = c.offsetWidth / f.largura, px = x * t, py = y * t, m = t * 3; if (px - m < j.scrollLeft) j.scrollLeft = px - m; else if (px + m > j.scrollLeft + j.clientWidth) j.scrollLeft = px + m - j.clientWidth; if (py - m < j.scrollTop) j.scrollTop = py - m; else if (py + m > j.scrollTop + j.clientHeight) j.scrollTop = py + m - j.clientHeight; };
  const teclar = (e: React.KeyboardEvent) => {
    const anda: Record<string, [number, number]> = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }, d = anda[e.key], [x, y] = cursor ?? [f.zonas[0]!.area[0] + 2, f.zonas[0]!.area[1] + 2];
    if (d) { e.preventDefault(); teclado.current = true; const passo = e.shiftKey ? 5 : 1, nx = Math.max(0, Math.min(f.largura - 1, x + d[0] * passo)), ny = Math.max(0, Math.min(f.altura - 1, y + d[1] * passo)); setCursor([nx, ny]); seguir(nx, ny); const o = naCasa(plano, nx, ny); setRecado(`Coluna ${nx + 1}, linha ${ny + 1}${o ? `, ${pecaDe(o.p)!.nome}` : ''}`); }
    else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (cursor) agir(x, y); else setCursor([x, y]); }
    else if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); const o = naCasa(plano, x, y); if (o) { mudar(plano.filter((p) => p !== o)); setRecado(`${pecaDe(o.p)!.nome}: tirei.`); } }
    else if (e.key === 'Escape') { setMao('andar'); setCursor(null); setRecado(''); }
    else if (e.key === 'z' && (e.metaKey || e.ctrlKey)) { e.preventDefault(); desfazer(); }
  };
  const fantasma = cursor ? ajustar(...cursor) : [], ruim = fantasma.length > 0 && cabe(plano, fantasma, f) !== 'ok';
  const desenho = (o: Posto, i: number | string, extra?: object) => { const p = pecaDe(o.p)!; return <image key={i} href={p.imagem} x={o.x} y={o.y - (p.grupo === 'obra' ? p.altura * 0.35 : 0)} width={p.largura} height={p.altura * (p.grupo === 'obra' ? 1.35 : 1)} preserveAspectRatio="xMidYMax meet" {...extra} />; };
  const nomes = [...r.quantos].map(([id, n]) => ({ p: pecaDe(id)!, n }));
  return (
    <div className="fz-plano">
      <div className="fz-paleta" role="group" aria-label="O que colocar">
        <div className="fz-modos"><button type="button" aria-pressed={mao === 'andar'} onClick={() => { setMao('andar'); setRecado(''); }}>Andar e mover</button><button type="button" aria-pressed={mao === 'apagar'} onClick={() => { setMao('apagar'); setRecado(''); }}>Apagar</button></div>
        {([['horta', 'Horta'], ['obra', 'Construções']] as const).map(([g, nome]) => <div key={g} className="fz-pecas"><h3>{nome}</h3><ul>{PECAS.filter((p) => p.grupo === g).map((p) => <li key={p.id}><button type="button" aria-pressed={mao === `peca:${p.id}`} onClick={() => { setMao(`peca:${p.id}`); setRecado(''); }}><img src={p.imagem} alt="" loading="lazy" /><span><strong>{p.nome}</strong><small>{p.dica}</small></span></button></li>)}</ul></div>)}
        <div className="fz-pecas"><h3>Modelos prontos</h3><ul>{MODELOS.map((m) => <li key={m.id}><button type="button" aria-pressed={mao === `modelo:${m.id}`} onClick={() => { setMao(`modelo:${m.id}`); setRecado(''); }}><Miniatura pecas={m.pecas} /><span><strong>{m.nome}</strong><small>{m.resumo}</small></span></button></li>)}</ul></div>
      </div>
      <div className="fz-mesa">
        <div className="fz-barra"><p role="status">{recado || (mao === 'andar' || mao === 'apagar' ? DICAS[mao] : 'Toque no mapa para colocar.')}</p>
          <div><button type="button" disabled={!passado.length} onClick={desfazer}>Desfazer</button><button type="button" aria-pressed={grade} onClick={() => setGrade(!grade)}>Grade</button><button type="button" aria-pressed={alcance} onClick={() => setAlcance(!alcance)}>Alcance</button></div></div>
        <div className="fz-quadro"><div ref={janela} className="fz-janela" data-mao={mao === 'andar' ? 'andar' : mao === 'apagar' ? 'apagar' : 'por'} tabIndex={0} role="application" aria-label="Mapa para planejar. Setas andam pelos quadrados, Enter coloca, Delete tira e Esc solta a peça." onKeyDown={teclar} onBlur={() => { if (teclado.current) { teclado.current = false; setCursor(null); } }}
          onPointerDown={(e) => { arrastou.current = false; if (e.pointerType === 'mouse' && e.button === 0) arrasto.current = { x: e.clientX, y: e.clientY, sx: janela.current!.scrollLeft, sy: janela.current!.scrollTop }; }}
          onPointerMove={(e) => { if (e.pointerType !== 'mouse') return; const a = arrasto.current; if (a && Math.hypot(e.clientX - a.x, e.clientY - a.y) > 6) arrastou.current = true; if (a && arrastou.current) { janela.current!.scrollLeft = a.sx - (e.clientX - a.x); janela.current!.scrollTop = a.sy - (e.clientY - a.y); return; } const [x, y] = casaDo(e); teclado.current = false; setCursor((c) => (c && c[0] === x && c[1] === y ? c : [x, y])); }}
          onPointerUp={() => { arrasto.current = null; }} onPointerLeave={(e) => { arrasto.current = null; if (e.pointerType === 'mouse' && !teclado.current) setCursor(null); }} onDragStart={(e) => e.preventDefault()}
          onClick={(e) => { if (arrastou.current) return; agir(...casaDo(e)); }}>
          <ChaoDaFazenda f={f} ref={chao}>
            <svg viewBox={`0 0 ${f.largura} ${f.altura}`} aria-hidden="true">
              {grade && <><defs><pattern id="fz-grade" width="1" height="1" patternUnits="userSpaceOnUse"><path d="M1 0H0V1" fill="none" stroke="#0f2f4a" strokeOpacity=".22" strokeWidth=".04" /></pattern></defs><rect width={f.largura} height={f.altura} fill="url(#fz-grade)" /></>}
              {alcance && <><path className="fz-molhado" d={quadrados(r.canteiros)} />{plano.map((o, i) => { const raio = raioDe(o), j = areaJunimo(o); return raio ? <circle key={i} className="fz-raio" cx={o.x + 0.5} cy={o.y + 0.5} r={raio - 0.5} /> : j ? <rect key={i} className="fz-raio" data-junimo x={j[0]} y={j[1]} width={j[2]} height={j[3]} /> : null; })}</>}
              {plano.map((o, i) => { const p = pecaDe(o.p)!, mal = molhados.includes(o) || parados.includes(o); return <g key={`${o.p}${o.x},${o.y}`}>{(p.grupo === 'obra' || mal) && <rect x={o.x} y={o.y} width={p.largura} height={p.altura} className="fz-pe" data-mal={mal || undefined} />}{desenho(o, i)}</g>; })}
              {fantasma.length > 0 && <g className="fz-fantasma" data-ruim={ruim || undefined}><path className="fz-molhado" d={quadrados(fantasma.flatMap(rega))} />{fantasma.map((o, i) => { const p = pecaDe(o.p)!; return <g key={i}><rect x={o.x} y={o.y} width={p.largura} height={p.altura} />{desenho(o, 'i')}{raioDe(o) && <circle className="fz-raio" cx={o.x + 0.5} cy={o.y + 0.5} r={raioDe(o)! - 0.5} />}</g>; })}</g>}
              {cursor && fantasma.length === 0 && <rect className="fz-cursor" x={cursor[0]} y={cursor[1]} width="1" height="1" />}
            </svg>
          </ChaoDaFazenda></div>
          <div className="mapa-zoom"><button type="button" aria-label="Aproximar" disabled={z === ZOOMS.length - 1} onClick={() => aproximar(z + 1)}>+</button><button type="button" aria-label="Afastar" disabled={z === 0} onClick={() => aproximar(z - 1)}>−</button></div></div>
        {(molhados.length > 0 || secos.length > 0) && <p className="fz-aviso">{[molhados.length > 0 && (molhados.length === 1 ? 'Uma peça parece estar em cima da água.' : `${molhados.length} peças parecem estar em cima da água.`), secos.length > 0 && (secos.length === 1 ? 'Um aspersor está na areia e não vai regar.' : `${secos.length} aspersores estão na areia e não vão regar.`)].filter(Boolean).join(' ')} Veja o contorno vermelho no mapa.</p>}
        {plano.length === 0 ? <p className="fz-vazia">Seu plano está vazio. Escolha um modelo pronto para começar rápido, ou monte peça por peça.</p> : <div className="fz-contas">
          <div><h3>O seu plano</h3><p><b>{r.canteiros.length}</b> {r.canteiros.length === 1 ? 'quadrado regado' : 'quadrados regados'} todo dia</p>{r.canteiros.length > 0 && <p data-mal={r.protegidos < r.canteiros.length || undefined}><b>{r.protegidos === r.canteiros.length ? 'Todos' : r.canteiros.length - r.protegidos}</b> {r.protegidos === r.canteiros.length ? 'protegidos dos corvos' : 'sem espantalho por perto'}</p>}
            <ul className="fz-lista">{nomes.map(({ p, n }) => <li key={p.id}><img src={p.imagem} alt="" />{p.nome} ×{n}</li>)}</ul></div>
          <div><h3>Quanto custa</h3>{r.ouros > 0 && <p><b>{ouro(r.ouros)}</b> na Robin{r.dias > 0 && `, ${r.dias} dias de obra, uma de cada vez`}</p>}
            <ul className="fz-lista">{r.materiais.map((m) => <li key={m.nome}>{porNome.get(m.nome)?.imagem && <img src={porNome.get(m.nome)!.imagem!} alt="" />}{m.nome} ×{m.quantidade.toLocaleString('pt-BR')}</li>)}</ul></div>
          <p className="fz-limpar">{limpando ? <><span>Apagar todo o plano desta fazenda?</span><button type="button" className="botao" onClick={() => { mudar([]); setRecado('Plano apagado.'); }}>Sim, apagar</button><button type="button" onClick={() => setLimpando(false)}>Cancelar</button></> : <button type="button" onClick={() => setLimpando(true)}>Apagar tudo</button>}</p></div>}
        <p className="nota">Cada fazenda guarda o próprio plano neste navegador. O planejador avisa sobre água e areia, mas não confere barrancos, árvores e grama fixa: olhe o mapa antes de colocar.</p>
      </div>
    </div>
  );
}

/** Desenho pequeno do modelo, com a área regada. */
function Miniatura({ pecas }: { pecas: Plano }) {
  const [w, h] = medidaDe(pecas), l = Math.max(w, h);
  return <svg className="fz-mini" viewBox={`${(w - l) / 2} ${(h - l) / 2} ${l} ${l}`} aria-hidden="true"><path className="fz-molhado" d={quadrados(pecas.flatMap(rega))} />{pecas.map((o, i) => { const p = pecaDe(o.p)!; return <image key={i} href={p.imagem} x={o.x} y={o.y} width={p.largura} height={p.altura} preserveAspectRatio="xMidYMax meet" />; })}</svg>;
}
