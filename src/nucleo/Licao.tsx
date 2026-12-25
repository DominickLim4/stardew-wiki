import { useEffect, useRef, useState } from 'react';
import { ALTURA, ANIMACOES, IMAGENS, LARGURA, type Animacao, type Imagens } from '../cena/licoes';
import { carregarTodos } from '../cena/sprites';
import { videoDe, type Gravacao } from '../data/gravacoes';
import { animarNaTela, movimentoReduzido } from './movimento';
import { Elo } from './Transicao';

function Passos({ passos, atual, pular }: { passos: string[]; atual?: number; pular?: (i: number) => void }) {
  return <ol>{passos.map((p, i) => <li key={p}>{pular ? <button type="button" aria-current={atual === i ? 'step' : undefined} onClick={() => pular(i)}>{p}</button> : <span>{p}</span>}</li>)}</ol>;
}
function Texto({ licao, children }: { licao: Gravacao; children: React.ReactNode }) {
  return <div className="laco-texto"><h3>{licao.titulo}</h3>{children}<p className="laco-dica">{licao.dica}</p><Elo para={licao.pagina} className="botao">{licao.rotulo}</Elo></div>;
}
/** Só aparece no modo de desenvolvimento, para quem está gravando. */
function Pendente({ id }: { id: string }) {
  return import.meta.env.DEV ? <Elo para={`/gravacoes#${id}`} className="falta-gravar">Falta gravar: {id}</Elo> : null;
}

function ComVideo({ licao, src }: { licao: Gravacao; src: string }) {
  const video = useRef<HTMLVideoElement>(null), [tocando, setTocando] = useState(() => !movimentoReduzido());
  useEffect(() => {
    const v = video.current;
    if (!v) return;
    // Fora da tela o vídeo para, para não gastar bateria.
    const o = new IntersectionObserver(([e]) => { if (e!.isIntersecting && tocando) void v.play().catch(() => setTocando(false)); else v.pause(); });
    o.observe(v);
    return () => o.disconnect();
  }, [tocando]);
  const gif = /\.gif(\?|$)/.test(src) || src.startsWith('data:image/gif');
  return (
    <div className="laco">
      <div className="laco-tela">
        {gif ? <img src={src} alt={`Gravação do jogo: ${licao.titulo}`} loading="lazy" /> : <>
          <video ref={video} src={src} loop muted playsInline preload="metadata" aria-label={`Gravação do jogo: ${licao.titulo}`} />
          <button type="button" onClick={() => setTocando(!tocando)}>{tocando ? 'Pausar' : 'Tocar'}</button></>}
      </div>
      <Texto licao={licao}><Passos passos={licao.passos} /></Texto>
    </div>
  );
}

function ComAnimacao({ licao, animacao }: { licao: Gravacao; animacao: Animacao }) {
  const tela = useRef<HTMLCanvasElement>(null), tempo = useRef(0);
  const [tocando, setTocando] = useState(() => !movimentoReduzido()), [passo, setPasso] = useState(0);
  const andando = useRef(tocando);
  andando.current = tocando;
  const redesenhar = useRef(() => {});
  useEffect(() => {
    const ctx = tela.current!.getContext('2d')!;
    ctx.imageSmoothingEnabled = false;
    tempo.current = 0; setPasso(0);
    let imagens: Imagens | null = null, parar = () => {}, vivo = true, antes = 0;
    const pintar = () => { if (imagens) { ctx.clearRect(0, 0, LARGURA, ALTURA); animacao.pintar(ctx, imagens, tempo.current); } };
    redesenhar.current = pintar;
    void carregarTodos<keyof typeof IMAGENS>(IMAGENS).then((s) => {
      if (!vivo) return;
      imagens = s;
      pintar();
      parar = animarNaTela(tela.current!, (t) => {
        const dt = t - antes; antes = t;
        if (!andando.current) return;
        tempo.current = (tempo.current + dt) % animacao.duracao;
        setPasso(animacao.em.findLastIndex((em) => tempo.current >= em));
        pintar();
      });
    });
    return () => { vivo = false; parar(); };
  }, [animacao]);
  const pular = (i: number) => { tempo.current = animacao.em[i]! + (tocando ? 0.01 : 1); setPasso(i); redesenhar.current(); };
  return (
    <div className="laco">
      <div className="laco-tela">
        <canvas ref={tela} width={LARGURA} height={ALTURA} role="img" aria-label={`Animação: ${licao.passos.join(' ')}`} />
        <button type="button" onClick={() => setTocando(!tocando)}>{tocando ? 'Pausar' : 'Tocar'}</button>
        <Pendente id={licao.id} />
      </div>
      <Texto licao={licao}><Passos passos={licao.passos} atual={passo} pular={pular} /></Texto>
    </div>
  );
}

/** Uma lição: usa a gravação do jogo se ela existir, senão a animação desenhada, senão só a figura e os passos. */
export function Licao({ licao }: { licao: Gravacao }) {
  const src = videoDe(licao.id), animacao = ANIMACOES[licao.id];
  if (src) return <ComVideo licao={licao} src={src} />;
  if (animacao) return <ComAnimacao licao={licao} animacao={animacao} />;
  return (
    <div className="laco laco-curto">
      <div className="laco-tela"><img className="laco-figura" src={licao.imagem} alt="" loading="lazy" /><Pendente id={licao.id} /></div>
      <Texto licao={licao}><Passos passos={licao.passos} /></Texto>
    </div>
  );
}
