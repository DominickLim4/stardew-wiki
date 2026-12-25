// Textos em português escritos para o site, por id do pacote. {Nome} vira o nome oficial do item e entra na lista de itens citados.
const linhas = (texto) => texto.trim().split('\n').map((l) => l.split('|').map((c) => c.trim()));
const tabela = (texto, ...campos) => Object.fromEntries(linhas(texto).map(([k, ...v]) => { if (v.length !== campos.length) throw new Error(`campos demais ou de menos em ${k}: ${v.length}`); return [k, Object.fromEntries(campos.map((c, i) => [c, v[i]]))]; }));

/** Missões, na ordem em que costumam aparecer. A chave é o id do jogo; "a" depois do número é a versão da fazenda de animais. */
export const missoes = tabela(`
9|comeco|Já começa com você|Cumprimente 28 pessoas. O Saloon na sexta à noite adianta boa parte|Um pouco de amizade com todo mundo que você conhece
25|comeco|Depois de "Apresentações"|Dê um presente a qualquer pessoa|100 ouros
132|comeco|Pacote ao lado da cama, no primeiro dia|Plante e colha uma {Parsnip}: leva 4 dias|100 ouros
132a|comeco|Só na Fazenda das Campinas|Pegue um {Egg} das galinhas que já vêm com a fazenda|Segue para "Alimentando os Animais"
13|comeco|Carta do Willy, dia 2 da primavera|Vá à praia antes das 17h e fale com o Willy|{Bamboo Pole}
7|comeco|Depois de "Começando"|Construa um galinheiro com a Robin|100 ouros
133|comeco|Depois de "Começando", na Fazenda das Campinas|Construa um silo com a Robin|100 ouros
8|comeco|Depois de "Começando"|Chegue ao nível 1 de Cultivo e faça um {Scarecrow}|100 ouros
14|comeco|Ao entrar nas minas, a partir do dia 5 da primavera|Chegue ao nível 5 das minas|Abre "Mais fundo na mina"
17|comeco|Depois de "Explorar a mina"|Chegue ao nível 40 das minas|Abre "Até o fundo?"
18|comeco|Depois de "Mais fundo na mina"|Chegue ao nível 120, o fundo das minas|{Skull Key}
19|comeco|Ao pegar a chave no fundo das minas|Use a chave na porta da caverna do deserto|Entrada na Caverna da Caveira
16|comeco|Carta do Marlon, depois do nível 5 das minas|Derrote 10 gosmas|Entrada na Guilda dos Aventureiros
11|comeco|Clint aparece na manhã seguinte ao seu primeiro {Copper Ore}|Faça uma {Furnace} com 20 minérios de cobre e 25 pedras|Abre "Fusão"
12|comeco|Depois de "Forja antecipada"|Faça uma {Copper Bar} na fornalha|Só a satisfação
24|comeco|Ao entrar no museu com um artefato ou mineral|Doe o primeiro item ao Gunther|250 ouros
26|comeco|Na vila, num dia sem chuva a partir do dia 5 da primavera, entre 8h e 13h|Entre no Centro Comunitário e leia a placa dourada|Carta do Feiticeiro
1|comeco|Carta que chega na manhã seguinte à placa|Entre na torre do Feiticeiro, a oeste da floresta|{Forest Magic}: você passa a ler os conjuntos
100|carta1|Carta, dia 11 da primavera|Ache o machado da Robin no sul da floresta, perto do cano de esgoto, e devolva|250 ouros e 1 coração
101|carta1|Carta, dia 19 da primavera|Leve uma {Cauliflower} para a Jodi. Plante até o dia 7 para dar tempo|350 ouros e 1 coração
102|carta1|Carta, dia 3 do verão|O short roxo do Lewis está no quarto da Marnie: você precisa de 2 corações com ela para entrar|750 ouros e 1 coração
103|carta1|Carta, dia 14 do verão|Leve uma {Pale Ale} para a Pam|350 ouros e 1 coração
104|carta1|Carta, dia 20 do verão|Leve um {Melon} para o Demetrius|550 ouros e 1 coração
105|carta1|Carta, dia 25 do verão|Leve uma {Hot Pepper} para o George|200 ouros e 1 coração
106|carta1|Carta, dia 3 do outono|Leve um {Amaranth} para a Marnie|500 ouros e 1 coração
107|carta1|Carta, dia 8 do outono|O cesto do Linus está ao norte do ponto de ônibus, perto da entrada do túnel|1 coração com Linus
108|carta1|Carta, dia 19 do outono|Leve uma {Pumpkin} para a Caroline. Plante até o dia 6|500 ouros e 1 coração
109|carta1|Carta, dia 2 do inverno|Leve uma {Squid} para o Willy: pesque no mar, das 18h às 2h|800 ouros e 1 coração
110|carta1|Carta, dia 6 do inverno|Leve uma {Amethyst} para a Emily, em nome do Clint|1 coração com Emily
111|carta1|Carta, dia 12 do inverno|Leve uma {Void Essence} para o Feiticeiro|1.000 ouros e 1 coração
112|carta1|Carta, dia 17 do inverno|Leve uma {Iron Bar} para o Clint|500 ouros e 1 coração
113|carta1|Carta, dia 21 do inverno|Leve 10 {Hardwood} para a Robin|500 ouros e 1 coração
114|carta1|Carta, dia 26 do inverno|Leve uma {Albacore} para o Gus: pesque no mar, das 6h às 11h ou das 18h às 2h|400 ouros e 1 coração
115|carta2|Carta, dia 6 da primavera do ano 2|Leve um {Apricot} para a Emily|600 ouros e 1 coração
116|carta2|Carta, dia 15 da primavera do ano 2|Leve um {Leek} para a Evelyn|500 ouros e 1 coração
117|carta2|Carta, dia 21 da primavera do ano 2|Leve um {Sashimi} para o Pierre|1.000 ouros e 1 coração
118|carta2|Carta, dia 6 do verão do ano 2|Leve um {Pufferfish} para o Demetrius: morde no mar, do meio-dia às 16h, com sol|1.000 ouros e 1 coração
119|carta2|Carta, dia 15 do verão do ano 2|Leve uma {Starfruit} para o Kent. A semente vem do Oásis, no deserto|500 ouros e 1 coração
120|carta2|Carta, dia 21 do verão do ano 2|Leve um {Truffle Oil} para o Lewis|750 ouros e 1 coração
121|carta2|Carta, dia 6 do outono do ano 2|Leve uma {Lobster} para o Gus: cai no covo, no mar|500 ouros e 1 coração
122|carta2|Carta, dia 19 do outono do ano 2|Leve um {Battery Pack} para a Pam: sai do para-raios depois de uma tempestade|400 ouros e 1 coração
123|carta2|Carta, dia 5 do inverno do ano 2|Leve uma {Iridium Bar} para o Feiticeiro|5.000 ouros e 1 coração
124|carta2|Carta, dia 13 do inverno do ano 2|Leve um {Lingcod} para o Willy: morde no rio e no lago, no inverno|550 ouros e 1 coração
125|carta2|Carta, dia 19 do inverno do ano 2|Leve um {Coconut} para o Gus|600 ouros e 1 coração
21|amizade|Marnie passa na fazenda quando vocês têm 3 corações|Leve uma {Cave Carrot} até a loja dela|Um pouco de amizade com Marnie
22|amizade|Jodi passa na fazenda numa segunda, com 4 corações|Leve um {Largemouth Bass} à casa dela às 19h|O jantar em família
20|segredo|Carta, no dia seguinte a entrar na Caverna da Caveira|Chegue ao nível 25 da caverna|10.000 ouros
2|segredo|Coloque um {Battery Pack} na caixa do túnel, à esquerda do ponto de ônibus|Deixe uma {Rainbow Shell} na caixa da estação de trem|Segue para a parte 2
3|segredo|Depois da parte 1|Coloque 10 {Beet} na geladeira da casa do Lewis|Segue para a parte 3
4|segredo|Depois da parte 2|Dê uma {Solar Essence} ao esqueleto de dragão do deserto|Segue para a parte 4
5|segredo|Depois da parte 3|Procure na pilha de lenha ao lado da sua casa|{Club Card}, que abre o cassino
31|segredo|No inverno, entre no ponto de ônibus vindo da fazenda, entre 6h e 16h|Procure no arbusto à direita do parquinho, na vila|{Magnifying Glass}, que revela notas secretas
29|segredo|Depois de ler a nota secreta 23|Entre no Bosque Secreto com um {Maple Syrup}, entre 6h e 19h|{Bear's Knowledge}: amoras e amoras-salmão valem 3 vezes mais
30|segredo|Depois de ler a nota secreta 10|Chegue ao nível 100 da Caverna da Caveira|Leite que aumenta sua vida máxima em 25
28|segredo|Cena na ferrovia, com o Centro Comunitário ou o caminho do Joja pronto|Fale com o Krobus nos esgotos e pegue o talismã no covil dos insetos|{Dark Talisman}, que abre o Pântano da Bruxa
27|segredo|Ao entrar no Pântano da Bruxa|Dê uma {Void Mayonnaise} ao capanga e pegue a tinta na cabana|{Magic Ink}: o Feiticeiro passa a vender construções mágicas
134|segredo|Depois da tempestade que derruba uma árvore na floresta|Leve 100 {Hardwood} ao toco gigante|Os guaxinins se mudam e começam a fazer pedidos
130|segredo|Fale com a Passarinha, na praia oeste da ilha|Leve 7 lembranças de um morador a outro, até voltar a ela|Receita de {Fairy Dust} e 5 nozes douradas
`, 'grupo', 'comeca', 'faca', 'premio');
export const gruposMissoes = [
  { id: 'comeco', nome: 'Começo do jogo', resumo: 'Ensinam o básico e abrem lugares novos. Não têm prazo.' },
  { id: 'carta1', nome: 'Cartas do primeiro ano', resumo: 'Chegam pelo correio, sempre no mesmo dia. Também não têm prazo.' },
  { id: 'carta2', nome: 'Cartas do segundo ano', resumo: 'Mais difíceis: vale separar os itens com antecedência.' },
  { id: 'amizade', nome: 'De quem gosta de você', resumo: 'Aparecem quando a amizade cresce.' },
  { id: 'segredo', nome: 'Mistérios', resumo: 'As cadeias que abrem o cassino, o pântano, o urso e a ilha. Contêm revelações.' },
];

