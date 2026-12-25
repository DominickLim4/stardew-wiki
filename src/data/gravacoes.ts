/** Tudo que se ensina com vídeo. As cinco primeiras têm animação desenhada enquanto a gravação não chega. */
export type GrupoLicao = 'fazenda' | 'animais' | 'oficina' | 'vila';
export interface Gravacao {
  id: string; grupo: GrupoLicao; nome: string; titulo: string; passos: string[]; dica: string; pagina: string; rotulo: string; imagem: string;
  /** Roteiro para quem grava: o que mostrar, do começo ao fim, e o que separar antes. */
  roteiro: string; prepare: string; segundos: string;
}
const cena = (n: string) => `/sprites/cena/${n}.png`;

export const NOME_GRUPO: Record<GrupoLicao, string> = { fazenda: 'Na fazenda', animais: 'Com os animais', oficina: 'Cozinha e oficina', vila: 'Na vila e na mina' };

export const GRAVACOES: Gravacao[] = [
  { id: 'plantar', grupo: 'fazenda', nome: 'Plantar', titulo: 'Da terra dura à semente', imagem: cena('enxada'), pagina: '/plantacoes', rotulo: 'Ver todas as plantações',
    passos: ['Com a enxada na mão, clique na terra para arar.', 'Selecione a semente e clique no quadrado arado.'], dica: 'Confira a estação no pacote: quando ela vira, a planta fora de época morre.',
    roteiro: 'Are 3 quadrados em fila com a enxada e plante uma semente em cada um.', prepare: 'Enxada, 3 sementes e um pedaço de terra limpo', segundos: '8 a 10' },
  { id: 'regar', grupo: 'fazenda', nome: 'Regar', titulo: 'Água todo dia, colheita na data', imagem: cena('regador'), pagina: '/plantacoes', rotulo: 'Calcular minha colheita',
    passos: ['Encha o regador no poço ou em qualquer água.', 'Regue cada quadrado uma vez por dia. A terra escurece.', 'Dia após dia ela cresce. Sem água, o crescimento para.'], dica: 'Em dia de chuva o céu rega por você: use o tempo livre para pescar ou minerar.',
    roteiro: 'Encha o regador na água, ande até as mudas e regue 3 quadrados, mostrando a terra escurecer.', prepare: 'Regador vazio e mudas perto da água', segundos: '8 a 10' },
  { id: 'colher', grupo: 'fazenda', nome: 'Colher e vender', titulo: 'Da terra para a caixa de remessas', imagem: cena('foice'), pagina: '/plantacoes', rotulo: 'Quanto cada uma rende',
    passos: ['Chegue perto da planta pronta e clique nela.', 'Leve a colheita até a caixa de remessas, ao lado da casa.', 'O dinheiro cai na conta quando você dorme.'], dica: 'Errou? Enquanto não dormir, dá para tirar da caixa a última coisa que você colocou.',
    roteiro: 'Colha 3 plantas prontas, ande até a caixa de remessas e jogue a colheita dentro.', prepare: '3 plantas prontas, o mais perto possível da caixa', segundos: '8 a 12' },
  { id: 'aspersor', grupo: 'fazenda', nome: 'Aspersor', titulo: 'Nunca mais regue tudo à mão', imagem: '/sprites/artesanato/aspersor-de-qualidade.png', pagina: '/artesanato/aspersor-de-qualidade', rotulo: 'Ver a receita do aspersor',
    passos: ['Coloque o aspersor no meio da terra arada.', 'Na manhã seguinte, os quadrados em volta já amanhecem regados.'], dica: 'O comum rega 4 quadrados, o de qualidade rega 8 e o de irídio rega 24.',
    roteiro: 'Coloque um aspersor no meio de 8 quadrados arados e secos. Corte para a manhã seguinte, com a terra molhada.', prepare: '1 aspersor de qualidade e 8 quadrados arados em volta', segundos: '6 a 10' },
  { id: 'cortar-arvore', grupo: 'fazenda', nome: 'Cortar árvore', titulo: 'Madeira, seiva e uma semente nova', imagem: cena('machado'), pagina: '/itens/madeira', rotulo: 'Para que serve a madeira',
    passos: ['Bata no tronco com o machado até a árvore cair.', 'Bata no toco que sobrou: ele dá mais madeira.', 'Plante a semente que cair, para nascer outra.'], dica: 'A árvore cai para o lado contrário ao seu, então não perca a madeira na água.',
    roteiro: 'Derrube uma árvore adulta, tire o toco e pegue o que caiu no chão.', prepare: 'Machado (melhorado grava mais rápido) e uma árvore longe da água', segundos: '10 a 14' },

  { id: 'carinho', grupo: 'animais', nome: 'Fazer carinho', titulo: 'Bicho feliz produz melhor', imagem: '/sprites/animais/coelho.png', pagina: '/animais', rotulo: 'Conhecer os animais',
    passos: ['Clique em cada animal uma vez por dia.', 'O coração mostra que ele gostou.'], dica: 'Em dia de sol, abra a portinhola: pastar grama fresca também deixa os animais contentes.',
    roteiro: 'Entre no galinheiro ou celeiro e faça carinho em 3 animais, esperando o coração aparecer em cada um.', prepare: '3 animais juntos, antes de receberem carinho no dia', segundos: '6 a 8' },
  { id: 'ordenhar', grupo: 'animais', nome: 'Ordenhar', titulo: 'Leite fresco com o balde', imagem: cena('balde'), pagina: '/animais/vaca-branca', rotulo: 'Quanto rende uma vaca',
    passos: ['Compre o balde de leite na loja da Marnie.', 'Com o balde na mão, clique na vaca ou na cabra adulta.'], dica: 'Vaca dá leite todo dia; cabra, dia sim, dia não.',
    roteiro: 'Selecione o balde e tire leite de 2 vacas, mostrando o leite entrar no inventário.', prepare: 'Balde de leite e 2 vacas com leite no dia', segundos: '6 a 8' },
  { id: 'tosquiar', grupo: 'animais', nome: 'Tosquiar', titulo: 'A lã sai com a tesoura', imagem: cena('tesoura'), pagina: '/animais/ovelha', rotulo: 'Quanto rende uma ovelha',
    passos: ['Compre a tesoura na loja da Marnie.', 'Clique na ovelha quando ela estiver bem peluda.'], dica: 'No tear, a lã vira tecido e vale mais.',
    roteiro: 'Tosquie uma ovelha peluda e mostre como ela fica sem a lã.', prepare: 'Tesoura e 1 ou 2 ovelhas com lã', segundos: '5 a 8' },
  { id: 'feno', grupo: 'animais', nome: 'Guardar feno', titulo: 'A comida do inverno se junta antes', imagem: '/sprites/itens/hay.png', pagina: '/itens/feno', rotulo: 'Onde conseguir feno',
    passos: ['Construa um silo com a Robin antes de cortar grama.', 'Corte a grama com a foice: parte dela vira feno no silo.', 'No galinheiro ou celeiro, pegue o feno e ponha no comedouro.'], dica: 'No inverno não tem grama, e cada animal come um feno por dia.',
    roteiro: 'Corte grama com a foice até aparecer o aviso de feno. Depois, dentro do galinheiro, pegue feno e encha o comedouro.', prepare: 'Silo pronto, grama alta e comedouro vazio', segundos: '10 a 14' },

  { id: 'cozinhar', grupo: 'oficina', nome: 'Cozinhar', titulo: 'Do ingrediente ao prato', imagem: '/sprites/receitas/pizza.png', pagina: '/receitas', rotulo: 'Ver o que dá para cozinhar',
    passos: ['Amplie a casa com a Robin para ganhar a cozinha.', 'Clique no fogão e escolha um prato que não esteja apagado.', 'Segure o prato e clique em você para comer.'], dica: 'O fogão também usa o que está na geladeira: guarde os ingredientes lá.',
    roteiro: 'Clique no fogão, passe o mouse por um prato para mostrar os ingredientes, cozinhe e coma.', prepare: 'Casa com cozinha e ingredientes de um prato com efeito', segundos: '8 a 12' },
  { id: 'fabricar', grupo: 'oficina', nome: 'Fabricar', titulo: 'Seu primeiro baú', imagem: cena('bau'), pagina: '/artesanato', rotulo: 'Ver tudo que dá para fabricar',
    passos: ['Abra o menu e vá até a aba de fabricação.', 'Passe o mouse para ver os materiais e clique para fazer.', 'Escolha o item na barra e clique no chão para colocar.'], dica: 'Item apagado é receita que você já sabe, mas falta material.',
    roteiro: 'Abra a aba de fabricação, faça um baú, feche o menu, coloque o baú no chão e abra.', prepare: '50 madeiras e espaço livre no chão', segundos: '8 a 12' },
  { id: 'maquina', grupo: 'oficina', nome: 'Usar máquina', titulo: 'A fruta entra, o vinho sai', imagem: '/sprites/artesanato/barril.png', pagina: '/artesanato/barril', rotulo: 'O que o barril faz',
    passos: ['Segure a fruta e clique no barril.', 'Espere: ele balança enquanto trabalha.', 'Quando o balão aparecer em cima, clique para recolher.'], dica: 'Todas as máquinas funcionam do mesmo jeito: segure o item e clique nela.',
    roteiro: 'Ponha uma fruta em 2 ou 3 barris. Corte para eles prontos, com o balão em cima, e recolha.', prepare: '2 ou 3 barris e frutas iguais', segundos: '8 a 10' },
  { id: 'fundir', grupo: 'oficina', nome: 'Fundir minério', titulo: 'De minério a barra', imagem: '/sprites/minerais/barra-de-cobre.png', pagina: '/artesanato/fornalha', rotulo: 'Ver a fornalha',
    passos: ['Separe 5 minérios iguais e 1 carvão.', 'Segure o minério e clique na fornalha.', 'Volte quando a barra aparecer em cima.'], dica: 'O carvão só precisa estar no inventário: não é ele que você segura.',
    roteiro: 'Coloque 5 minérios de cobre na fornalha, mostre o fogo aceso e recolha a barra pronta.', prepare: 'Fornalha, 5 minérios de cobre e 1 carvão', segundos: '8 a 10' },

  { id: 'presentear', grupo: 'vila', nome: 'Presentear', titulo: 'Amizade começa pelo presente certo', imagem: '/sprites/minerais/ametista.png', pagina: '/moradores', rotulo: 'Ver o que cada um ama',
    passos: ['Segure o item e chegue perto da pessoa.', 'Clique nela para entregar.', 'Se ela ama o item, a amizade sobe bem mais rápido.'], dica: 'Cada pessoa aceita dois presentes por semana, um por dia. No aniversário, o presente vale oito vezes mais.',
    roteiro: 'Entregue uma ametista para a Abigail e mostre a reação e a fala dela.', prepare: '1 ametista e um dia em que ela ainda não ganhou presente', segundos: '6 a 9' },
  { id: 'coletar', grupo: 'vila', nome: 'Coletar', titulo: 'Tem coisa boa no chão', imagem: '/sprites/itens/leek.png', pagina: '/itens', rotulo: 'O que dá para coletar',
    passos: ['Ande pela floresta, pela montanha e pela praia.', 'Clique no que estiver no chão para pegar.'], dica: 'Guarde um de cada: vários conjuntos do Centro Comunitário pedem coletas.',
    roteiro: 'Ande pela floresta e pegue 3 coletas seguidas.', prepare: 'Um dia com várias coletas na mesma tela', segundos: '6 a 9' },
  { id: 'entregar-conjunto', grupo: 'vila', nome: 'Entregar conjunto', titulo: 'Os Junimos cuidam do resto', imagem: '/sprites/conjuntos/spring-foraging-bundle.png', pagina: '/centro-comunitario', rotulo: 'Marcar os meus conjuntos',
    passos: ['No Centro Comunitário, clique na placa dourada da sala.', 'Escolha o conjunto e clique no item do seu inventário.', 'Com o conjunto completo, clique no presente para pegar o prêmio.'], dica: 'Pelo ícone no inventário você confere o que falta de qualquer lugar, mas a entrega é só no Centro.',
    roteiro: 'Abra a placa de uma sala, entregue o último item de um conjunto e pegue o prêmio.', prepare: 'Um conjunto faltando só 1 item, e o item com você', segundos: '10 a 14' },
  { id: 'melhorar-ferramenta', grupo: 'vila', nome: 'Melhorar ferramenta', titulo: 'Dois dias sem ela, uma vida mais fácil', imagem: cena('picareta'), pagina: '/minerais/barra-de-cobre', rotulo: 'Como fazer a barra',
    passos: ['Leve a ferramenta, 5 barras e o ouro para o Clint.', 'Escolha melhorar ferramentas e confirme.', 'Volte depois de dois dias para buscar.'], dica: 'Entregue o regador na véspera de um dia de chuva, para não perder rega.',
    roteiro: 'Fale com o Clint, abra o menu de melhorias e entregue uma ferramenta.', prepare: 'Ferramenta básica, 5 barras de cobre e 2.000 ouros', segundos: '8 a 10' },
  { id: 'abrir-geodo', grupo: 'vila', nome: 'Abrir geodo', titulo: 'O que tem aí dentro?', imagem: '/sprites/minerais/geodo.png', pagina: '/minerais', rotulo: 'Ver os minerais',
    passos: ['Leve os geodos para o Clint na ferraria.', 'Coloque o geodo na bigorna e veja o que sai.'], dica: 'Cada geodo custa 25 ouros para abrir. O museu quer um de cada mineral novo.',
    roteiro: 'Abra 3 geodos seguidos no Clint, mostrando o martelo e o que sai.', prepare: '3 geodos e 75 ouros', segundos: '8 a 12' },
  { id: 'pescar', grupo: 'vila', nome: 'Pescar', titulo: 'Segure, solte e acompanhe', imagem: cena('vara'), pagina: '/peixes', rotulo: 'Ver que peixe morde agora',
    passos: ['Segure o botão para carregar o arremesso e solte.', 'Espere a exclamação e clique na hora.', 'Clique para subir a barra verde e mantenha o peixe dentro dela.'], dica: 'Sem mordida? Troque de hora, de clima ou de lugar.',
    roteiro: 'Lance a linha com força máxima, espere a exclamação e pesque um peixe do começo ao fim.', prepare: 'Vara e um peixe fácil, como a carpa', segundos: '12 a 18' },
  { id: 'covo', grupo: 'vila', nome: 'Usar covo', titulo: 'A armadilha pesca por você', imagem: '/sprites/artesanato/covo.png', pagina: '/artesanato/covo', rotulo: 'Ver a receita do covo',
    passos: ['Coloque o covo na água, perto da margem.', 'Clique nele com uma isca na mão.', 'Volte no dia seguinte para recolher.'], dica: 'Água doce e água salgada dão bichos diferentes.',
    roteiro: 'Coloque 2 covos na água e ponha isca. Corte para a manhã seguinte e recolha.', prepare: '2 covos e 2 iscas', segundos: '8 a 12' },
  { id: 'minerar', grupo: 'vila', nome: 'Minerar', titulo: 'Pedra comum não brilha', imagem: '/sprites/minerais/minerio-de-cobre.png', pagina: '/minerais', rotulo: 'Ver todos os minerais',
    passos: ['Procure pedras com pontos coloridos: é minério.', 'Bata com a picareta até quebrar. Picareta melhor, menos golpes.', 'Pegue o minério e desça quando a escada aparecer.'], dica: 'O elevador guarda seu progresso de 5 em 5 níveis. Leve comida para recuperar energia.',
    roteiro: 'Quebre uma pedra comum e um nódulo de cobre, pegue o minério.', prepare: 'Picareta e um nível com cobre perto da entrada', segundos: '8 a 10' },
  { id: 'descer', grupo: 'vila', nome: 'Descer na mina', titulo: 'Escada, elevador e escadaria', imagem: '/sprites/artesanato/escadaria.png', pagina: '/artesanato/escadaria', rotulo: 'Fazer uma escadaria',
    passos: ['Quebre pedras e derrote monstros até a escada aparecer.', 'Clique nela para ir ao próximo nível.', 'De 5 em 5 níveis, o elevador passa a parar ali.'], dica: 'Com 99 pedras você fabrica uma escadaria e desce na hora.',
    roteiro: 'Quebre pedras até a escada aparecer e desça. Depois use o elevador para escolher um nível.', prepare: 'Um nível perto de um múltiplo de 5', segundos: '10 a 14' },
  { id: 'lutar', grupo: 'vila', nome: 'Lutar', titulo: 'Bata, recue e coma na hora certa', imagem: '/sprites/itens/slime.png', pagina: '/receitas', rotulo: 'Comidas que ajudam na luta',
    passos: ['Espere o monstro chegar perto e bata com a espada.', 'Afaste-se antes do próximo ataque dele.', 'Se a vida baixar, coma alguma coisa.'], dica: 'Jogando sozinho, abrir o inventário pausa o jogo: respire e escolha a comida.',
    roteiro: 'Derrote 2 ou 3 gosmas com a espada e coma algo no fim.', prepare: 'Espada, comida e um nível com gosmas', segundos: '8 a 12' },
];

const arquivos = import.meta.glob<string>('../gravacoes/*.{mp4,webm,mov,gif}', { eager: true, query: '?url', import: 'default' });
/** Endereço da gravação, se o arquivo `src/gravacoes/<id>.*` existir. */
export function videoDe(id: string): string | null {
  for (const [caminho, url] of Object.entries(arquivos)) if (caminho.split('/').at(-1)!.replace(/\.\w+$/, '') === id) return url;
  return null;
}
