import { useEffect, useRef, useState } from 'react';
import { progresso } from '../data/centro';
import { nomeEstacao } from '../data/dados';
import type { IdEstacao } from '../data/tipos';
import { useCentro } from '../nucleo/Centro';
import { useEstacao } from '../nucleo/Estacao';
import { festejar } from '../nucleo/festejar';
import { lerMarcados } from '../nucleo/marcados';
import { Elo } from '../nucleo/Transicao';
import { juntar, juntarCentro, type ModoJuntar } from '../save/juntar';
import { lerSave, type Leitura } from '../save/ler';
import { LISTAS } from '../save/listas';
import { SaveInvalido } from '../save/xml';
import { Folha, Guias } from './Comuns';

type Sistema = 'windows' | 'mac' | 'linux' | 'outros';
const CAMINHO: Record<Sistema, { nome: string; pasta: string | null; passos: string[] }> = {
  windows: { nome: 'Windows', pasta: '%AppData%\\StardewValley\\Saves', passos: ['Aperte as teclas Windows e R.', 'Cole o endereço e aperte Enter.', 'Abra a pasta com o nome da sua fazenda.', 'Escolha o arquivo com o mesmo nome da pasta.'] },
  mac: { nome: 'Mac', pasta: '~/.config/StardewValley/Saves', passos: ['Clique em “Escolher arquivo”.', 'Aperte Shift, Command e G, cole o endereço e aperte Enter.', 'Abra a pasta com o nome da sua fazenda.', 'Escolha o arquivo com o mesmo nome da pasta.'] },
  linux: { nome: 'Linux e Steam Deck', pasta: '~/.config/StardewValley/Saves', passos: ['Abra o gerenciador de arquivos e cole o endereço na barra.', 'Abra a pasta com o nome da sua fazenda.', 'Escolha o arquivo com o mesmo nome da pasta.'] },
  outros: { nome: 'Celular e console', pasta: null, passos: ['Nos consoles, o jogo não deixa copiar o arquivo.', 'No celular, só dá se o aparelho deixar você abrir a pasta do jogo e copiar o arquivo.', 'Se não der, marque à mão: as listas funcionam do mesmo jeito.'] },
};
const ERROS: Record<string, string> = {
  resumo: 'Esse é o SaveGameInfo, que só guarda um resumo. Na mesma pasta, escolha o arquivo com o nome da fazenda.',
  cortado: 'O arquivo está incompleto. Tente de novo com o jogo fechado, ou use o que termina em “_old”, que é a cópia do dia anterior.',
  estragado: 'O arquivo está danificado e não dá para ler. Tente o que termina em “_old”, que é a cópia do dia anterior.',
  grande: 'Esse arquivo é grande demais para ser um save do jogo.',
  outro: 'Esse arquivo não é um save do Stardew Valley. O certo não tem extensão e tem o nome da fazenda com um número, como Vale_123456789.',
};
interface Lembranca { fazenda: string; estacao: IdEstacao | null; dia: number; ano: number }
const CHAVE = 'stardew-wiki:', LEMBRANCA = `${CHAVE}meu-jogo`;
const guardado = (nome: string) => { try { return localStorage.getItem(CHAVE + nome); } catch { return null; } };
const lembrar = (): Lembranca | null => { try { const x = JSON.parse(localStorage.getItem(LEMBRANCA) ?? 'null') as Lembranca | null; return x && typeof x.fazenda === 'string' && typeof x.dia === 'number' && typeof x.ano === 'number' ? x : null; } catch { return null; } };
const data = (l: Lembranca) => `dia ${l.dia}${l.estacao ? ` ${l.estacao === 'primavera' ? 'da' : 'do'} ${nomeEstacao(l.estacao).toLowerCase()}` : ''}, ano ${l.ano}`;
const meuSistema = (): Sistema => /Android|iPhone|iPad/.test(navigator.userAgent) ? 'outros' : /Windows/.test(navigator.userAgent) ? 'windows' : /Mac/.test(navigator.userAgent) ? 'mac' : 'linux';