/** Pedidos do quadro ao lado da casa do prefeito (vila) e da Sala de Nozes de Qi. Os nomes do Qi seguem o jogo: o pacote troca alguns. */
export const pedidos = tabela(`
Robin|Junte 80 {Hardwood}|2.000 ouros e uma cama nova na loja da Robin|Não
Robin2|Junte 1.000 de {Wood} ou de {Stone}|2.500 ouros e a receita do {Stone Chest}|Sim
Demetrius|Pesque 10 do peixe da estação que ele pedir|O valor dos peixes e a receita do {Farm Computer}|Sim
Demetrius2|Pesque 20 peixes de rio, de mar ou de lago|1.500 ouros e a receita do {Farm Computer}|Sim
Linus|Junte 20 lixos e jogue na caixa da estação de trem|500 ouros e a receita das {Fiber Seeds}|Não
Emily|Leve {Ruby}, {Topaz}, {Emerald}, {Jade} e {Amethyst}|1.000 ouros e uma máquina de costura|Não
Gunther|Junte 100 {Bone Fragment} e deixe na caixa do museu|3.500 ouros e a receita do {Bone Mill}|Não
Pam|Na primavera, deixe 12 sucos de {Potato} na cozinha da Pam|3.000 ouros e um canal de pesca na TV|Não
Gus|Coloque 24 ovos na geladeira do Saloon|3.000 ouros e, na primeira vez, uma minigeladeira|Sim
Pierre|Entregue 25 vegetais de qualidade ouro no armazém|2.500 ouros e uma {Mini-Shipping Bin}|Não
Lewis|Fora do inverno, venda 100 da planta que ele pedir|Metade do valor da colheita e, na primeira vez, uma {Mini-Shipping Bin}|Sim
Willy|Junte 100 {Bug Meat} e deixe ao lado da peixaria|3.000 ouros e a receita do {Quality Bobber}|Não
Willy2|Com o resort da ilha pronto, pesque 5 {Stingray}, 5 {Blue Discus} e 5 {Lionfish}|2.500 ouros e um aquário de luxo|Não
Wizard|Consiga 1 Ectoplasma, que cai de fantasmas durante o pedido|2.500 ouros e a receita do {Mini-Obelisk}|Não
Wizard2|Consiga a Gosma Prismática: ela cai da gosma colorida que aparece nas minas durante o pedido|5.000 ouros e a receita do {Monster Musk}|Não
Caroline|Com a ilha aberta, venda 100 {Taro Root}, {Ginger} ou {Pineapple}|Metade do valor e a receita do {Solar Panel}|Sim
Clint|Derrote 50 morcegos, espíritos da poeira, esqueletos ou larvas|6.000 ouros e a receita do {Geode Crusher}|Sim
Evelyn|Na primavera, deixe 12 {Leek} no fogão da Evelyn|2.000 ouros e uma cafeteira|Não
QiChallenge2|Plante feijões Qi e venda 500 {Qi Fruit} em 28 dias|100 {Qi Gem}|Sim
QiChallenge3|Faça 50.000 pontos no modo infinito do Junimo Kart, no Saloon|20 {Qi Gem}|Sim
QiChallenge4|Consiga 4 {Prismatic Shard} enquanto o pedido vale|40 {Qi Gem}|Sim
QiChallenge5|Chegue ao nível 100 da Caverna da Caveira sem comer nem beber. Escada vale|25 {Qi Gem}|Sim
QiChallenge6|Venda pratos recém-cozinhados que somem 100.000 ouros|25 {Qi Gem}|Sim
QiChallenge7|Dê 50 presentes amados em 7 dias|40 {Qi Gem}|Sim
QiChallenge8|Pesque os cinco descendentes dos peixes lendários em 3 dias|20 {Qi Gem}|Sim
QiChallenge9|Chegue ao fundo das minas, com monstros mais fortes. Escada vale|50 {Qi Gem}|Sim
QiChallenge10|Chegue ao nível 100 da Caverna da Caveira perigosa. Escada vale|40 {Qi Gem}|Sim
QiChallenge12|Entregue 100 itens de cada cor: vermelho, laranja, amarelo, verde, azul e roxo|35 {Qi Gem}|Sim
`, 'faca', 'premio', 'repete');

/** Notas secretas e fragmentos de diário: o que o papel mostra e o que fazer com ele. */
export const notas = tabela(`
1|presente|Uma página do diário da Abigail com as coisas que ela ama.|Leve {Pumpkin}, {Amethyst}, {Chocolate Cake}, {Spicy Eel} ou {Blackberry Cobbler} para a Abigail.
2|presente|A lista de compras de fim de ano do Sam.|Sebastian ama {Frozen Tear} e {Sashimi}; Penny, {Emerald} e {Poppy}; Vincent, {Grape} e {Cranberry Candy}; Jodi, {Crispy Bass} e {Pancakes}; Kent, {Fiddlehead Risotto} e {Roasted Hazelnuts}; Sam, {Cactus Fruit}, {Maple Bar} e {Pizza}.
3|presente|O jantar perfeito, na letra da Leah.|Leve {Salad}, {Goat Cheese}, {Truffle}, {Wine} ou {Poppyseed Muffin} para a Leah.
4|presente|As peças que faltam para a grande invenção da Maru.|Leve {Gold Bar}, {Iridium Bar}, {Battery Pack}, {Diamond} ou {Strawberry} para a Maru.
5|presente|A lista de presentes da Penny.|Pam ama {Parsnip} e {Glazed Yams}; Jas, {Fairy Rose} e {Plum Pudding}; Vincent, {Pink Cake} e {Grape}; George, {Leek} e {Fried Mushroom}; Evelyn, {Beet} e {Tulip}.
6|presente|Os pedidos especiais do Saloon.|Lewis ama {Autumn's Bounty}; Marnie, {Pumpkin Pie}; Demetrius, {Bean Hotpot}; Caroline, {Fish Taco}.
7|presente|Alguém comenta os solteiros mais velhos da vila.|Harvey ama {Coffee} e {Pickles}; Elliott, {Crab Cakes} e {Pomegranate}; Shane, {Beer}, {Pizza} e {Pepper Poppers}.
8|presente|Os pais da Haley e da Emily mandam lembranças.|Haley ama {Pink Cake} e {Sunflower}; Emily, {Cloth}, lã e pedras preciosas.
9|presente|A dieta de treino do Alex.|Leve {Complete Breakfast} ou {Salmon Dinner} para o Alex.
10|busca|Alguém espera por você no nível 100 da Caverna da Caveira.|Chegue lá. O Sr. Qi te dá um leite que aumenta sua vida máxima em 25.
11|historia|Um desenho, sem nenhuma palavra.|Não leva a nenhum item: é só um pedaço da história da vila.
12|dica|Alguém achou coisas boas no lixo.|Em dias de sorte, olhe as lixeiras do Saloon (prato do dia), dos Mullner (biscoitos), da ferraria e do museu. Se alguém vir, perde amizade; o Linus não liga.
13|busca|Meio-dia em ponto, último dia da estação, no arbusto acima do parquinho.|No dia 28, ao meio-dia, mexa no arbusto e ganhe um Júnimo de pelúcia.
14|busca|Algo escondido atrás do Centro Comunitário.|Passe por trás do prédio e pegue a estátua de Júnimo de pedra.
15|busca|O show da sereia: 1-5-4-2-3.|No Mercado Noturno (15 a 17 do inverno), entre no barco da sereia e toque nas conchas nessa ordem. O prêmio é uma {Pearl}.
16|busca|Um desenho da ferrovia com um X.|Cave o ponto marcado na ferrovia, ao norte da montanha, e ache um baú de tesouro.
17|busca|Um desenho da margem do rio, com um X.|Cave o ponto marcado junto ao rio da vila e ache o {Strange Doll (green)}.
18|busca|Um desenho do deserto, com um X.|Cave o ponto marcado no Deserto de Calico e ache o {Strange Doll (yellow)}.
19|busca|Uma sequência de setas que começa numa casa.|Siga as setas pela vila, contando cada trecho até bater em algo. No fim há uma estátua de ouro do prefeito.
20|busca|Um caminhão, um pé de coelho e uma seta.|Leve um {Rabbit's Foot} ao motorista ao lado do JojaMart. Ele te dá o {Special Charm}, que aumenta sua sorte para sempre.
21|busca|Um relógio e um arbusto perto da ponte da praia.|Mexa no arbusto ao lado da ponte às 0h40. Lewis e Marnie têm o que explicar.
22|busca|O Sr. Qi pergunta do segredo no túnel escuro.|Coloque um {Battery Pack} na caixa do túnel, à esquerda do ponto de ônibus. Começa "O Misterioso Qi".
23|busca|Um convite cheio de erros para ir ao Bosque Secreto com xarope.|Vá ao bosque entre 6h e 19h com um {Maple Syrup}. Um urso te ensina a vender amoras por 3 vezes mais.
24|dica|Uma página sobre espíritos da floresta, pedras preciosas e passas.|Coloque uma pedra preciosa na cabana dos Júnimos para mudar a cor deles. Com {Raisins}, às vezes eles colhem o dobro.
25|busca|Alguém perdeu o colar da mãe perto da casa de banho.|Pesque no lago ao lado da casa de banho até vir o colar. Devolva para a Abigail ou para a Caroline.
26|dica|Um segredo antigo: não há ajudante melhor que um Júnimo bem alimentado.|Coloque {Raisins} na cabana dos Júnimos.
27|historia|Um recado do seu avô sobre um segredo escondido no vale.|É a Caverna da Maestria, na floresta: a porta abre quando as cinco habilidades chegam ao nível 10.
1001|historia|O primeiro dia de um náufrago na ilha.|Só história, por enquanto.
1002|dica|O náufrago pescou nozes douradas.|Pesque em qualquer água da ilha: rende até 5 nozes.
1003|dica|Pistas na areia, nas folhas e no alto de uma árvore.|Cave círculos de pedrinhas e trechos estranhos de areia, procure arbustos escondidos e use o {Slingshot} na noz presa na árvore perto do vulcão.
1004|busca|Um mapa da parte norte da ilha, com um X.|Cave perto da árvore curva, a sudoeste da entrada do vulcão. É uma noz.
1005|dica|Os segredos do vulcão e uma forja na caldeira.|Suba os 10 andares do vulcão: no topo fica a forja, que combina anéis e melhora armas.
1006|busca|Um mapa da parte oeste da ilha, com um X.|Cave na praia, ao norte da cabana da Passarinha, entre os arbustos. É uma noz.
1007|dica|A tabela da forja.|Topázio dá defesa; esmeralda, velocidade; jade, força do crítico; água-marinha, chance de crítico; ametista, empurrão; rubi, dano. O {Prismatic Shard} encanta a arma.
1008|dica|A lista de encantamentos.|Com um {Prismatic Shard} e {Cinder Shard} na forja, armas e ferramentas ganham um encantamento sorteado. Dá para repetir até sair o que você quer.
1009|busca|Uma donzela do mar que não consegue cantar.|Num dia de chuva, na praia sudeste, toque a música da sereia com {Flute Block}. São 5 nozes.
1010|busca|Outro mapa da parte oeste, com um X.|Cave na areia encostada na parede, no canto sudeste da fazenda da ilha. É uma noz.
1011|dica|O náufrago juntou dois anéis na forja.|Leve dois anéis diferentes e 20 {Cinder Shard} à forja: eles viram um só.
`, 'tipo', 'mostra', 'resolve');
export const tiposNotas = { presente: 'Presentes que alguém ama', busca: 'Leva a um segredo', dica: 'Dica', historia: 'História' };

