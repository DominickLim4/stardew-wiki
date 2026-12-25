import bruto from './mundo/casamento.json';
import type { ItemMundo } from './tiposMundo';

interface Material extends ItemMundo { quantidade: number }
const dados = bruto as unknown as { casa: { id: string; preco: number; materiais: Material[]; imagem: string }[]; reformas: { id: string; ingles: string; preco: number; imagem: string }[]; quartos: Record<string, string>; itens: Record<string, ItemMundo> };
export const QUARTOS = dados.quartos;

/** Os textos que existem só aqui: o pacote traz preço e imagem em inglês. */
const CASA: Record<string, { nome: string; ganha: string; muda: string[] }> = {
  'starting-farmhouse': { nome: 'A casa do começo', ganha: 'Um cômodo, uma cama e uma televisão.', muda: ['Ainda não dá para cozinhar', 'Ainda não dá para casar'] },
  'upgrade-1': { nome: 'Primeira reforma', ganha: 'Cozinha com geladeira e cama de casal.', muda: ['Você passa a cozinhar', 'Já dá para casar'] },
  'upgrade-2': { nome: 'Segunda reforma', ganha: 'Mais dois cômodos e um quarto com berço.', muda: ['Já dá para ter filhos', 'A Robin libera as reformas de cômodos'] },
  cellar: { nome: 'Adega', ganha: 'Um porão embaixo da cozinha, já com 33 barris para envelhecer.', muda: ['Vinho e queijo envelhecem e dobram de preço', 'Leva 56 dias para o vinho chegar ao máximo'] },
};
export const CASA_ETAPAS = dados.casa.map((c) => ({ ...c, ...CASA[c.id]! }));
const REFORMAS: Record<string, [string, string]> = {
  'remove-crib': ['Remover Berço', 'Tira o berço para usar o espaço. Dá para pôr de volta.'], 'open-bedroom': ['Abrir Quarto', 'Derruba a parede entre o quarto e a sala.'],
  'add-southern-room': ['Adicionar Cômodo ao Sul', 'Um cômodo novo na parte de baixo da casa.'], 'add-corner-room': ['Adicionar Cômodo de Canto', 'Um cômodo novo no canto da casa.'],
  'expand-corner-room': ['Expandir Cômodo de Canto', 'Aumenta o cômodo de canto. Precisa dele pronto.'], 'add-attic': ['Adicionar Sótão', 'Um espaço no alto, bom para baús.'],
  cubby: ['Adicionar Cubículo', 'Um cantinho pequeno, bom para guardar coisas.'], 'dining-room': ['Adicionar Sala de Jantar', 'O maior cômodo extra de todos.'], 'open-dining-room': ['Abrir Sala de Jantar', 'Abre a parede da sala de jantar. Precisa dela pronta.'],
};
export const COMODOS = dados.reformas.map((r) => ({ ...r, nome: REFORMAS[r.id]![0], faz: REFORMAS[r.id]![1] }));

/** Do primeiro presente ao casamento. */
export const PASSOS: { coracoes: string; nome: string; faca: string; imagem: string; onde: string }[] = [
  { coracoes: '0 a 8', nome: 'Faça amizade', faca: 'Converse todo dia e dê 2 presentes por semana. Com 8 corações, a amizade para de subir até você pedir em namoro.', imagem: '/sprites/plantacoes/morango.png', onde: 'No aniversário, o presente vale 8 vezes mais' },
  { coracoes: '8', nome: 'Entregue o buquê', faca: 'É o pedido de namoro. O Pierre começa a vender quando alguém chega a 8 corações com você.', imagem: '/sprites/itens/bouquet.png', onde: 'Armazém do Pierre, 200 ouros' },
  { coracoes: '8 a 10', nome: 'Chegue a 10 corações', faca: 'Continue com os presentes e as conversas. O evento de 10 corações é o mais importante do namoro.', imagem: '/sprites/itens/chocolate-cake.png', onde: 'Cada coração são 250 pontos' },
  { coracoes: '10', nome: 'Prepare a casa', faca: 'Faça a primeira reforma com a Robin, para ter cama de casal. Conserte também a ponte da praia, com 300 madeiras.', imagem: '/sprites/cena/casa.png', onde: '10.000 ouros e 450 madeiras, 3 dias de obra' },
  { coracoes: '10', nome: 'Compre o pingente', faca: 'Em dia de chuva, o Velho Marinheiro aparece na praia leste, depois da ponte. Entregue o Pingente de Sereia a quem você ama.', imagem: '/sprites/mundo/chuva.png', onde: '5.000 ouros, só com chuva e fora do inverno' },
  { coracoes: 'Fim', nome: 'Case', faca: 'A cerimônia acontece 3 dias depois, de manhã, na praça. Você não precisa fazer mais nada.', imagem: '/sprites/plantacoes/rosa-de-fada.png', onde: 'Se cair em dia de festival, ela é adiada' },
];

