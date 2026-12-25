import { progresso } from '../data/centro';
import { animais, minerais, moradores, nomeEstacao, peixes, plantacoes, receitas, salas } from '../data/dados';
import { useCentro } from '../nucleo/Centro';
import { useEstacao } from '../nucleo/Estacao';
import { Elo } from '../nucleo/Transicao';

const seis = <T,>(lista: T[]) => { const passo = Math.max(1, Math.floor(lista.length / 6)); return lista.filter((_, i) => i % passo === 0).slice(0, 6); };

export function Perguntas() {
  const { estacao } = useEstacao(), { estado } = useCentro(), centro = progresso(estado);
  const nome = nomeEstacao(estacao).toLowerCase(), na = estacao === 'primavera' ? 'na' : 'no';
  const plantas = plantacoes.filter((p) => p.estacoes.includes(estacao)), aniversarios = moradores.filter((m) => m.aniversario?.estacao === estacao);
  const naAgua = peixes.filter((p) => p.categoria === 'comum' && p.estacoes.includes(estacao)), gemas = minerais.filter((m) => m.tipo === 'gema');
  const linhas = [
    { para: '/plantacoes', cor: 'verde', pergunta: 'O que eu planto agora?', resposta: `${plantas.length} ${plantas.length === 1 ? 'planta cresce' : 'plantas crescem'} ${na} ${nome}`, imagens: seis(plantas).map((p) => p.imagem) },
    { para: '/peixes', cor: 'azul', pergunta: 'Que peixe está mordendo?', resposta: `${naAgua.length} peixes de vara ${na} ${nome}`, imagens: seis(naAgua).map((p) => p.imagem) },
    { para: '/moradores', cor: 'ouro', pergunta: 'O que eu dou de presente?', resposta: `${aniversarios.length} aniversários ${na} ${nome}`, imagens: seis(aniversarios).map((m) => m.imagem) },
    { para: '/minerais', cor: 'pedra', pergunta: 'Onde eu acho esse minério?', resposta: `${minerais.length} minerais e onde cada um aparece`, imagens: seis(gemas).map((m) => m.imagem) },
    { para: '/receitas', cor: 'tomate', pergunta: 'O que dá para cozinhar?', resposta: `Escolha o que tem na geladeira e veja quais dos ${receitas.length} pratos fecham`, imagens: seis(receitas).map((r) => r.imagem) },
    { para: '/animais', cor: 'pasto', pergunta: 'Que bicho vale a pena?', resposta: 'Preço, casa e quanto cada um rende', imagens: ['White Chicken', 'White Cow', 'Goat', 'Rabbit', 'Sheep', 'Pig'].map((n) => animais.find((a) => a.ingles === n)!.imagem) },
    { para: '/centro-comunitario', cor: 'junimo', pergunta: 'O que falta entregar?', resposta: centro.prontos ? `${centro.prontos} de ${centro.total} conjuntos do Centro Comunitário prontos` : `Os ${centro.total} conjuntos do Centro Comunitário, para ir marcando`, imagens: salas.slice(0, 6).map((s) => s.conjuntos[0]!.imagem) },
    { para: '/vila', cor: 'verde', pergunta: 'Onde essa pessoa está agora?', resposta: 'O mapa da vila hora a hora, com casas e lojas para entrar', imagens: ['pierre-s-general-store', 'the-stardrop-saloon', 'blacksmith', 'museum', 'marnie-s-ranch'].map((i) => `/sprites/mundo/casas/${i}.png`) },
    { para: '/monstros', cor: 'pedra', pergunta: 'Como eu venço esse monstro?', resposta: 'Vida, dano, onde aparece e o que larga', imagens: ['green-slime', 'bat', 'dust-sprite', 'skeleton', 'serpent', 'ghost'].map((i) => `/sprites/mundo/monstros/${i}.png`) },
    { para: '/ilha-gengibre', cor: 'azul', pergunta: 'Onde estão as nozes douradas?', resposta: 'As 130 da Ilha Gengibre, pino por pino', imagens: ['/sprites/mundo/noz.png', '/sprites/mundo/arvores/palmeira.png', '/sprites/itens/banana.png', '/sprites/itens/mango.png', '/sprites/itens/ginger.png'] },
    { para: '/missoes', cor: 'ouro', pergunta: 'O que essa carta está pedindo?', resposta: 'Cada missão, o que levar e onde achar', imagens: ['robin', 'lewis', 'willy', 'marnie', 'linus', 'pam'].map((i) => `/sprites/moradores/${i}.png`) },
    { para: '/perfeicao', cor: 'ouro', pergunta: 'O que falta para os 100%?', resposta: 'As 11 partes da Perfeição, para marcar e acompanhar', imagens: ['/sprites/mundo/perfeicao/gold-clock.png', '/sprites/mundo/fruta-estrela.png', '/sprites/mundo/perfeicao/earth-obelisk.png', '/sprites/peixes/cioba.png', '/sprites/receitas/pizza.png', '/sprites/mundo/noz.png'] },
    { para: '/meu-jogo', cor: 'azul', pergunta: 'Já joga? Traga o seu save', resposta: 'Escolha o arquivo da fazenda e as listas se marcam sozinhas', imagens: ['/sprites/cena/bau.png', '/sprites/plantacoes/abobora.png', '/sprites/peixes/cioba.png', '/sprites/moradores/abigail.png', '/sprites/mundo/noz.png'] },
    { para: '/equipamentos', cor: 'pedra', pergunta: 'Que arma e que ferramenta eu melhoro?', resposta: 'Custo, dano e onde achar, com uma forja para testar', imagens: ['armas/galaxy-sword', 'ferramentas/pickaxe-iridium', 'ferramentas/watering-can-gold', 'botas/space-boots', 'aneis/iridium-band', 'armas/infinity-gavel'].map((i) => `/sprites/equipamentos/${i}.png`) },
    { para: '/casamento', cor: 'tomate', pergunta: 'Como eu caso com alguém?', resposta: 'Do primeiro presente ao quarto do bebê, evento por evento', imagens: ['/sprites/itens/bouquet.png', ...['leah', 'sebastian', 'penny', 'harvey', 'emily'].map((i) => `/sprites/moradores/${i}.png`)] },
    { para: '/fazendas', cor: 'pasto', pergunta: 'Onde eu ponho cada coisa?', resposta: 'Monte aspersores e celeiros no mapa da sua fazenda', imagens: ['/sprites/obras/barn.png', '/sprites/artesanato/aspersor-de-iridio.png', '/sprites/obras/silo.png', '/sprites/artesanato/espantalho.png', '/sprites/obras/coop.png'] },
    { para: '/aprender', cor: 'claro', pergunta: 'Acabei de chegar. E agora?', resposta: 'Os primeiros dias, passo a passo', imagens: ['enxada', 'regador', 'foice', 'picareta', 'vara'].map((i) => `/sprites/cena/${i}.png`) },
  ];
  return (
    <section className="perguntas" aria-labelledby="titulo-perguntas">
      <div className="miolo">
        <h2 id="titulo-perguntas">Comece pela sua dúvida</h2>
        <ul>
          {linhas.map((l) => (
            <li key={l.para} data-brota>
              <Elo para={l.para} data-cor={l.cor}>
                <strong>{l.pergunta}</strong><span>{l.resposta}</span>
                <i aria-hidden="true">{l.imagens.map((src, i) => <img key={src} src={src} alt="" style={{ '--i': i } as React.CSSProperties} />)}</i>
              </Elo>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