/** Livros que dão poder, livros de experiência e itens especiais. */
export const poderes = tabela(`
PriceCatalogue|Mostra o preço de venda dos seus itens|Livreiro, 3.000 ouros
Marlon|Recuperar itens perdidos com o Marlon custa metade|Guilda dos Aventureiros, depois de 1.000 monstros, ou livreiro
Speed|Você corre um pouco mais rápido|Livreiro, 15.000 ouros
Speed2|Você corre ainda mais rápido|Livreiro, 35.000 ouros, depois da parte 1
Void|Monstros às vezes largam o dobro de itens|Cai de monstros ou vem do livreiro
Friendship|A amizade cresce um pouco mais rápido|Máquina de prêmios na casa do prefeito ou livreiro
Defense|Mais 1 de defesa|Pontos de artefato ou livreiro
Woodcutting|Árvores têm 5% de chance de dar o dobro de madeira|Cortando árvores ou livreiro
WildSeeds|Mato solta mais sementes mistas|Segundo pedido dos guaxinins ou livreiro
Roe|Baús de pesca podem trazer ovas|Baús de pesca ou livreiro
Bombs|Bombas te machucam 25% menos|Loja do Anão, 4.000 ouros, ou livreiro
Crabbing|Covos têm 25% de chance de pegar o dobro|Prêmio máximo do Festival da Lula ou livreiro
Trash|Mais chance de achar coisas nas lixeiras|Lixeiras douradas ou livreiro
Diamonds|Qualquer pedra pode soltar um diamante|Anão do vulcão, por 10 diamantes
Mystery|Um pouco mais de chance de achar caixas misteriosas|Dentro de caixas misteriosas
Horse|Seu cavalo corre mais|Livreiro, 25.000 ouros
Artifact|Artefatos vendem por 3 vezes mais|Baús de artefatos ou livreiro
Grass|Você corre mais rápido no mato e entre plantas|Livreiro, 25.000 ouros
AnimalCatalogue|A loja da Marnie atende mesmo sem ela|Loja da Marnie, 5.000 ouros, a partir do ano 2
BaitAndBobber|250 pontos de experiência em Pesca|Livreiro, baús de pesca, caixas misteriosas
CombatQuarterly|250 pontos de experiência em Combate|Livreiro, baús de pesca, caixas misteriosas
MiningMonthly|250 pontos de experiência em Mineração|Livreiro, baús de pesca, caixas misteriosas
StardewValleyAlmanac|250 pontos de experiência em Cultivo|Livreiro, baús de pesca, caixas misteriosas
WoodcuttersWeekly|250 pontos de experiência em Coleta|Livreiro, baús de pesca, caixas misteriosas
ForestMagic|Você entende a língua dos Júnimos|Missão "Encontre o feiticeiro"
DwarvishTranslationGuide|Você conversa com o Anão e compra na loja dele|Doando os quatro Pergaminhos dos Anões ao museu
RustyKey|Abre os esgotos, onde mora o Krobus|Gunther entrega depois de 60 doações ao museu
ClubCard|Abre o cassino do deserto|Missão "O Misterioso Qi"
SpecialCharm|Aumenta sua sorte de todos os dias, para sempre|Nota secreta 20
SkullKey|Abre a Caverna da Caveira e o fliperama do Saloon|Baú no nível 120 das minas
MagnifyingGlass|Você passa a achar notas secretas|Missão "Um Mistério do Inverno"
DarkTalisman|Abre a passagem para o Pântano da Bruxa|Missão "Talismã das trevas"
MagicInk|O Feiticeiro passa a vender construções mágicas|Cabana da Bruxa
BearPaw|Amoras e amoras-salmão valem 3 vezes mais|Nota secreta 23
SpringOnionMastery|Cebolinhas valem 5 vezes mais|Evento de 8 corações com Jas e Vincent
KeyToTheTown|Você entra em qualquer prédio da vila, a qualquer hora|Sala de Nozes de Qi, 20 gemas
`, 'faz', 'onde');
/** Livros perdidos: aparecem na biblioteca do museu, sempre nesta ordem. */
export const livrosPerdidos = linhas(`
Dicas de cultivo|Adubo melhora a qualidade ou apressa a colheita, e árvore frutífera dá pouco trabalho
Animais|Bicho feliz recebe carinho todo dia e come capim do lado de fora, menos na chuva
Sobre a coleta|Limpar mato, tocos e pedras da floresta abre espaço para nascerem mais coletas
O pescador, ato I|Quem mais pesca, mais rápido sente a fisgada e mais longe lança
Até onde vão as minas?|Ninguém sabe ao certo. Pense nas escadas como atalhos
Diário de um velho fazendeiro|Fazer amizade na vila rende presentes e receitas de família pelo correio
Espantalhos|Cada espantalho protege um círculo em volta dele. Sem nenhum, os corvos vêm
O segredo da fruta-estrela|O gosto é diferente para cada pessoa, e ela aumenta sua energia para sempre
A Jornada do Rei da Pradaria|Propaganda do fliperama do Saloon e do prêmio para quem termina
Estudo sobre diamantes|Quanto mais fundo na mina, mais diamantes
Guia do cervejeiro|O que colocar no barril e quanto tempo cada bebida leva
Mistérios dos anões|O povo que vive embaixo da terra se chama de "povo do céu"
Trechos do livro de Yoba|A história da criação contada no vale
Guia de casamento para fazendeiros|Buquê com 8 corações, pingente de sereia com 10
O pescador, ato II|Os peixes raros têm estação, clima e lugar certos
Relatório de tecnologia|A cristalária copia pedras preciosas sem parar
Segredos dos peixes lendários|Cinco peixes únicos, e a pista de onde cada um vive
Bilhete do túnel, por Gunther|Há uma portinhola escondida no túnel do ponto de ônibus
Bilhete do Gunther|Um agradecimento por reerguer a biblioteca
Goblins|De onde vieram, e do que gostam: maionese nula
O livro secreto|Um texto cifrado na língua dos anões
`).map(([nome, resumo]) => ({ nome, resumo }));

