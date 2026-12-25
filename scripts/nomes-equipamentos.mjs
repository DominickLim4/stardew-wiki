// Nomes oficiais em português e onde conseguir cada arma, bota, anel e amuleto. Linha: inglês | português | onde (| efeito).
const tabela = (t) => Object.fromEntries(t.trim().split('\n').map((l) => { const [en, ...resto] = l.split('|').map((x) => x.trim()); return [en, resto]; }));

export const armas = tabela(`
Rusty Sword|Espada Enferrujada|Presente do Marlon na entrada das Minas
Wooden Blade|Espada de Madeira|Baú do nível 10 das Minas ou loja da Guilda
Steel Smallsword|Espada de Aço|Baú do nível 20 das Minas ou loja da Guilda
Pirate's Sword|Espada de Pirata|Baú do nível 50 das Minas ou loja da Guilda
Silver Saber|Sabre de Prata|Minas ou loja da Guilda
Cutlass|Sabre|Minas ou loja da Guilda
Forest Sword|Espada da Floresta|Minas, níveis 20 a 60
Iron Edge|Lâmina de Ferro|Minas, níveis 41 a 59
Meowmere|Meowmere|Porão da Torre do Feiticeiro
Bone Sword|Espada de Osso|Esqueletos das Minas, do nível 75 em diante
Claymore|Espada Escocesa|Minas ou loja da Guilda
Neptune's Glaive|Gládio de Netuno|Baú de tesouro na pesca
Templar's Blade|Espada do Templário|Minas ou loja da Guilda
Insect Head|Cabeça de Inseto|Prêmio da Guilda por 80 insetos derrotados
Obsidian Edge|Espada de Obsidiana|Baú do nível 90 das Minas
Ossified Blade|Espada Ossificada|Nível 90 das Minas ou caixa misteriosa
Haley's Iron|Modelador de Cachos da Haley|Barraca da Haley no Festival do Deserto
Leah's Whittler|Cinzel da Leah|Barraca da Leah no Festival do Deserto
Holy Blade|Espada Sagrada|Minas, depois do nível 80
Tempered Broadsword|Espada Temperada|Minas ou Caverna da Caveira
Yeti Tooth|Dentes de Yeti|Minas, níveis 81 a 99
Steel Falchion|Cimitarra de Metal|Minas ou Caverna da Caveira
Dark Sword|Espada das Trevas|Caveiras assombradas
Lava Katana|Katana de Lava|Loja da Guilda por 25.000 ouros, depois do nível 120 das Minas
Dragontooth Cutlass|Espada de Dente de Dragão|Baú da Masmorra do Vulcão
Dwarf Sword|Espada Anã|Baú da Masmorra do Vulcão
Galaxy Sword|Espada da Galáxia|Leve um Fragmento Prismático aos três pilares do deserto
Infinity Blade|Lâmina do Infinito|Forje a Espada da Galáxia com 3 Almas da Galáxia
Carving Knife|Faca de Entalhe|Minas, níveis 1 a 19
Iron Dirk|Punhal de Ferro|Minas ou loja da Guilda
Wind Spire|Espada do Vento|Minas, níveis 21 a 39
Elf Blade|Espada Élfica|Minas ou loja da Guilda
Burglar's Shank|Espada do Ladrão|Minas ou Caverna da Caveira
Crystal Dagger|Adaga de Cristal|Nível 60 das Minas
Shadow Dagger|Adaga das Sombras|Minas, níveis 61 a 79 e 101 a 119
Broken Trident|Tridente Quebrado|Baú de tesouro na pesca
Wicked Kris|Kris Obscura|Minas ou Caverna da Caveira
Abby's Planchette|Prancheta da Bibi|Barraca da Abigail no Festival do Deserto
Elliott's Pencil|Lápis do Elliott|Barraca do Elliott no Festival do Deserto
Galaxy Dagger|Adaga da Galáxia|Loja da Guilda por 35.000 ouros, depois da Espada da Galáxia
Dwarf Dagger|Adaga Anã|Baú da Masmorra do Vulcão
Dragontooth Shiv|Adaga de Dente de Dragão|Baú da Masmorra do Vulcão
Iridium Needle|Agulha de Irídio|Gosmas especiais, com o Altar do Desafio ligado
Infinity Dagger|Adaga do Infinito|Forje a Adaga da Galáxia com 3 Almas da Galáxia
Femur|Fêmur|Minas ou loja da Guilda
Wood Club|Taco de Madeira|Minas, níveis 1 a 39
Wood Mallet|Malho de Madeira|Minas ou loja da Guilda
Lead Rod|Taco de Chumbo|Minas, níveis 41 a 79
Kudgel|Clava|Minas, do nível 101 em diante
Alex's Bat|Bastão do Alex|Barraca do Alex no Festival do Deserto
Harvey's Mallet|Martelo do Harvey|Barraca do Harvey no Festival do Deserto
Maru's Wrench|Chave da Maru|Barraca da Maru no Festival do Deserto
Penny's Fryer|Frigideira da Penny|Barraca da Penny no Festival do Deserto
Sam's Old Guitar|Violão Antigo do Sam|Barraca do Sam no Festival do Deserto
Seb's Lost Mace|Maça Perdida do Sebastian|Barraca do Sebastian no Festival do Deserto
The Slammer|O Amassador|Minas, níveis 81 a 99, ou Caverna da Caveira
Galaxy Hammer|Martelo da Galáxia|Loja da Guilda por 75.000 ouros, depois da Espada da Galáxia
Dwarf Hammer|Martelo Anão|Baú da Masmorra do Vulcão
Dragontooth Club|Clava de Dente de Dragão|Baú da Masmorra do Vulcão
Infinity Gavel|Martelo do Infinito|Forje o Martelo da Galáxia com 3 Almas da Galáxia
Slingshot|Estilingue|Baú do nível 40 das Minas
Master Slingshot|Estilingue-mestre|Baú do nível 70 das Minas
`);
export const botas = tabela(`
Sneakers|Tênis|Loja da Guilda, Minas até o nível 39 ou baú de pesca
Rubber Boots|Botas de Borracha|Minas até o nível 39 ou baú de pesca
Leather Boots|Botas de Couro|Baú do nível 10 das Minas ou loja da Guilda
Work Boots|Botas de Trabalho|Loja da Guilda, depois do nível 10
Combat Boots|Botas de Combate|Loja da Guilda, depois do nível 40
Tundra Boots|Botas de Tundra|Baú do nível 50 das Minas ou loja da Guilda
Leprechaun Shoes|Sapatos de Duende|Caem dos trens
Thermal Boots|Botas Térmicas|Minas, níveis 41 a 79, ou baú de pesca
Dark Boots|Botas Negras|Loja da Guilda, depois do nível 80
Firewalker Boots|Botas de Salamandra|Baú do nível 80 das Minas ou loja da Guilda
Genie Shoes|Sapatos de Gênio|Minas, do nível 81 em diante, ou Caverna da Caveira
Space Boots|Botas Espaciais|Baú do nível 110 das Minas ou loja da Guilda
Crystal Shoes|Sapatos de Cristal|Caverna da Caveira ou mina da pedreira
Emily's Magic Boots|Botas Mágicas da Emily|Evento de 14 corações da Emily
Cinderclown Shoes|Sapatos de Palhaço da Brasa|Loja do Anão no vulcão, por 100 Fragmentos de Brasa
Mermaid Boots|Botas de Sereia|Baú raro da Masmorra do Vulcão
Dragonscale Boots|Botas de Escama de Dragão|Baú raro da Masmorra do Vulcão
`);
export const aneis = tabela(`
Small Glow Ring|Anel de Brilho Pequeno|Baú de pesca ou gosmas das Minas|luz|Ilumina um pouco à sua volta
Glow Ring|Anel Brilhante|Conjunto Pesca Noturna ou Minas, do nível 40 em diante|luz|Ilumina o dobro do pequeno
Small Magnet Ring|Anel de Ímã Pequeno|Conjunto Aventureiro, Minas ou baú de pesca|utilidade|Puxa itens de 1 quadrado mais longe
Magnet Ring|Anel-ímã|Minas, níveis 40 a 79|utilidade|Puxa itens de 2 quadrados mais longe
Glowstone Ring|Anel de Pedra Luminosa|Fabrique, com Mineração 4|luz|Ilumina e puxa itens ao mesmo tempo
Slime Charmer Ring|Encantador de Gosmas|Guilda: derrote 1.000 gosmas|defesa|Gosmas não machucam você
Warrior Ring|Anel de Guerreiro|Fabrique, com Combate 4|ataque|Ao vencer um monstro, pode dar mais ataque por um tempo
Vampire Ring|Anel Vampírico|Guilda: derrote 200 morcegos|cura|Recupera 2 de vida por monstro vencido
Savage Ring|Anel Selvagem|Guilda: derrote 150 espíritos das sombras|ataque|Mais velocidade por 3 segundos ao vencer um monstro
Ring of Yoba|Anel de Ioba|Fabrique, com Combate 7|defesa|Ao levar dano, pode deixar você invencível por um tempo
Sturdy Ring|Anel Resistente|Fabrique, com Combate 1|defesa|Efeitos ruins duram a metade
Burglar's Ring|Anel do Ladrão|Guilda: derrote 500 espíritos da poeira|utilidade|Monstros largam itens com mais frequência
Iridium Band|Anel de Irídio|Fabrique, com Combate 9|ataque|Luz, ímã e 10% a mais de ataque em um anel só
Amethyst Ring|Anel de Ametista|Loja da Guilda ou baú de pesca|ataque|Empurra os monstros 10% mais longe
Topaz Ring|Anel de Topázio|Loja da Guilda ou baú de pesca|defesa|Mais 1 de defesa
Aquamarine Ring|Anel de Água-marinha|Loja da Guilda ou baú de pesca|ataque|10% a mais de chance de crítico
Jade Ring|Anel de Jade|Loja da Guilda ou baú de pesca|ataque|10% a mais de dano crítico
Emerald Ring|Anel de Esmeralda|Loja da Guilda ou baú de pesca|ataque|Arma 10% mais rápida
Ruby Ring|Anel de Rubi|Loja da Guilda ou baú de pesca|ataque|10% a mais de ataque
Crabshell Ring|Anel de Caranguejo|Guilda: derrote 60 caranguejos-pedra|defesa|Mais 5 de defesa
Napalm Ring|Anel Napalm|Guilda: derrote 250 serpentes|ataque|Monstro vencido explode e machuca os vizinhos
Thorns Ring|Anel de Espinhos|Fabrique, com Combate 7|ataque|Quem machuca você leva o mesmo dano
Lucky Ring|Anel da Sorte|Caverna da Caveira|utilidade|Mais 1 de sorte
Hot Java Ring|Anel Quente de Java|Baú da Masmorra do Vulcão|utilidade|Monstros largam café com frequência
Protection Ring|Anel de Proteção|Baú da Masmorra do Vulcão|defesa|Mais tempo sem levar dano depois de um golpe
Soul Sapper Ring|Anel Roubador de Alma|Baú da Masmorra do Vulcão|cura|Recupera 4 de energia por monstro vencido
Phoenix Ring|Anel da Fênix|Baú da Masmorra do Vulcão|cura|Uma vez por dia, levanta você com metade da vida
Immunity Band|Anel de Imunidade|Caverna da Caveira ou Minas, do nível 100 em diante|defesa|Mais 4 de imunidade contra efeitos ruins
`);
export const amuletos = tabela(`
Basilisk Paw|Pata de Basilisco|Você fica imune a efeitos ruins
Fairy Box|Caixa de Fada|Uma fada cura você durante a luta
Frog Egg|Ovo de Sapo|Um sapo engole inimigos que chegam perto
Golden Spur|Espora Dourada|Golpe crítico deixa você mais rápido
Ice Rod|Varinha de Gelo|Dispara gelo e congela os inimigos no caminho, sem causar dano
Magic Hair Gel|Gel Mágico de Cabelo|Só enfeite: o cabelo muda de cor
Magic Quiver|Aljava Mágica|Atira flechas sozinha nos inimigos próximos
Parrot Egg|Ovo de Papagaio|Um papagaio às vezes acha moedas quando você vence monstros
`);
// Cada nível: o que muda, na ordem do pacote.
export const ferramentas = {
  hoe: { nome: 'Enxada', para: 'Prepara a terra para plantar e abre pontos de artefato.', niveis: ['1 quadrado', '3 em linha', '5 em linha', '3 por 3', '6 por 3'] },
  pickaxe: { nome: 'Picareta', para: 'Quebra pedras e minério.', niveis: ['Pedras pequenas', 'Pedras das Minas até o nível 39 com 1 golpe', 'Quebra pedregulhos da fazenda', 'Quebra meteoritos', 'Pedras da Caverna da Caveira com 1 golpe'] },
  axe: { nome: 'Machado', para: 'Corta árvores e tocos.', niveis: ['Árvore em 10 golpes', 'Árvore em 8 golpes. Corta tocos grandes', 'Árvore em 6 golpes. Corta troncos e abre o Bosque Secreto', 'Árvore em 4 golpes', 'Árvore em 2 golpes'] },
  'watering-can': { nome: 'Regador', para: 'Rega a plantação.', niveis: ['1 quadrado, 40 usos', '3 em linha, 55 usos', '5 em linha, 70 usos', '3 por 3, 85 usos', '6 por 3, 100 usos'] },
  pan: { nome: 'Peneira', para: 'Tira minério dos brilhos na água. A primeira é presente do Willy, depois que você completa o Aquário do Centro Comunitário.', niveis: ['3 a 9 minérios', '4 a 10 minérios', '5 a 11 minérios', '6 a 12 minérios'] },
  'trash-can': { nome: 'Lixeira', para: 'Devolve parte do valor do que você joga fora.', niveis: ['Nada', '15% do valor', '30% do valor', '45% do valor', '60% do valor'] },
};
export const varas = {
  'Training Rod': ['Vara de Treinamento', 'Barra maior, mas só pega peixes comuns'], 'Bamboo Pole': ['Vara de Bambu', 'A primeira, presente do Willy. Sem isca'], 'Fiberglass Rod': ['Vara de Fibra de Vidro', 'Aceita isca, e o peixe morde antes'],
  'Iridium Rod': ['Vara de Irídio', 'Aceita isca e 1 equipamento'], 'Advanced Iridium Rod': ['Vara de Irídio Avançada', 'Aceita isca e 2 equipamentos'],
};
export const outras = {
  scythe: ['Foice', 'Corta mato e vira feno quando há silo', 'Você já começa com ela'], 'golden-scythe': ['Foice de Ouro', 'Colhe mais feno por golpe', 'No fim da mina da pedreira'], 'iridium-scythe': ['Foice de Irídio', 'Colhe qualquer planta madura', 'Maestria de Cultivo'],
  'milk-pail': ['Balde de Leite', 'Tira leite de vacas e cabras', 'Rancho da Marnie'], shears: ['Tesoura', 'Tosa ovelhas', 'Rancho da Marnie'],
  'auto-grabber': ['Auto-Recolhedora', 'Recolhe os produtos dos animais toda manhã', 'Rancho da Marnie ou Cultivo 10'],
  'large-pack': ['Mochila Grande', '24 espaços', 'Armazém do Pierre'], 'deluxe-pack': ['Mochila de Luxo', '36 espaços', 'Armazém do Pierre'],
};