export default function MeuJogo() {
  const [leitura, setLeitura] = useState<Leitura | null>(null), [erro, setErro] = useState<string | null>(null), [lendo, setLendo] = useState(false), [porCima, setPorCima] = useState(false), [ultima, setUltima] = useState(lembrar), resultado = useRef<HTMLElement>(null);
  const abrir = async (arquivo: File | undefined) => {
    if (!arquivo) return;
    setErro(null); setLeitura(null); setLendo(true);
    try {
      if (arquivo.size > 150_000_000) throw new SaveInvalido('grande');
      const texto = await arquivo.text();
      // Um respiro para a tela mostrar que está lendo antes da conta pesada.
      await new Promise((r) => setTimeout(r, 60));
      setLeitura(lerSave(texto));
      requestAnimationFrame(() => { resultado.current?.focus({ preventScroll: true }); resultado.current?.scrollIntoView({ block: 'start' }); });
    } catch (e) { setErro(ERROS[e instanceof SaveInvalido ? e.message : 'outro'] ?? ERROS['outro']!); }
    setLendo(false);
  };
  const soltar = useRef(abrir); soltar.current = abrir;
  useEffect(() => {
    // Soltar fora do baú também vale: sem isto, o navegador sairia do site para abrir o arquivo.
    const temArquivo = (e: DragEvent) => e.dataTransfer?.types.includes('Files');
    const cima = (e: DragEvent) => { if (temArquivo(e)) { e.preventDefault(); setPorCima(true); } }, fora = (e: DragEvent) => { if (!e.relatedTarget) setPorCima(false); };
    const solta = (e: DragEvent) => { if (temArquivo(e)) { e.preventDefault(); setPorCima(false); void soltar.current(e.dataTransfer!.files[0]); } };
    addEventListener('dragover', cima); addEventListener('dragleave', fora); addEventListener('drop', solta);
    return () => { removeEventListener('dragover', cima); removeEventListener('dragleave', fora); removeEventListener('drop', solta); };
  }, []);
  return (
    <Folha titulo="Meu jogo" tema="azul" classe="meu-jogo" resumo="Escolha o arquivo da sua fazenda e as listas do site se marcam sozinhas.">
      <div className="mj-entrada">
        <div className="mj-solta" data-cima={porCima || undefined} data-lendo={lendo || undefined}>
          <img src="/sprites/cena/bau.png" alt="" width="128" height="128" />
          <p><strong>{lendo ? 'Lendo a sua fazenda…' : porCima ? 'Pode soltar!' : 'Solte o arquivo aqui'}</strong></p>
          <label className="botao mj-escolhe">Escolher arquivo<input type="file" onChange={(e) => { void abrir(e.target.files?.[0]); e.target.value = ''; }} /></label>
          <p className="mj-segredo">O arquivo é lido dentro do seu navegador. Ele não é enviado para lugar nenhum e não é alterado.</p>
        </div>
        <Onde />
      </div>
      <p className="mj-erro" role="alert">{erro}</p>
      {ultima && !leitura && <p className="mj-ultima">Última leitura: fazenda <strong>{ultima.fazenda}</strong>, {data(ultima)}. Jogou mais? É só escolher o arquivo de novo.</p>}
      {leitura && <Resultado key={`${leitura.fazenda}${leitura.dia}${leitura.ano}`} leitura={leitura} caixa={resultado} aoMarcar={setUltima} />}
      <section className="mj-saber"><h2>Bom saber</h2><ul>
        <li><strong>Durma antes</strong>O jogo só grava quando o dia acaba. O que você fez hoje aparece depois de dormir.</li>
        <li><strong>O que ele não conta</strong>O arquivo não diz tudo sobre missões antigas. Essa lista continua para marcar à mão, assim como algumas conquistas que só a Steam registra.</li>
        <li><strong>Com mods</strong>Itens de mods são ignorados. O resto deve ser lido normalmente.</li>
      </ul></section>
    </Folha>
  );
}

function Onde() {
  const [sistema, setSistema] = useState(meuSistema), [copiado, setCopiado] = useState(false), c = CAMINHO[sistema];
  const copiar = async () => { try { await navigator.clipboard.writeText(c.pasta!); setCopiado(true); setTimeout(() => setCopiado(false), 2200); } catch { /* dá para selecionar o texto à mão */ } };
  return (
    <div className="mj-onde"><h2>Onde fica o arquivo</h2>
      <Guias rotulo="Onde você joga" valor={sistema} mudar={(s) => { setSistema(s); setCopiado(false); }} opcoes={(Object.keys(CAMINHO) as Sistema[]).map((id) => ({ id, nome: CAMINHO[id].nome }))} />
      {c.pasta && <p className="mj-pasta"><code>{c.pasta}</code><button type="button" onClick={copiar}>{copiado ? 'Copiado' : 'Copiar'}</button></p>}
      {c.pasta ? <ol key={sistema}>{c.passos.map((p) => <li key={p}>{p}</li>)}</ol> : <ul key={sistema}>{c.passos.map((p) => <li key={p}>{p}</li>)}</ul>}
    </div>
  );
}