/** Como chegar em cada conquista. Nome e condição oficiais vêm ao lado. */
export const conquistas = tabela(`
0|dinheiro|Dedo verde|Ganhe 15.000 ouros|Conta tudo que você já ganhou, não o que está no bolso.
1|dinheiro|Vaqueiro|Ganhe 50.000 ouros|Vem sozinha no primeiro ano de quase todo mundo.
2|dinheiro|Autossuficiência|Ganhe 250.000 ouros|Barris e potes de conserva adiantam muito.
3|dinheiro|Milionário|Ganhe 1 milhão de ouros|Vinho de carambola ou fruta antiga chega lá rápido.
4|dinheiro|Lenda|Ganhe 10 milhões de ouros|A mais longa de todas. Uma estufa cheia de fruta antiga trabalha por você.
5|museu|Coleção Completa|Complete a coleção do museu|São 95 itens: acompanhe na página do museu.
6|amizade|Um novo amigo|Chegue a 5 corações com alguém|Dois presentes amados por semana bastam.
7|amizade|Melhores amigos|Chegue a 10 corações com alguém|Quem é solteiro para em 8 corações até você dar o buquê.
9|amizade|Amado Fazendeiro|Chegue a 10 corações com 8 pessoas|Aniversário vale oito vezes mais: use o calendário.
11|amizade|Panelinha|Chegue a 5 corações com 4 pessoas|Escolha quem mora perto uma da outra.
12|amizade|Rede de contatos|Chegue a 5 corações com 10 pessoas|Conversar todo dia já soma.
13|amizade|Popular|Chegue a 5 corações com 20 pessoas|No Luau, uma boa sopa aumenta a amizade com a vila inteira.
15|cozinha|Cozinheiro|Cozinhe 10 receitas diferentes|Você precisa da primeira ampliação da casa para ter fogão.
16|cozinha|Vice-chefe|Cozinhe 25 receitas diferentes|A Rainha do Molho ensina uma receita nova todo domingo.
17|cozinha|Chefe gourmet|Cozinhe todas as receitas|Junte as receitas dos moradores, da TV e das lojas.
18|casa|Subindo de vida|Amplie sua casa|A Robin cobra 10.000 ouros e 450 de madeira.
19|casa|Grande vida|Amplie sua casa até o máximo|São três obras até o porão com barricas.
20|artesanato|Faça você mesmo|Fabrique 15 itens diferentes|Vem no primeiro ano sem esforço.
21|artesanato|Artesão|Fabrique 30 itens diferentes|Anote o que já fez: o jogo só conta tipos diferentes.
22|artesanato|Mestre do Artesanato|Fabrique todos os itens|O anel de casamento não conta.
24|pesca|Pescador|Pegue 10 peixes diferentes|Mude de lugar: rio, lago e mar.
25|pesca|Velho marinheiro|Pegue 24 peixes diferentes|Peixes de covo também contam.
26|pesca|Velho pescador|Pegue todos os peixes|Cada estação tem os seus. O prêmio inclui uma fruta-estrela.
27|pesca|Deus pescador|Pegue 100 peixes|Aqui conta a quantidade, não os tipos.
28|museu|Cova do tesouro|Doe 40 itens ao museu|Quebre geodos no Clint: quase todo mineral novo serve.
29|missoes|Autônomo|Complete 10 pedidos do quadro de avisos|Fica ao lado do Armazém do Pierre.
30|missoes|Uma grande ajuda|Complete 40 pedidos do quadro de avisos|O quadro mostra um pedido novo em quase todos os dias.
31|plantar|Policultura|Venda 15 de cada planta|Guarde 15 de cada colheita para a caixa de remessas.
32|plantar|Monocultura|Venda 300 de uma planta só|Mirtilo e oxicoco rendem várias por pé.
34|plantar|Envio completo|Venda um de cada item|A coleção de remessas mostra o que falta.
prairie-king|jogos|Rei da Pradaria|Vença A Jornada do Rei da Pradaria|É o fliperama do Saloon. Dá para salvar entre as fases.
the-bottom|aventura|O Fundo|Chegue ao nível 120 das minas|O elevador salva a cada 5 níveis.
local-legend|vila|Lenda Local|Restaure o Centro Comunitário|Só vale se você não virar membro do Joja.
joja-co-member-of-the-year|vila|Funcionário do Ano da Joja|Compre todos os projetos do Joja|É o caminho oposto ao do Centro Comunitário.
mystery-of-the-stardrops|aventura|Mistério das Frutas-estrela|Encontre todas as frutas-estrela|São 7. A lista está logo abaixo.
full-house|casa|Casa Cheia|Case e tenha dois filhos|O quarto das crianças vem na segunda ampliação da casa.
singular-talent|habilidade|Talento Singular|Chegue ao nível 10 em uma habilidade|Cultivo costuma ser a primeira.
master-of-the-five-ways|habilidade|Mestre dos Cinco Caminhos|Chegue ao nível 10 em todas as habilidades|Abre a Caverna da Maestria.
protector-of-the-valley|aventura|Protetor do Vale|Complete todas as metas da Guilda dos Aventureiros|Os números estão na página dos monstros.
fectors-challenge|jogos|Desafio do Fector|Vença A Jornada do Rei da Pradaria sem morrer|A mais difícil do jogo. Morreu? Recomece da primeira fase.
40|ilha|Uma Praia Distante|Chegue à Ilha Gengibre|Conserte o barco do Willy depois do Centro Comunitário.
35|habilidade|Estudioso|Leia todos os livros|O livreiro visita a vila duas vezes por estação.
36|vila|Dois Joinhas|Assista a um filme|O cinema abre no lugar do JojaMart, depois do Centro pronto.
37|festas|Fita Azul|Ganhe a competição da Feira do Vale do Orvalho|Monte uma banca variada, com itens de qualidade alta.
38|festas|Uma Sopa Inesquecível|Agrade o Governador no Luau|Coloque na sopa algo caro e de qualidade ouro.
39|vila|Boa Vizinhança|Ajude os guaxinins da floresta a aumentar a família|Continue atendendo aos pedidos do toco gigante.
41|aventura|Perigo nas Profundezas|Chegue ao fundo das minas perigosas|Só durante o pedido do Qi ou com o santuário no nível 120.
42|aventura|Poder Infinito|Consiga a arma mais poderosa|Uma arma da galáxia e 3 almas da galáxia, na forja do vulcão.
44|aventura|Perfeição|Chegue ao pico|100% de tudo, no quadro da Sala de Nozes de Qi.
`, 'grupo', 'nome', 'condicao', 'dica');
export const gruposConquistas = { dinheiro: 'Dinheiro', amizade: 'Amizade', plantar: 'Vendas da fazenda', pesca: 'Pesca', cozinha: 'Cozinha', artesanato: 'Artesanato', museu: 'Museu', casa: 'Casa e família', habilidade: 'Habilidades', missoes: 'Ajudando a vila', vila: 'A vila', festas: 'Festivais', ilha: 'Ilha Gengibre', aventura: 'Aventura', jogos: 'Fliperama' };
export const frutasEstrela = tabela(`
CF_Fair|Feira do Vale do Orvalho|Custa 2.000 fichas da feira, no dia 16 do outono.
CF_Mines|Minas, nível 100|No baú do nível 100.
CF_Spouse|Casamento|A pessoa com quem você casou te dá, com 12,5 corações.
CF_Sewer|Krobus|À venda nos esgotos por 20.000 ouros.
CF_Statue|Bosque Secreto|Dê uma {Sweet Gem Berry} à estátua do Velho Mestre Cannoli.
CF_Fish|Willy|Chega pelo correio depois de pescar todos os peixes.
museumComplete|Museu|Complete a coleção de 95 itens.
`, 'nome', 'como');

