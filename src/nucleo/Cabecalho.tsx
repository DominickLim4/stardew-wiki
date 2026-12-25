import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router';
import { useBusca } from './Busca';
import { Elo } from './Transicao';

interface Pagina { para: string; nome: string; resumo: string; icone: string }
const GRUPOS: { nome: string; icone: string; paginas: Pagina[] }[] = [
  { nome: 'Fazenda', icone: '/sprites/plantacoes/abobora.png', paginas: [
    { para: '/plantacoes', nome: 'Plantações', resumo: 'Quando plantar e quanto rende', icone: '/sprites/plantacoes/abobora.png' },
    { para: '/arvores', nome: 'Árvores', resumo: 'Frutíferas e silvestres', icone: '/sprites/mundo/arvores/cerejeira-muda.png' },
    { para: '/animais', nome: 'Animais', resumo: 'O que cada bicho produz', icone: '/sprites/animais/galinha-branca.png' },
    { para: '/fazendas', nome: 'Fazendas', resumo: 'Compare os mapas e planeje', icone: '/sprites/obras/barn.png' }] },
  { nome: 'Vila', icone: '/sprites/cena/correio.png', paginas: [
    { para: '/vila', nome: 'Mapa da vila', resumo: 'Entre nas casas e nas lojas', icone: '/sprites/mundo/casas/pierre-s-general-store.png' },
    { para: '/moradores', nome: 'Moradores', resumo: 'História, rotina e presentes', icone: '/sprites/moradores/abigail.png' },
    { para: '/casamento', nome: 'Casamento e casa', resumo: 'Namoro, filhos e reformas', icone: '/sprites/itens/bouquet.png' },
    { para: '/festivais', nome: 'Festivais', resumo: 'Datas, horários e dicas', icone: '/sprites/plantacoes/morango.png' },
    { para: '/centro-comunitario', nome: 'Centro Comunitário', resumo: 'Marque os seus conjuntos', icone: '/sprites/conjuntos/spring-foraging-bundle.png' },
    { para: '/museu', nome: 'Museu', resumo: 'Marque as suas doações', icone: '/sprites/mundo/casas/museum.png' }] },
  { nome: 'Mar e mina', icone: '/sprites/peixes/cioba.png', paginas: [
    { para: '/peixes', nome: 'Peixes', resumo: 'Onde, quando e com que clima', icone: '/sprites/peixes/cioba.png' },
    { para: '/minerais', nome: 'Minerais', resumo: 'De onde sai cada pedra', icone: '/sprites/minerais/diamante.png' },
    { para: '/monstros', nome: 'Monstros', resumo: 'Como vencer e o que largam', icone: '/sprites/mundo/monstros/green-slime.png' },
    { para: '/ilha-gengibre', nome: 'Ilha Gengibre', resumo: 'O mapa das 130 nozes', icone: '/sprites/mundo/noz.png' }] },
  { nome: 'Oficina', icone: '/sprites/artesanato/barril.png', paginas: [
    { para: '/receitas', nome: 'Receitas', resumo: 'O que dá para cozinhar', icone: '/sprites/receitas/pizza.png' },
    { para: '/artesanato', nome: 'Artesanato', resumo: 'Máquinas e materiais', icone: '/sprites/artesanato/barril.png' },
    { para: '/equipamentos', nome: 'Equipamentos', resumo: 'Ferramentas, armas e forja', icone: '/sprites/equipamentos/armas/galaxy-sword.png' },
    { para: '/itens', nome: 'Itens', resumo: 'Onde conseguir e para que serve', icone: '/sprites/itens/wood.png' }] },
  { nome: 'Diário', icone: '/sprites/mundo/livro-perdido.png', paginas: [
    { para: '/meu-jogo', nome: 'Meu jogo', resumo: 'Leia o seu save e marque tudo', icone: '/sprites/cena/bau.png' },
    { para: '/perfeicao', nome: 'Perfeição', resumo: 'O caminho até os 100%', icone: '/sprites/mundo/perfeicao/gold-clock.png' },
    { para: '/missoes', nome: 'Missões', resumo: 'O que pedem e onde achar', icone: '/sprites/cena/correio.png' },
    { para: '/habilidades', nome: 'Habilidades', resumo: 'Níveis e profissões', icone: '/sprites/mundo/habilidades/farming.png' },
    { para: '/conquistas', nome: 'Conquistas', resumo: 'Todas as 49, para ir marcando', icone: '/sprites/mundo/fruta-estrela.png' },
    { para: '/notas-secretas', nome: 'Notas secretas', resumo: 'O que cada papel esconde', icone: '/sprites/cena/lupa.png' },
    { para: '/livros', nome: 'Livros', resumo: 'Poderes e onde comprar', icone: '/sprites/mundo/livro-perdido.png' },
    { para: '/aprender', nome: 'Aprender a jogar', resumo: 'Os primeiros passos', icone: '/sprites/cena/enxada.png' }] },
];

export function Cabecalho() {
  const { abrir } = useBusca(), { pathname } = useLocation();
  const [aberto, setAberto] = useState<number | null>(null);
  const nav = useRef<HTMLElement>(null), saida = useRef(0);
  useEffect(() => setAberto(null), [pathname]);
  useEffect(() => {
    if (aberto === null) return;
    const fora = (e: PointerEvent) => { if (!nav.current!.contains(e.target as Node)) setAberto(null); };
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') { setAberto(null); nav.current!.querySelectorAll<HTMLButtonElement>('li > button')[aberto]?.focus(); } };
    addEventListener('pointerdown', fora); addEventListener('keydown', esc);
    return () => { removeEventListener('pointerdown', fora); removeEventListener('keydown', esc); };
  }, [aberto]);
  const mouse = (e: React.PointerEvent, faz: () => void) => { if (e.pointerType === 'mouse') { clearTimeout(saida.current); faz(); } };
  return (
    <header className="cabecalho">
      <Elo para="/" className="marca">Stardew Wiki</Elo>
      <nav ref={nav} aria-label="Principal" onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget) && e.relatedTarget) setAberto(null); }}>
        <ul>
          {GRUPOS.map((g, i) => (
            <li key={g.nome} onPointerEnter={(e) => mouse(e, () => setAberto(i))} onPointerLeave={(e) => mouse(e, () => { saida.current = window.setTimeout(() => setAberto(null), 180); })}>
              {/* Com mouse o grupo já abriu ao passar por cima: o clique não pode fechar. */}
              <button type="button" aria-expanded={aberto === i} data-atual={g.paginas.some((p) => pathname === p.para || pathname.startsWith(`${p.para}/`)) || undefined}
                onClick={(e) => setAberto((e.nativeEvent as PointerEvent).pointerType === 'mouse' || aberto !== i ? i : null)}><img src={g.icone} alt="" /><span>{g.nome}</span></button>
              {aberto === i && <ul className="submenu">{g.paginas.map((p) => <li key={p.para}><Elo para={p.para} onClick={() => setAberto(null)}><img data-voa src={p.icone} alt="" /><span><strong>{p.nome}</strong><small>{p.resumo}</small></span></Elo></li>)}</ul>}
            </li>
          ))}
        </ul>
      </nav>
      <button type="button" className="abrir-busca" data-cursor="lupa" onClick={() => abrir()} aria-keyshortcuts="/ Meta+K">Buscar <kbd>/</kbd></button>
    </header>
  );
}