/** Como cada evento começa. O que acontece neles está em `gente.json`. */
export const COMO_COMECA: Record<string, [number, string][]> = {
  abigail: [[2, 'Entre no Armazém do Pierre com ela lá dentro. Não vale sábado.'], [4, 'Vá à montanha num dia de chuva, do meio-dia às 19h. Não vale no inverno.'], [6, 'Entre na vila sem chuva, das 21h à meia-noite.'], [8, 'Ela manda uma carta. Depois, entre no Armazém das 20h às 22h.'], [10, 'Entre nas Minas das 17h à meia-noite.'], [14, 'Entre na mata atrás da fazenda, das 6h10 às 17h.']],
  alex: [[2, 'Vá à praia num dia de sol do verão, quando ele estiver lá.'], [4, 'Entre na vila das 9h às 16h.'], [5, 'Entre na casa dele com ele lá.'], [6, 'Entre na casa dele com ele lá.'], [8, 'Vá à praia num dia de sol, quando ele estiver lá.'], [10, 'Ele manda uma carta. Vá ao Saloon à noite.'], [14, 'A partir do ano 2, saia de casa das 6h às 8h20, com 5.000 ouros e fora do domingo. Continua no Saloon, num domingo.']],
  elliott: [[2, 'Entre na cabana dele com ele lá.'], [4, 'Entre no Saloon das 15h às 22h.'], [6, 'Entre na cabana dele com ele lá.'], [8, 'Ele manda uma carta. Vá à biblioteca das 13h às 19h.'], [10, 'Vá à praia sem chuva, das 7h às 13h.'], [14, 'Saia de casa das 6h às 15h, sem festival nos próximos 8 dias. Continua no oitavo dia da viagem dele.']],
  emily: [[2, 'Entre na casa dela com ela lá.'], [4, 'Entre na vila num dia de sol. Não vale no inverno.'], [6, 'Entre na casa dela com ela lá.'], [8, 'Ela manda um convite. Vá à casa do prefeito.'], [10, 'Ela manda um convite. Vá ao Bosque Secreto depois das 22h. Precisa do machado de aço.'], [14, 'Saia de casa das 6h às 8h20 e ajude com as fibras que ela pedir. Continua 3 dias depois, em casa, das 20h à meia-noite.']],
  haley: [[2, 'Entre na casa dela com ela e a Emily lá.'], [4, 'Entre na casa dela com ela lá.'], [6, 'Vá à praia das 10h às 16h. Não vale no inverno.'], [8, 'Vá à floresta num dia de sol, das 10h às 16h. Não vale no inverno.'], [10, 'Entre na casa dela com ela lá.'], [14, 'Entre na vila sem chuva, das 8h às 15h. Continua em casa e, depois, na praça num dia de sol.']],
  harvey: [[2, 'Entre na casa do George com o George lá.'], [4, 'Entre na clínica com ele lá.'], [6, 'Entre no Armazém das 11h às 15h.'], [8, 'Entre na clínica.'], [10, 'Ele manda uma carta. Vá à ferrovia.'], [14, 'Entre em casa das 20h à meia-noite, com a segunda reforma pronta.']],
  leah: [[2, 'Entre na cabana dela com ela lá.'], [4, 'Entre na cabana dela com ela lá.'], [6, 'Saia de casa sem chuva, das 6h às 11h30.'], [8, 'Se você sugeriu a exposição no evento de 2 corações, ela vem convidar na sua porta.'], [10, 'Vá à floresta num dia de sol, das 11h às 16h. Não vale no inverno.'], [14, 'Saia de casa num dia de sol, das 6h às 8h20. Não vale domingo nem inverno.']],
  maru: [[2, 'Entre na carpintaria com ela lá.'], [4, 'Entre na clínica num dia em que ela trabalha.'], [6, 'Vá à montanha num dia de sol, das 21h às 23h40.'], [8, 'Entre na carpintaria com ela lá.'], [10, 'Entre na carpintaria das 9h às 16h.'], [14, 'Entre em casa das 6h10 às 17h, fora do domingo e do inverno. Continua na montanha, com céu limpo, das 22h à 1h.']],
  penny: [[2, 'Entre na vila num dia de sol, das 9h às 14h.'], [4, 'Entre no trailer com ela lá.'], [6, 'Entre no trailer com ela lá.'], [8, 'Vá à floresta num dia de sol, das 9h às 16h.'], [10, 'Ela manda uma carta. Entre na piscina do spa das 19h à meia-noite.'], [14, 'Entre em casa das 15h às 19h com ela lá. Continua 3 dias depois.']],
  sam: [[2, 'Entre na casa dele com ele lá.'], [3, 'Vá à praia num dia de sol, das 7h às 15h. Só no ano 1 e fora do inverno.'], [4, 'Entre na casa dele com ele lá.'], [6, 'Entre na vila sem chuva, do meio-dia às 16h.'], [8, 'Se você já viu o evento de 2 corações, ele bate na sua porta das 6h às 8h.'], [10, 'Ele manda uma carta. Entre na vila com céu limpo, das 20h à meia-noite.'], [14, 'Entre em casa das 6h10 às 17h com ele lá e a segunda reforma pronta. Continua nos dias seguintes, em casa.']],
  sebastian: [[2, 'Entre no quarto dele com ele lá.'], [4, 'Vá à montanha das 11h às 17h.'], [6, 'Entre no quarto dele com ele lá.'], [8, 'Vá à praia num dia de chuva, do meio-dia às 23h.'], [10, 'Vá à montanha das 20h à meia-noite.'], [14, 'Vá à montanha num dia de chuva, das 6h às 19h. Continua no dia seguinte.']],
  shane: [[2, 'Vá à floresta das 20h à meia-noite.'], [4, 'Entre no Rancho da Marnie.'], [6, 'Vá à floresta com chuva ou tempestade, das 9h às 20h. Depois, visite ele no rancho.'], [7, 'Entre na vila num dia de sol, das 10h às 16h. Precisa de 2 corações com a Emily e com o Clint.'], [8, 'Entre no Rancho da Marnie com ele lá.'], [10, 'Saia de casa antes das 6h30. Depois, vá ao ponto de ônibus das 16h às 18h.'], [14, 'Entre na vila das 8h às 17h, fora da sexta. Continua nos dois dias seguintes.']],
  krobus: [[14, 'Vá à praia sem chuva, das 20h à 1h, com ele morando com você.']],
};

/** Idade em dias em que cada fase começa. */
export const FASES_FILHO: { dia: number; nome: string; texto: string }[] = [
  { dia: 0, nome: 'Recém-nascido', texto: 'Dorme no berço o dia todo.' }, { dia: 13, nome: 'Bebê', texto: 'Fica acordado no berço. Dá para brincar.' },
  { dia: 27, nome: 'Engatinhando', texto: 'Sai do berço e anda pela casa durante o dia.' }, { dia: 55, nome: 'Criança', texto: 'Corre pela casa. É a última fase: eles não crescem mais.' },
];