export const habilidades = {
  farming: { sobe: 'Colher plantas, fazer carinho nos animais e pegar o que eles produzem', nivel: 'A enxada e o regador gastam menos energia' },
  mining: { sobe: 'Quebrar pedras, minérios e nódulos', nivel: 'A picareta gasta menos energia' },
  foraging: { sobe: 'Pegar coletas do chão e derrubar árvores', nivel: 'O machado gasta menos energia' },
  fishing: { sobe: 'Pescar com vara e recolher covos. Peixe difícil e fisgada perfeita rendem mais', nivel: 'A vara gasta menos energia, a barra verde cresce e o peixe morde mais cedo' },
  combat: { sobe: 'Derrotar monstros. Os mais fundos rendem mais', nivel: 'Sua vida máxima aumenta em 5, menos nos níveis 5 e 10' },
};
export const extrasNivel = {
  'Trees sometimes drop seeds.': 'Árvores às vezes soltam sementes', '+1 Wild Berry harvesting': 'Mais 1 amora por arbusto',
  'Casting distance increased by one tile': 'Você lança a linha mais longe', 'Fiberglass Rod & Bait unlocked in Willy\'s Fish Shop': 'Willy passa a vender vara de fibra e isca',
  'Crab Pot unlocked in Willy\'s Fish Shop': 'Willy passa a vender covo', 'Deluxe Bait unlocked in Willy\'s Fish Shop': 'Willy passa a vender isca de luxo',
  'Iridium Rod, Sonar Bobber, Lead Bobber, Spinner, Trap Bobber unlocked in Willy\'s Fish Shop': 'Willy passa a vender vara de irídio e os primeiros acessórios',
  'Cork Bobber & Treasure Hunter unlocked in Willy\'s Fish Shop': 'Willy passa a vender boia de cortiça e caçador de tesouros',
  'Barbed Hook & Dressed Spinner unlocked in Willy\'s Fish Shop': 'Willy passa a vender anzol farpado e girador enfeitado', 'Magnet unlocked in Willy\'s Fish Shop': 'Willy passa a vender ímã',
};
export const profissoes = tabela(`
0|Rancheiro|Produtos animais valem 20% a mais
1|Cultivador|Plantas valem 10% a mais
2|Mestre do Galinheiro|Amizade mais rápida com aves e coelhos, e ovos chocam na metade do tempo
3|Pastor|Amizade mais rápida com animais de celeiro, e ovelhas dão lã mais cedo
4|Artesão|Vinho, queijo, geleia e outros artesanais valem 40% a mais
5|Agricultor|Todas as plantas crescem 10% mais rápido
6|Pescador|Peixes valem 25% a mais
7|Armadilheiro|Covos gastam menos material para fazer
8|Mestre Pescador|Peixes valem 50% a mais
9|Pirata|O dobro de chance de achar baús pescando
10|Marinheiro|Covos nunca mais pegam lixo
11|Mestre da Isca|Covos não precisam de isca
12|Silvicultor|Árvores dão 25% mais madeira
13|Coletor|Chance de pegar coletas em dobro
14|Lenhador|Qualquer árvore pode dar madeira de lei
15|Seringueiro|Xaropes de árvore valem 25% a mais
16|Botanista|Tudo que você coleta vem com qualidade irídio
17|Rastreador|Setas mostram onde há coletas
18|Minerador|Mais 1 minério por veio
19|Geólogo|Pedras preciosas podem sair em pares
20|Ferreiro|Barras de metal valem 50% a mais
21|Prospector|O dobro de chance de achar carvão
22|Escavador|O dobro de chance de achar geodos
23|Gemólogo|Pedras preciosas valem 30% a mais
24|Guerreiro|Ataques causam 10% a mais de dano, e mais 15 de vida
25|Escoteiro|50% a mais de chance de acerto crítico
26|Bárbaro|Causa 15% a mais de dano
27|Defensor|Mais 25 de vida
28|Acrobata|Golpes especiais recarregam na metade do tempo
29|Salteador|Acertos críticos ficam mais fortes
`, 'nome', 'faz');
/** Escolha que costuma valer a pena para a maioria, com o motivo. */
export const conselhoProfissao = {
  farming: { escolha: ['1', '4'], motivo: 'Quase todo o dinheiro do fim do jogo vem de vinho, queijo e conservas, e o Artesão aumenta tudo isso.' },
  mining: { escolha: ['18', '20'], motivo: 'Minério extra vale desde o primeiro dia. Se você vende muitas gemas, Geólogo e Gemólogo também funcionam bem.' },
  foraging: { escolha: ['13', '16'], motivo: 'Coleta sempre em qualidade irídio, incluindo trufas. Quem quer madeira de lei prefere Silvicultor e Lenhador.' },
  fishing: { escolha: ['6', '8'], motivo: 'Peixes valendo 50% a mais ajudam muito no primeiro ano.' },
  combat: { escolha: ['24', '26'], motivo: 'Mais dano e mais vida, sempre. Escoteiro só compensa com armas de crítico.' },
};
export const maestrias = {
  farming: ['Foice de Irídio, que colhe qualquer planta', 'Receita da Estátua das Bênçãos, com um bônus por dia', 'Biscoitos Dourados: dobram a produção de um animal'],
  mining: ['Receita da Estátua do Rei Anão', 'Receita da Fornalha Pesada', 'Pedras com gemas dão o dobro'],
  foraging: ['Receita da Semente de Árvore Mística', 'Receita do Totem do Tesouro', 'Caixas misteriosas douradas'],
  fishing: ['Vara de Irídio Avançada, com dois acessórios', 'Receita da Isca de Desafio', 'Baús de pesca dourados'],
  combat: ['Receita da Bigorna', 'Receita da Miniforja', 'Um espaço para amuletos com poderes'],
};

/** Como enfrentar cada monstro. */
export const dicasMonstros = tabela(`
Green Slime|Recuam ao apanhar. Espere o pulo e bata de volta.
Frost Jelly|Deixa você lento ao encostar. Mantenha distância e acerte quando ela pular.
Big Slime|Ao morrer, solta gosmas menores. Limpe um canto antes.
Tiger Slime|Só na ilha. Pode soltar noz dourada e coco.
Bat|Voa em ziguezague. Pare, espere chegar perto e bata.
Frost Bat|Como o morcego comum, com mais vida.
Lava Bat|Como o morcego comum, mais forte e mais resistente.
Iridium Bat|Rápido e forte. Aparece fundo na caverna e rende {Iridium Ore}.
Bug|Anda em linha reta. Bata de lado.
Grub|Fuja para longe e ela vira mosca, que dá mais experiência.
Cave Fly|Recua e volta. Bata no momento em que chega.
Dust Sprite|Morre fácil e solta {Coal}. O melhor lugar para juntar carvão.
Ghost|Atravessa paredes, mas é lento. Espere vir até você.
Carbon Ghost|Aparece nos andares de múmias. Bata e recue.
Putrid Ghost|Solta uma névoa que te deixa enjoado: sem comer por um tempo.
Haunted Skull|Muito rápida. Costas na parede e golpe especial da espada.
Shadow Brute|Bate forte de perto. Ataque e saia.
Shadow Shaman|Baixa sua defesa e cura os outros monstros. Derrote primeiro.
Shadow Sniper|Atira de longe. Chegue perto por trás de pedras.
Skeleton|Joga ossos de longe e corre para cima de você.
Skeleton Mage|Lança feitiços de longe. Chegue perto por trás de pedras.
Mummy|Cai, mas levanta. Exploda com uma bomba enquanto está no chão.
Stone Golem|Parece uma pedra até você chegar perto.
Wilderness Golem|Só na Fazenda Selvagem, à noite. Fica mais forte com o seu nível de Combate.
Iridium Golem|Raro, na Fazenda Selvagem. Solta {Iridium Ore}.
Duggy|Sai da terra que dá para arar. Fique de fora e bata quando subir.
Magma Duggy|Como o cavador comum, com muito mais vida.
Rock Crab|Parece pedra. Bata com a picareta até o casco quebrar.
Lava Crab|O mesmo truque: quebre o casco com a picareta.
Iridium Crab|Casco duro de irídio. Bomba resolve.
Truffle Crab|Disfarçado de trufa na fazenda. Rende uma trufa.
Squid Kid|Atira bolas de fogo, mas morre com um golpe.
Blue Squid|Versão mais resistente, das minas perigosas.
Metal Head|Lento, com casca dura. Só golpes fortes passam da defesa.
Serpent|Voa e atravessa tudo. Fique parado e acerte quando ela chegar.
Royal Serpent|Longa e cheia de segmentos. Não deixe ela te cercar.
Spider|Pula em cima. Recue e bata no pouso.
Pepper Rex|Cospe fogo em linha reta. Ataque de lado ou por trás.
Stick Bug|Parece um galho até você chegar perto.
Lava Lurk|Fica dentro da lava e cospe fogo. Use o {Slingshot} ou espere perto da borda.
Hot Head|Explode pouco depois de morrer. Bata e corra.
Magma Sprite|Pequeno e rápido. Deixe vir e bata.
Magma Sparker|Versão mais forte e mais resistente do espírito de magma.
False Magma Cap|Um cogumelo que não é cogumelo. Bata antes de tentar colher.
Dwarvish Sentry|Flutua e dá choque. Um golpe forte o empurra para longe.
Prismatic Slime|Só aparece durante o pedido "Gosma Prismática" do Feiticeiro.
`, 'dica');

/** Árvores: o que fazer com cada uma. */
export const dicasArvores = tabela(`
Apricot Tree|A Emily pede um damasco na primavera do ano 2.
Cherry Tree|Custa pouco e dá fruta na primavera, que quase não tem outras.
Orange Tree|Boa para geleia e vinho no verão.
Peach Tree|A mais cara do verão. O pêssego e a romã são as frutas mais valiosas das mudas do Pierre.
Banana Tree|Só na ilha: a muda sai por 5 {Dragon Tooth}. Na ilha, dá fruta o ano todo.
Mango Tree|Só na ilha: a muda sai por 75 {Mussel}. Na ilha, dá fruta o ano todo.
Apple Tree|Entra no Conjunto do Mural e em várias receitas.
Pomegranate Tree|O Elliott ama. Entra em conjuntos do Centro Comunitário.
Oak Tree|A resina faz barris: tenha várias com extrator.
Maple Tree|O xarope faz colmeias e agrada o urso do Bosque Secreto.
Pine Tree|O alcatrão faz teares e totens da chuva.
Mahogany Tree|Dá madeira de lei de verdade: cada árvore rende cerca de 10.
Mushroom Tree|Dá cogumelos no extrator, menos no inverno.
Mystic Tree|A semente vem da Maestria de Coleta. O xarope é o mais caro de todos.
Fiddlehead Stalk|Nasce da {Mossy Seed}, que aparece depois da chuva verde do verão.
Palm Tree|No deserto e na ilha. Não dá para plantar, mas solta coco.
`, 'dica');