function Resultado({ leitura, caixa, aoMarcar }: { leitura: Leitura; caixa: React.RefObject<HTMLElement | null>; aoMarcar: (l: Lembranca) => void }) {
  const { estado, mudar } = useCentro(), { estacao, mudar: mudarEstacao } = useEstacao();
  const [quem, setQuem] = useState(0), [modo, setModo] = useState<ModoJuntar>('somar'), [falhou, setFalhou] = useState(false);
  // O retrato de antes serve para comparar na tela e para desfazer.
  const [antes] = useState(() => ({ listas: Object.fromEntries(LISTAS.map((l) => [l.lista, guardado(l.lista)])), centro: estado, estacao }));
  const [feito, setFeito] = useState(false), pessoa = leitura.pessoas[quem]!, lembranca: Lembranca = { fazenda: leitura.fazenda, estacao: leitura.estacao, dia: leitura.dia, ano: leitura.ano };
  const linhas = LISTAS.map((l) => {
    const tinha = lerMarcados(antes.listas[l.lista] ?? null, l.validos), fica = new Set(juntar(tinha, pessoa.marcas[l.lista] ?? [], modo).filter((x) => l.validos.has(x)));
    return { l, fica, depois: l.contar(fica), muda: l.contar(fica) - l.contar(tinha) };
  });
  const centro = leitura.centro && juntarCentro(antes.centro, leitura.centro, modo), conta = centro && progresso(centro), nozes = linhas.find((x) => x.l.lista === 'nozes')!.l.contar(new Set(pessoa.marcas['nozes']));
  const marcar = () => {
    try { for (const { l, fica } of linhas) localStorage.setItem(CHAVE + l.lista, JSON.stringify([...fica])); localStorage.setItem(LEMBRANCA, JSON.stringify(lembranca)); } catch { setFalhou(true); return; }
    if (centro) mudar(() => centro);
    if (leitura.estacao) mudarEstacao(leitura.estacao);
    setFeito(true); aoMarcar(lembranca);
    if (caixa.current) { caixa.current.scrollIntoView({ block: 'start' }); festejar(caixa.current); }
  };
  const desfazer = () => {
    try { for (const [lista, v] of Object.entries(antes.listas)) { if (v === null) localStorage.removeItem(CHAVE + lista); else localStorage.setItem(CHAVE + lista, v); } } catch { /* se gravou antes, grava agora */ }
    mudar(() => antes.centro); mudarEstacao(antes.estacao); setFeito(false);
  };
  return (
    <section className="mj-resultado" ref={caixa} tabIndex={-1} aria-labelledby="titulo-save" data-feito={feito || undefined}>
      <div className="mj-topo"><div><h2 id="titulo-save">{feito ? 'Tudo marcado' : `Fazenda ${leitura.fazenda}`}</h2><p>{feito ? 'As listas já estão com o progresso do seu jogo.' : `${data(lembranca).replace(/^d/, 'D')}. Confira antes de marcar.`}</p></div>
        {feito && <div className="mj-acoes"><Elo para="/perfeicao" className="botao">Ver o que falta para os 100%</Elo><button type="button" className="mj-desfazer" onClick={desfazer}>Desfazer</button></div>}</div>
      {!feito && leitura.pessoas.length > 1 && <div className="mj-quem"><h3>Quem é você?</h3><Guias rotulo="Personagem" valor={String(quem)} mudar={(v) => setQuem(Number(v))} opcoes={leitura.pessoas.map((p, i) => ({ id: String(i), nome: p.nome }))} /></div>}
      <ul className="mj-listas" aria-label="O que o arquivo diz">
        {linhas.map(({ l, depois, muda }) => <Linha key={l.lista} para={l.para} imagem={l.imagem} nome={l.nome} depois={depois} total={l.total} muda={muda} feito={feito} />)}
        {conta && <Linha para="/centro-comunitario" imagem="/sprites/cena/centro.png" nome={`Conjuntos do Centro Comunitário${centro.modo === 'sorteado' ? ' (sorteados)' : ''}`} depois={conta.prontos} total={conta.total} muda={conta.prontos - progresso(antes.centro).prontos} feito={feito} />}
      </ul>
      {leitura.nozesNoJogo !== null && leitura.nozesNoJogo > nozes && <p className="nota">O jogo conta {leitura.nozesNoJogo} nozes. {leitura.nozesNoJogo - nozes === 1 ? 'De uma delas' : `De ${leitura.nozesNoJogo - nozes} delas`}, o arquivo não diz a origem: confira no mapa da ilha.</p>}
      {!feito && <div className="mj-pe">
        <fieldset><legend>E o que você já marcou à mão?</legend>
          <label><input type="radio" name="modo" checked={modo === 'somar'} onChange={() => setModo('somar')} /><span><strong>Manter e somar</strong>Nada do que você marcou some.</span></label>
          <label><input type="radio" name="modo" checked={modo === 'trocar'} onChange={() => setModo('trocar')} /><span><strong>Trocar pelo arquivo</strong>Fica só o que o jogo confirma.</span></label></fieldset>
        <button type="button" className="botao" onClick={marcar}>Marcar no site</button></div>}
      {falhou && <p className="mj-erro" role="alert">O navegador não deixou guardar as marcas. Verifique se o site pode salvar dados ou saia da janela anônima.</p>}
    </section>
  );
}

const Linha = ({ para, imagem, nome, depois, total, muda, feito }: { para: string; imagem: string; nome: string; depois: number; total: number; muda: number; feito: boolean }) => {
  const dentro = <><img data-voa src={imagem} alt="" width="48" height="48" /><span><strong>{nome}</strong><i className="mj-barra"><b style={{ width: `${Math.min(100, (depois / total) * 100)}%` }} /></i></span><em><b>{depois}</b> de {total}<small data-menos={muda < 0 || undefined}>{muda > 0 ? `${muda} a mais` : muda < 0 ? `${-muda} a menos` : 'igual'}</small></em></>;
  return <li data-cheio={depois >= total || undefined}>{feito ? <Elo para={para}>{dentro}</Elo> : <div>{dentro}</div>}</li>;
};
