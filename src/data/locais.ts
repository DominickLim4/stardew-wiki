import type { DiaSemana, IdMapa } from './tiposMundo';

export interface Local {
  id: string; nome: string; /** Nome da placa no mapa, quando o inteiro não cabe. */ placa?: string; mapa: IdMapa;
  /** Retângulo do prédio no mapa, em ladrilhos do jogo: x, y, largura, altura. */
  area: [number, number, number, number];
  casa?: string; moradores: string[]; sobre: string; loja?: string; nomeLoja?: string;
  /** Minutos desde a meia-noite; depois da meia-noite continua contando (26h = 1560). */
  horario?: [number, number]; fecha?: DiaSemana[]; aviso?: string;
  servicos?: { nome: string; preco: string; nota?: string }[]; link?: { para: string; nome: string };
}
const h = (n: number) => n * 60;

export const LOCAIS: Local[] = [
  { id: 'armazem', nome: 'Armazém do Pierre', placa: 'Pierre', mapa: 'vila', area: [38, 46.9, 9.8, 11], casa: 'pierre-s-general-store', moradores: ['pierre', 'caroline', 'abigail'], loja: 'pierre', nomeLoja: 'Balcão do Pierre', horario: [h(9), h(17)], fecha: ['qua'], sobre: 'A loja fica na frente; a casa da família, atrás. É aqui que você compra quase todas as sementes.', aviso: 'Quando o Centro Comunitário fica pronto, passa a abrir também às quartas.' },
  { id: 'clinica', nome: 'Clínica do Harvey', placa: 'Clínica', mapa: 'vila', area: [33.1, 47.2, 4.8, 9.7], casa: 'harvey-s-clinic', moradores: ['harvey'], loja: 'harvey', nomeLoja: 'Farmácia', horario: [h(9), h(15)], sobre: 'Consultório embaixo, quarto do Harvey em cima. Desmaiou por aí? É aqui que você acorda.', aviso: 'A Maru ajuda na clínica às terças e quintas.' },
  { id: 'saloon', nome: 'Saloon Stardrop', placa: 'Saloon', mapa: 'vila', area: [40, 63, 7.2, 9], casa: 'the-stardrop-saloon', moradores: ['gus'], loja: 'gus', nomeLoja: 'Balcão do Gus', horario: [h(12), h(24)], sobre: 'O ponto de encontro da vila. Sexta à noite é o melhor momento para achar muita gente de uma vez.', aviso: 'Além do cardápio fixo, há um prato do dia.' },
  { id: 'centro', nome: 'Centro Comunitário', mapa: 'vila', area: [47.2, 11.2, 11.8, 10], casa: 'community-center', moradores: [], sobre: 'Abandonado, até os Júnimos aparecerem. Complete os conjuntos e a vila inteira melhora.', link: { para: '/centro-comunitario', nome: 'Marcar meus conjuntos' } },
  { id: 'joja', nome: 'JojaMart', mapa: 'vila', area: [90, 42.2, 16, 10.7], casa: 'jojamart', moradores: [], loja: 'joja', nomeLoja: 'Prateleiras do JojaMart', horario: [h(9), h(23)], sobre: 'O supermercado da grande empresa. Abre todos os dias, mas quase tudo custa 25% mais caro que no Pierre.', aviso: 'Virar membro por 5.000 ouros encerra o Centro Comunitário para sempre.' },
  { id: 'casa-mullner', nome: 'Rua do Rio, 1', placa: 'Alex e avós', mapa: 'vila', area: [54, 54, 8.7, 10], moradores: ['evelyn', 'george', 'alex'], sobre: 'A casa dos Mullner. O Dusty, cachorro do Alex, vive no cercado ao lado.' },
  { id: 'trailer', nome: 'Trailer', placa: 'Pam e Penny', mapa: 'vila', area: [69, 64.8, 7.9, 4.8], moradores: ['pam', 'penny'], sobre: 'Pequeno para duas pessoas. A Robin pode construir uma casa no lugar, depois do Centro Comunitário.' },
  { id: 'casa-lewis', nome: 'Casa do prefeito', placa: 'Prefeito Lewis', mapa: 'vila', area: [56, 74, 8.9, 13.7], moradores: ['lewis'], sobre: 'No quadro de pedidos especiais, ao lado da casa, aparecem missões novas toda segunda.', link: { para: '/missoes', nome: 'Ver os pedidos especiais' } },
  { id: 'casa-haley', nome: 'Alameda do Salgueiro, 2', placa: 'Haley e Emily', mapa: 'vila', area: [19, 80, 8, 9.8], moradores: ['haley', 'emily'], sobre: 'A casa dos pais das duas, que estão viajando. A máquina de costura da Emily fica aqui.' },
  { id: 'casa-jodi', nome: 'Alameda do Salgueiro, 1', placa: 'Jodi e família', mapa: 'vila', area: [7, 75.7, 8, 10.7], moradores: ['jodi', 'kent', 'sam', 'vincent'], sobre: 'O Kent volta da guerra no primeiro dia do ano 2.' },
  { id: 'ferraria', nome: 'Ferraria', mapa: 'vila', area: [91, 74, 5, 8.2], casa: 'blacksmith', moradores: ['clint'], loja: 'clint', nomeLoja: 'Minérios do Clint', horario: [h(9), h(16)], sobre: 'O Clint melhora ferramentas e abre geodos. A ferramenta fica com ele por 2 dias.', aviso: 'Depois que o Centro Comunitário fica pronto, fecha às sextas.', servicos: [
    { nome: 'Abrir um geodo', preco: '25 ouros' }, { nome: 'Ferramenta de cobre', preco: '2.000 ouros', nota: '5 barras de cobre' }, { nome: 'Ferramenta de aço', preco: '5.000 ouros', nota: '5 barras de ferro' }, { nome: 'Ferramenta de ouro', preco: '10.000 ouros', nota: '5 barras de ouro' }, { nome: 'Ferramenta de irídio', preco: '25.000 ouros', nota: '5 barras de irídio' }] },
  { id: 'museu', nome: 'Museu e biblioteca', placa: 'Museu', mapa: 'vila', area: [99, 82, 9.2, 8.2], casa: 'museum', moradores: [], horario: [h(8), h(18)], sobre: 'O Gunther recebe artefatos e minerais. A Penny dá aula para as crianças aqui.', link: { para: '/museu', nome: 'Marcar minhas doações' } },
  { id: 'livreiro', nome: 'Livreiro', mapa: 'vila', area: [106, 16.5, 11, 10.8], casa: 'bookseller', moradores: [], loja: 'livreiro', nomeLoja: 'Banca de livros', horario: [h(6), h(26)], sobre: 'Chega de balão duas vezes por estação. Um pontinho de livro aparece no calendário nos dias certos.', link: { para: '/livros', nome: 'Ver o que cada livro faz' } },
  { id: 'esgoto', nome: 'Esgotos', mapa: 'vila', area: [33.7, 94.5, 2.8, 2.8], casa: 'the-sewers', moradores: ['krobus'], loja: 'krobus', nomeLoja: 'Loja do Krobus', sobre: 'Abre com a chave do Gunther, depois de 60 doações ao museu. A outra entrada fica no sul da floresta.' },
  { id: 'carpintaria', nome: 'Carpintaria da Robin', placa: 'Robin', mapa: 'montanha', area: [6.4, 15, 14.8, 11], casa: 'carpenter-s-shop', moradores: ['robin', 'demetrius', 'maru', 'sebastian'], loja: 'robin', nomeLoja: 'Balcão da Robin', horario: [h(9), h(17)], fecha: ['ter'], sobre: 'A Robin constrói celeiros e amplia sua casa. O laboratório do Demetrius e o quarto da Maru ficam ao lado; o do Sebastian, no porão.', servicos: [
    { nome: 'Primeira ampliação da casa', preco: '10.000 ouros', nota: '450 madeiras. Vem com cozinha' }, { nome: 'Segunda ampliação', preco: '65.000 ouros', nota: '100 madeiras de lei' }, { nome: 'Porão com barricas', preco: '100.000 ouros' }], link: { para: '/animais', nome: 'Ver celeiros e galinheiros' } },
  { id: 'barraca', nome: 'Barraca do Linus', placa: 'Linus', mapa: 'montanha', area: [27.6, 1.8, 3.6, 6.4], moradores: ['linus'], sobre: 'O Linus mora aqui porque quer. Bata um papo: ele não julga quem mexe no lixo.' },
  { id: 'arvore-leo', nome: 'Árvore grande', placa: 'Leo', mapa: 'montanha', area: [13.6, 1.3, 6, 6.6], moradores: ['leo'], sobre: 'Depois de 6 corações com o Leo, os papagaios constroem uma casa para ele aqui.' },
  { id: 'minas', nome: 'Minas', mapa: 'montanha', area: [53, 2.8, 3.2, 3.6], casa: 'the-mines', moradores: ['anao'], loja: 'anao', nomeLoja: 'Loja do Anão', sobre: 'Abrem no dia 5 da primavera. O Anão fica atrás de uma pedra grande, logo na entrada.', aviso: 'Para falar com ele, doe os quatro pergaminhos ao museu.', link: { para: '/monstros', nome: 'Ver os monstros' } },
  { id: 'guilda', nome: 'Guilda dos Aventureiros', placa: 'Guilda', mapa: 'montanha', area: [73, 0.3, 7.3, 9.5], casa: 'adventurer-s-guild', moradores: [], loja: 'guilda', nomeLoja: 'Armas do Marlon', horario: [h(14), h(26)], sobre: 'Marlon e Gil vendem armas e premiam quem limpa as minas. Entra quem derrotou 10 gosmas.', link: { para: '/monstros', nome: 'Ver as metas de caça' } },
  { id: 'rancho', nome: 'Rancho da Marnie', placa: 'Marnie', mapa: 'floresta', area: [81, 7, 22, 10], casa: 'marnie-s-ranch', moradores: ['marnie', 'jas', 'shane'], loja: 'marnie', nomeLoja: 'Balcão da Marnie', horario: [h(9), h(16)], fecha: ['seg', 'ter'], sobre: 'Animais, feno e ferramentas de ordenha. A Marnie some do balcão com frequência: confira onde ela está.', link: { para: '/animais', nome: 'Ver os animais à venda' } },
  { id: 'chale', nome: 'Chalé da Leah', placa: 'Leah', mapa: 'floresta', area: [101, 27, 8.2, 7.4], moradores: ['leah'], sobre: 'Um cômodo só, cheio de esculturas, à beira do rio.' },
  { id: 'torre', nome: 'Torre do Feiticeiro', placa: 'Feiticeiro', mapa: 'floresta', area: [4.2, 15.5, 3.8, 11.8], casa: 'wizard-s-tower', moradores: ['feiticeiro'], loja: 'feiticeiro', nomeLoja: 'Construções mágicas', horario: [h(6), h(23)], sobre: 'Aqui você aprende a ler a língua dos Júnimos.', aviso: 'As construções aparecem depois da missão "Caminho bloqueado".' },
  { id: 'chapeleiro', nome: 'Casa abandonada', placa: 'Loja de chapéus', mapa: 'floresta', area: [30, 88.3, 7.2, 8.2], casa: 'abandoned-house', moradores: [], sobre: 'Um rato vende chapéus na janela. Cada conquista libera um chapéu novo, por 1.000 ouros cada.', link: { para: '/conquistas', nome: 'Ver as conquistas' } },
  { id: 'carroca', nome: 'Carroça itinerante', placa: 'Carroça', mapa: 'floresta', area: [22.6, 7.4, 8.2, 4.8], casa: 'traveling-cart', moradores: [], horario: [h(6), h(20)], fecha: ['seg', 'ter', 'qua', 'qui', 'sab'], sobre: 'Aparece às sextas e domingos com dez itens sorteados. É o jeito mais rápido de achar algo fora da estação.' },
  { id: 'cabana', nome: 'Cabana do Elliott', placa: 'Elliott', mapa: 'praia', area: [46, 4, 5.2, 7], moradores: ['elliott'], sobre: 'Um quarto, um piano e o barulho do mar. Abre das 10h às 18h.' },
  { id: 'peixaria', nome: 'Peixaria do Willy', placa: 'Willy', mapa: 'praia', area: [27.4, 25, 9.3, 9.8], casa: 'fish-shop', moradores: ['willy'], loja: 'willy', nomeLoja: 'Balcão do Willy', horario: [h(9), h(17)], fecha: ['sab'], sobre: 'Varas, iscas e acessórios, que aparecem conforme você sobe de nível em Pesca. O barco para a Ilha Gengibre fica nos fundos.', link: { para: '/peixes', nome: 'Ver os peixes' } },
];
export const localDe = (id: string) => LOCAIS.find((l) => l.id === id);
export const casaDe = (morador: string) => LOCAIS.find((l) => l.moradores.includes(morador));

export function situacao(l: Local, minutos: number, dia: DiaSemana): { aberto: boolean; texto: string } | null {
  if (!l.horario) return null;
  if (l.fecha?.includes(dia)) return { aberto: false, texto: 'Fechado hoje' };
  const aberto = minutos >= l.horario[0] && minutos < l.horario[1];
  return { aberto, texto: aberto ? 'Aberto agora' : 'Fechado a esta hora' };
}