/** Nozes douradas. x e y são ladrilhos do jogo; "~" marca posição aproximada, dita por referência e não por coordenada. */
export const nozes = tabela(`
Bush_IslandEast_17_37|leste|17,37|Arbusto no centro|No meio da área aberta da selva leste, há um arbusto com noz.
Bush_IslandShrine_23_34|santuario|23,34|Arbusto na borda sul|Na parte de baixo da clareira do santuário.
Bush_IslandSouth_31_5|sul|31,5|Arbusto no alto da praia|Entre por um caminho escondido que desce da parte norte, a leste da escada.
Bush_IslandNorth_9_84|norte|9,84|Clareira a oeste da escada|Atravesse as árvores à esquerda da escada que vem do cais.
Bush_IslandNorth_20_26|norte|20,26|Clareira do lado oeste do vulcão|Escondida nas árvores, na frente do vulcão.
Bush_IslandNorth_56_27|norte|56,27|Atrás do coqueiro|Do lado leste, na frente do vulcão.
Bush_IslandNorth_4_42|norte|4,42|Grama acima da escavação|Suba pela ponte do Local de Escavação.
Bush_IslandNorth_45_38|norte|45,38|Acima do Escritório Local|Na grama alta. Há outro arbusto logo ao lado.
Bush_IslandNorth_47_40|norte|47,40|Acima do Escritório Local, o segundo|Dois ladrilhos à direita do primeiro.
Bush_IslandNorth_13_33|norte|13,33|Beira do rio, leste|Saia pela passagem secreta à esquerda, na entrada do vulcão.
Bush_IslandNorth_5_30|norte|5,30|Beira do rio, oeste|Pela mesma passagem secreta, siga o rio.
Bush_Caldera_28_36|caldeira|28,36|Borda sul da caldeira, direita|No topo do vulcão, perto da forja.
Bush_Caldera_9_34|caldeira|9,34|Borda sul da caldeira, esquerda|No topo do vulcão, do outro lado.
Bush_CaptainRoom_2_4|oeste|~62,85|Dentro do navio naufragado|Entre pelo lado esquerdo do navio, na praia ao sul da fazenda.
TreeNut|leste|~22,9|Árvore dentro da cabana do Leo|Bata na árvore com o machado.
Buried_IslandNorth_19_39|norte|19,39|Topo da escada da escavação|Cave no círculo de pedrinhas.
Buried_IslandNorth_19_13|norte|19,13|Beira do penhasco, a oeste do vulcão|Cave no círculo de pedrinhas.
Buried_IslandNorth_57_79|norte|57,79|Areia no meio da grama, sudeste|Cave no círculo de pedrinhas.
Buried_IslandNorth_54_21|norte|54,21|Borda leste do vulcão|Cave entre as pedras e as plantas.
Buried_IslandNorth_42_77|norte|42,77|Grama escura perto da escada do cais|Cave entre dois tufos de capim alto.
Buried_IslandNorth_62_54|norte|62,54|Curva do caminho para o Escritório Local|Cave onde a areia está um pouco mais alta.
Buried_IslandNorth_26_81|norte|26,81|Embaixo da árvore curva|A oeste da escada do cais, no círculo de pedrinhas.
IslandLeftPlantRestored|norte|~45,45|Pesquisa das flores roxas|No Escritório Local, responda 22 à pergunta do Professor Caracol.
IslandRightPlantRestored|norte|~45,45|Pesquisa das estrelas-do-mar|No Escritório Local, responda 18.
IslandBatRestored|norte|~45,45|Morcego mumificado|Quebre pedras comuns no vulcão e entregue no Escritório Local.
IslandFrogRestored|norte|~45,45|Sapo mumificado|Corte mato na selva e entregue no Escritório Local.
IslandCenterSkeletonRestored|norte|~45,45|Esqueleto do animal grande|Seis ossos: crânio nos cocos dourados, coluna pescando no norte, pernas e costelas nas pedras da escavação, cauda com a bateia no rio do norte.
IslandSnakeRestored|norte|~45,45|Esqueleto da serpente|Três ossos: crânio e duas vértebras, cavando no oeste e no norte ou pescando no oeste.
Bush_IslandWest_104_3|oeste|104,3|Fim do caminho escondido, nordeste|Atravesse as árvores fechadas no canto de cima.
Bush_IslandWest_31_24|oeste|31,24|Atrás do mogno|No bosque das gosmas-tigre.
Bush_IslandWest_38_56|oeste|38,56|Atrás da palmeira, junto ao laguinho|A leste da cabana da Passarinha.
Bush_IslandWest_75_29|oeste|75,29|Na frente das árvores, acima da casa|Logo ao norte da casa da fazenda.
Bush_IslandWest_64_30|oeste|64,30|Área alta, na margem oeste do rio|Dê a volta pelo caminho que sai das gosmas-tigre.
Bush_IslandWest_54_18|oeste|54,18|Coberto pelas árvores, antes da ponte|No caminho entre as gosmas-tigre e a ponte suspensa.
Bush_IslandWest_25_30|oeste|25,30|Junto à parede, perto da porta das nozes|A sudeste da Sala de Nozes de Qi.
Bush_IslandWest_15_3|oeste|15,3|Ponta norte da praia|Siga a costa para cima, passando a porta das nozes.
Buried_IslandWest_21_81|oeste|21,81|Areia escura, sudoeste|Cave entre duas marcas redondas.
Buried_IslandWest_62_76|oeste|62,76|Entre os destroços, ao sul da fazenda|Cave entre as estrelas-do-mar azuis.
Buried_IslandWest_39_24|oeste|39,24|Bosque das gosmas-tigre|Cave entre dois tufos de capim alto.
Buried_IslandWest_88_14|oeste|88,14|Grama no nordeste|Cave entre os trechos de grama que se mexem.
Buried_IslandWest_43_74|oeste|43,74|Perto das poças da maré|Cave entre uma estrela-do-mar azul e uma amarela. Uma pedra grande bloqueia a passagem.
Buried_IslandWest_30_75|oeste|30,75|Entre as poças, com um X|Cave no X.
IslandWestCavePuzzle|oeste|~61,6|Caverna dos cristais musicais|Ao norte da ponte suspensa. Repita a sequência de cristais até o fim.
SandDuggy|oeste|~43,86|O cavador da areia|Tampe três dos quatro buracos com objetos e acerte o bicho quando ele sair.
TreeNutShot|norte|~58,30|Noz presa no alto da árvore|Use o {Slingshot} para derrubar, perto do vulcão.
Mermaid|sudeste|~31,18|A música da sereia|Em dia de chuva, ponha um {Flute Block} em cada pedra e afine: na areia, pedra grande vale 5 toques e pequena vale 1.
Buried_IslandSouthEastCave_36_26|sudeste|~29,9|Entre os barris do esconderijo dos piratas|Dentro da caverna, no ladrilho 36, 26. Os piratas só aparecem à noite, em dias pares sem chuva.
Buried_IslandSouthEast_25_17|sudeste|25,17|Entre as estrelas-do-mar amarelas|Cave a nordeste da piscina em forma de estrela.
StardropPool|sudeste|~18,21|Piscina em forma de estrela|Pesque dentro dela.
BananaShrine|leste|~16,26|Santuário do gorila|Coloque uma {Banana} no altar.
IslandGourmand1|oeste|~96,33|Sapo Glutão: melão|Plante {Melon} na fazenda da ilha, deixe maduro e fale com o sapo na caverna.
IslandGourmand2|oeste|~96,33|Sapo Glutão: trigo|Depois do melão, plante {Wheat}.
IslandGourmand3|oeste|~96,33|Sapo Glutão: alho|Por último, plante {Garlic}.
IslandShrinePuzzle|santuario|~24,26|Santuário das gemas|Em dias de chuva, um pássaro solta uma gema em cada parte da ilha. Coloque cada uma no pedestal do seu lado.
GoldenCoconut|qualquer|-|Primeiro coco dourado|Leve um {Golden Coconut} para o Clint abrir.
Birdie|oeste|~18,56|A esposa do pirata|Fale com a Passarinha e faça a troca de lembranças entre os moradores.
Darts|sudeste|~29,9|Dardos com os piratas|No esconderijo, à noite, em dias pares sem chuva. Vença três vezes: cada vitória dá uma noz.
TigerSlimeNut|oeste|~35,20|Gosmas-tigre|Continue derrotando até uma soltar.
VolcanoNormalChest|vulcao|-|Baú comum do vulcão|Abra baús nos andares.
VolcanoRareChest|vulcao|-|Baú raro do vulcão|Os raros ficam nas salas com botões e portões.
VolcanoBarrel|vulcao|-|Barris do vulcão|Quebre barris.
VolcanoMining|vulcao|-|Pedras do vulcão|Quebre pedras.
VolcanoMonsterDrop|vulcao|-|Monstros do vulcão|Derrote monstros.
IslandFarming|oeste|~82,48|Colheitas na fazenda da ilha|Colha plantas da ilha. Quanto mais colheitas, mais rápido saem.
MusselStone|oeste|~85,84|Pedras com mexilhões|Quebre as pedras de mexilhão na praia ao sul da fazenda.
IslandFishing|qualquer|-|Pescando na ilha|Pesque em qualquer água da ilha.
Island_N_BuriedTreasureNut|norte|27,28|Perto da árvore curva do vulcão|Só depois de ler o fragmento de diário 4.
Island_W_BuriedTreasureNut|oeste|18,42|Praia ao norte da Passarinha|Só depois de ler o fragmento de diário 6.
Island_W_BuriedTreasureNut2|oeste|104,74|Areia no canto sudeste da fazenda|Só depois de ler o fragmento de diário 10.
`, 'regiao', 'onde', 'nome', 'como');
export const melhoriasIlha = tabela(`
Island_FirstParrot|Abre a parte norte|Cabana do Leo, na selva leste. É a primeira de todas.
Island_Turtle|Tira a tartaruga do caminho e abre a parte oeste|Caminho do cais para o oeste.
Island_UpgradeHouse|Casa na fazenda da ilha, com cama|Fazenda da ilha, no oeste.
Island_Resort|Resort na praia, que recebe os moradores da vila|Praia do sul.
Island_UpgradeTrader|Comerciante da Ilha|Parte norte.
Island_UpgradeBridge|Ponte do Local de Escavação|Parte norte.
Island_UpgradeParrotPlatform|Papagaio expresso, para ir rápido de uma região a outra|Parte oeste, no caminho para a fazenda.
Island_UpgradeHouse_Mailbox|Caixa de correio na casa da ilha|Fazenda da ilha.
Island_W_Obelisk|Obelisco que leva de volta à sua fazenda|Fazenda da ilha.
Island_VolcanoBridge|Ponte sobre a lava, na entrada do vulcão|Primeiro andar do vulcão.
Island_VolcanoShortcutOut|Atalho para sair do quinto andar|Quinto andar do vulcão.
`, 'nome', 'onde');

/** Prêmios do museu, na ordem do jogo. */
export const premiosMuseu = [
  { tipo: 'total', n: 5, premio: '9 pacotes de {Cauliflower Seeds}' }, { tipo: 'total', n: 10, premio: '9 pacotes de {Melon Seeds}' }, { tipo: 'total', n: 15, premio: '1 pacote de {Starfruit Seeds}' },
  { tipo: 'total', n: 20, premio: 'Quadro "Uma Noite em Ecolina"' }, { tipo: 'total', n: 25, premio: 'Quadro "Colinas de Jade"' }, { tipo: 'total', n: 30, premio: 'Urso Futan Grande' },
  { tipo: 'total', n: 35, premio: '9 pacotes de {Pumpkin Seeds}' }, { tipo: 'total', n: 40, premio: 'Espantalho raro nº 8' }, { tipo: 'total', n: 50, premio: 'Urso Futan' },
  { tipo: 'total', n: 60, premio: '{Rusty Key}, que abre os esgotos' }, { tipo: 'total', n: 70, premio: '3 {Triple Shot Espresso}' }, { tipo: 'total', n: 80, premio: '5 {Warp Totem: Farm}' },
  { tipo: 'total', n: 90, premio: '{Magic Rock Candy}' }, { tipo: 'total', n: 95, premio: '{Stardrop}, que aumenta sua energia máxima' },
  { tipo: 'conjunto', ids: ['Dwarf Scroll I', 'Dwarf Scroll II', 'Dwarf Scroll III', 'Dwarf Scroll IV'], nome: 'Os quatro pergaminhos', premio: '{Dwarvish Translation Guide}' },
  { tipo: 'conjunto', ids: ['Ancient Seed'], nome: 'Semente antiga', premio: '{Ancient Seeds} para plantar e a receita' },
  { tipo: 'conjunto', ids: ['Bone Flute'], artefatos: 3, nome: 'Flauta de osso e mais 2 artefatos', premio: '{Flute Block}' },
  { tipo: 'conjunto', ids: ['Ancient Drum'], artefatos: 3, nome: 'Tambor antigo e mais 2 artefatos', premio: '{Drum Block}' },
  { tipo: 'conjunto', ids: ['Chicken Statue'], artefatos: 5, nome: 'Estátua de galinha e mais 4 artefatos', premio: 'Estátua de galinha para decorar' },
  { tipo: 'conjunto', ids: ['Rare Disc', 'Dwarf Gadget'], artefatos: 11, nome: 'Disco, aparelho anão e 11 artefatos', premio: 'Quadro "Oferta Queimada"' },
  { tipo: 'conjunto', ids: ['Prehistoric Scapula', 'Prehistoric Skull', 'Skeletal Hand'], nome: 'Preguiça-gigante, parte 1', premio: 'Esqueleto de preguiça, esquerda' },
  { tipo: 'conjunto', ids: ['Prehistoric Rib', 'Prehistoric Vertebra'], nome: 'Preguiça-gigante, parte 2', premio: 'Esqueleto de preguiça, meio' },
  { tipo: 'conjunto', ids: ['Prehistoric Tibia', 'Skeletal Tail'], nome: 'Preguiça-gigante, parte 3', premio: 'Esqueleto de preguiça, direita' },
  { tipo: 'artefatos', n: 15, premio: 'Estátua de esqueleto' }, { tipo: 'artefatos', n: 20, premio: 'Espantalho raro nº 7' },
  { tipo: 'minerais', n: 11, premio: 'Geodo em pé, para decorar' }, { tipo: 'minerais', n: 21, premio: 'Pedra Cantante' }, { tipo: 'minerais', n: 31, premio: 'Vaso de Obsidiana' },
  { tipo: 'minerais', n: 40, premio: 'Boia, para decorar' }, { tipo: 'minerais', n: 50, premio: '{Crystalarium}' },
];
/** Pedaços das frases de localização dos artefatos. A ordem importa. */
export const lugaresArtefatos = [
  [/Tilling in Mines\/Skull Cavern( \(any floor\))?/, 'arando nas minas e na Caverna da Caveira'], [/Tilling in Mines \(floor 1-39\)/, 'arando nas minas, níveis 1 a 39'], [/Tilling in Mines \(floor 40-79\)/, 'arando nas minas, níveis 40 a 79'], [/Tilling in Mines \(floor 80\+\)/, 'arando nas minas, nível 80 em diante'],
  [/Several monsters/, 'vários monstros'], [/Most monsters/, 'quase todos os monstros'], [/Most Bats/, 'morcegos'], [/ \(0\.5% each\)/, ' (0,5%)'], [/Ghost, Frost Bat, Dust Sprite, Blue Slime drop/, 'fantasmas, morcegos congelados e espíritos da poeira'],
  [/Shadow Brute, Shadow Shaman, Spider drop/, 'monstros das sombras e aranhas'], [/Bug, Cave Fly, Grub drop/, 'insetos, moscas e larvas'], [/Duggy drop/, 'cavadores'], [/Pepper Rex drop/, 'Pimenta Rex'], [/Skeleton drop/, 'esqueletos'], [/Haunted Skull drop/, 'caveiras assombradas'],
  [/Fishing Treasure Chests?/, 'baús de pesca'], [/Artifact Trove/, 'baú de artefatos'], [/Bone Nodes/, 'nódulos de osso na ilha'], [/Omni Geode/, 'omnigeodo'], [/Frozen Geode/, 'geodo congelado'], [/Magma Geode/, 'geodo de magma'], [/Geode/, 'geodo'], [/Prehistoric floors in Skull Cavern/, 'andares pré-históricos da Caverna da Caveira'],
  [/Various dig spots \(very rare\)/, 'cavando em vários lugares, muito raro'], [/Secret Note #(\d+)/, 'nota secreta $1'], [/Mountain/, 'montanha'], [/Forest/, 'floresta'], [/Bus Stop/, 'ponto de ônibus'], [/Town/, 'vila'], [/Beach/, 'praia'], [/Farm/, 'fazenda'], [/Desert/, 'deserto'], [/Railroad/, 'ferrovia'], [/Backwoods/, 'mata atrás da fazenda'],
];

/** Notas de disponibilidade das lojas. */
export const quando = {
  'After Day 15': 'A partir do dia 15 da primavera do ano 1', 'Year 2+': 'A partir do ano 2', '8+ hearts with a marriage candidate': 'Com 8 corações com alguém solteiro', 'Requires Large Pack': 'Depois da mochila grande',
  'Joja Warehouse route completed': 'Só no caminho do Joja', 'Unowned only': 'Se você não tiver uma', 'Farming level 10+': 'Com Cultivo no nível 10', '17+ ticket prizes claimed': 'Depois de 17 prêmios da máquina da casa do prefeito',
  'After completing the Fish Tank bundle': 'Depois do Aquário do Centro Comunitário', 'Fishing mastery': 'Com a Maestria de Pesca', "After Willy's 6-heart event": 'Depois do evento de 6 corações com Willy', "After Evelyn's 4-heart event": 'Depois do evento de 4 corações com Evelyn',
  'One-time purchase': 'Só uma vez', 'Explosive Ammo recipe known': 'Quando você souber a receita', 'After obtaining the Galaxy Sword': 'Depois de conseguir a Espada da Galáxia', '10+ hearts with Krobus; farmhouse upgraded; unengaged/unmarried': 'Com 10 corações com Krobus, para convidá-lo a morar com você',
  'Odd days of the month': 'Em dias ímpares', 'Even days of the month': 'Em dias pares', 'Even days of month': 'Em dias pares', 'After cracking a Golden Coconut': 'Depois de abrir um coco dourado', 'Last day of season': 'No último dia da estação',
  'After fully upgrading Ginger Island': 'Depois de todas as melhorias da ilha', 'After achieving 100% perfection': 'Com 100% de perfeição', 'Once per save': 'Só uma vez', '50% daily chance': 'Aparece em metade dos dias', 'After visiting Ginger Island': 'Depois de ir à Ilha Gengibre',
};

/** Evento de 14 corações, depois do casamento. */
export const eventoCasados = {
  Abigail: 'Salva você de um monstro na mata atrás da fazenda, e aquilo mexe com ela.', Alex: 'Pede 5.000 ouros para um projeto secreto: um salão de esportes no Saloon.', Elliott: 'Sai em turnê com o livro, manda cartas e volta com saudade.',
  Emily: 'Pede 200 fibras e costura uma roupa mágica para você.', Haley: 'Organiza uma venda de bolos para comprar livros escolares.', Harvey: 'Prepara um jantar em casa com vinho e massa.', Leah: 'Vocês pintam juntos e comparam os quadros.', Maru: 'Vocês veem um cometa raro e fazem um pedido.',
  Penny: 'Redecora o quarto com um dos três estilos que você escolher.', Sam: 'Compõe a música de um programa infantil e te dá o aparelho de som dele.', Sebastian: 'Vocês salvam um sapo machucado, que vai morar no quarto dele.', Shane: 'Troca a cerveja pelo fliperama e fala com franqueza sobre a recaída que teme.',
};

/** Festivais, pelo nome no pacote. mapa: em qual mapa acontece. */
export const festas = {
  'Egg Festival': { onde: 'Praça da vila', mapa: 'vila', entra: '9h às 14h', caca: 'Caça aos ovos', resumo: 'A praça vira feira, e a melhor compra do primeiro ano está nela.', faca: ['Passe primeiro na loja e compre {Strawberry Seeds}.', 'Fale com todo mundo: conta para a missão "Apresentações".', 'Converse com o Lewis para começar a caça aos ovos. Você tem 50 segundos.'], dicas: ['Plante os morangos no mesmo dia: ainda dá para colher duas vezes até o fim da primavera.', 'Junte uns 1.000 ouros antes: cada pacote custa 100.', 'Para vencer a caça, pegue 9 ovos. Comece pelo canto de baixo da praça e suba, sem voltar.'], loja: [['Strawberry Seeds', 100]], premio: 'Chapéu de palha na primeira vitória; 1.000 ouros nas seguintes' },
  'Desert Festival': { onde: 'Deserto de Calico', mapa: null, entra: '10h às 2h', resumo: 'Três dias de corrida, desafios e lojas dos moradores. Só acontece com o ônibus consertado.', faca: ['Aposte na corrida de Calico.', 'Aceite o desafio do Marlon na Caverna da Caveira: quanto mais ovos de Calico na caverna, mais perigosa ela fica.', 'Peixes, comida e lojas dos moradores mudam a cada dia.'], dicas: ['A moeda é o ovo de Calico: quebre os nódulos na Caverna da Caveira para juntar muitos.', 'Leve bombas e comida e passe um dia inteiro na caverna.', 'O livreiro também aparece.'], loja: [], premio: 'Itens raros em troca de ovos de Calico' },
  'Flower Dance': { onde: 'Floresta, a oeste da torre', mapa: 'floresta', entra: '9h às 14h', resumo: 'Os solteiros da vila dançam em pares. Você pode ser um deles.', faca: ['Convide alguém solteiro para dançar: a pessoa só aceita com 4 corações ou mais.', 'Fale com o Lewis para começar a dança.'], dicas: ['No primeiro ano é difícil chegar a 4 corações a tempo. Dê dois presentes amados por semana desde o começo.', 'Dançar vale 1 coração de amizade.', 'A loja vende o {Tub o\' Flowers} e um espantalho raro.'], loja: [], premio: 'Amizade com quem dançou com você' },
  Luau: { onde: 'Praia', mapa: 'praia', entra: '9h às 14h', resumo: 'O governador vem provar a sopa da vila, e cada um põe um ingrediente. O seu decide o resultado.', faca: ['Coloque um item na panela.', 'Fale com o Lewis para o governador provar.'], dicas: ['Leve algo caro e de qualidade ouro: {Melon}, {Starfruit}, {Cheese} ou um peixe raro.', 'Sopa excelente aumenta a amizade com a vila inteira de uma vez.', 'Não ponha o short do prefeito na sopa. Ou ponha, se quiser ver no que dá.'], loja: [], premio: 'Amizade com todo mundo e a conquista "Uma Sopa Inesquecível"' },
  'Trout Derby': { onde: 'Rio da floresta', mapa: 'floresta', entra: '6h10 às 2h', resumo: 'Dois dias pescando {Rainbow Trout} atrás de etiquetas douradas.', faca: ['Pesque trutas no rio da floresta ou da vila.', 'Algumas vêm com uma etiqueta dourada.', 'Troque as etiquetas na barraca ao lado do rio, perto da casa da Leah.'], dicas: ['Os prêmios seguem uma ordem: o primeiro é um {Tent Kit}.', 'Leve isca e chegue às 6h: a truta morde até as 19h.', 'Trutas de qualidade melhor não mudam a chance da etiqueta.'], loja: [], premio: 'Um prêmio por etiqueta' },
  'Dance of the Moonlight Jellies': { onde: 'Praia', mapa: 'praia', entra: '22h à 0h', resumo: 'Na última noite do verão, as medusas passam pela costa. Nada para vencer: só assistir.', faca: ['Vá ao píer e fale com o Lewis para soltar o barquinho.'], dicas: ['É o último dia do verão: colha tudo antes de sair de casa.', 'Com sorte, uma medusa verde rara aparece entre as azuis.'], loja: [], premio: 'O espetáculo' },
  'Stardew Valley Fair': { onde: 'Praça da vila', mapa: 'vila', entra: '9h às 15h', resumo: 'A maior festa do ano: banca com os seus produtos, jogos e uma fruta-estrela à venda.', faca: ['Monte a banca com 9 itens e fale com o Lewis para julgar.', 'Ganhe fichas nos jogos.', 'Troque 2.000 fichas pela {Stardrop}.'], dicas: ['Misture tipos na banca: um vegetal, uma fruta, um peixe, um mineral, um prato, um artesanal, um produto animal, uma coleta. Variedade vale pontos.', 'Itens de qualidade ouro ou irídio valem mais. Com 90 pontos você fica em primeiro e ganha 1.000 fichas.', 'Na roleta, aposte sempre no verde: a chance é de 75%.', 'Pegue os itens da banca de volta antes de ir embora.'], loja: [['Stardrop', 2000, 'fichas']], premio: 'Fichas, a fruta-estrela e a conquista "Fita Azul"' },
  "Spirit's Eve": { onde: 'Praça da vila', mapa: 'vila', entra: '22h às 23h50', resumo: 'Monstros presos em jaulas, um banquete e um labirinto ao norte da praça.', faca: ['Atravesse o labirinto até o baú da {Golden Pumpkin}.', 'Passe na loja do Pierre, que tem espantalho raro e a receita da {Jack-O-Lantern}.'], dicas: ['No labirinto, siga para o lado esquerdo e procure uma parede falsa perto das interrogações: a passagem é por dentro da cerca viva.', 'A {Golden Pumpkin} é um presente que todo mundo ama.'], loja: [], premio: '{Golden Pumpkin}' },
  'Festival of Ice': { onde: 'Floresta', mapa: 'floresta', entra: '9h às 14h', resumo: 'Esculturas de gelo, iglus e uma disputa de pesca no lago congelado.', faca: ['Fale com o Lewis para começar a pesca no gelo.', 'Pegue 5 peixes em 2 minutos para vencer.'], dicas: ['Fique perto do buraco e lance curto: o tempo do lançamento conta.', 'O mercador viajante monta barraca aqui também.'], loja: [], premio: 'Chapéu de marinheiro e acessórios de pesca na primeira vitória; 2.000 ouros nas seguintes' },
  SquidFest: { onde: 'Praia', mapa: 'praia', entra: '6h10 às 2h', resumo: 'Dois dias de pesca de {Squid} com prêmios por quantidade.', faca: ['Pesque lulas no mar.', 'Entregue na barraca da praia e receba o prêmio de cada faixa.'], dicas: ['Durante o festival a lula morde o dia todo.', 'O prêmio máximo do primeiro dia inclui o livro {The Art O\' Crabbing}.', 'As metas do segundo dia são maiores que as do primeiro.'], loja: [], premio: 'Iscas, comida e livro' },
  'Night Market': { onde: 'Praia', mapa: 'praia', entra: '17h às 2h', resumo: 'Três noites de barcos no píer: compras, café de graça, sereia e submarino.', faca: ['Entre no submarino e pesque {Midnight Squid}, {Spook Fish} e {Blobfish}. Esses peixes só existem aqui.', 'Assista à sereia e toque as conchas na ordem 1-5-4-2-3 para ganhar uma {Pearl}.', 'O barco de decoração vende itens que mudam a cada noite.'], dicas: ['A viagem de submarino custa 1.000 ouros por noite.', 'O café é de graça, uma vez por noite.', 'A sereia e a nota secreta 15 andam juntas.'], loja: [], premio: '{Pearl} e três peixes exclusivos' },
  'Feast of the Winter Star': { onde: 'Praça da vila', mapa: 'vila', entra: '9h às 14h', resumo: 'Amigo secreto do vale: você sabe a quem dar, mas não de quem vai receber.', faca: ['A carta do dia 18 diz quem você tirou.', 'Entregue o presente durante a festa.', 'Alguém entrega o seu.'], dicas: ['Leve algo que a pessoa ama: vale cinco vezes mais amizade que num dia comum.', 'Não vale presente ruim: o Lewis sorteia qualquer morador que você conheça.'], loja: [], premio: 'Um presente surpresa' },
};
