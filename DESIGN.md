# Design: Stardew Wiki

## Produto e público
- Propósito: responder dúvidas de Stardew Valley em português, com prazer de usar.
- Público: quem joga com o guia aberto ao lado, no computador ou no celular.
- Direção pedida: moderno, forte impacto visual, animação fluida, didático, azul, verde e branco.
- Ação principal da pessoa: buscar ou clicar e achar a resposta.

## Direção visual
O vale é o índice. A rolagem da página inicial atravessa fazenda, vila, mar e mina até a noite, e em cada lugar a pessoa mexe em algo para aprender. A característica própria é o canteiro da abertura: arar, plantar, regar e colher leva à página da planta colhida.
Sorteio do Taste: "Illustrated place with a hidden detail" (habitat, semente 481237333). Título embaixo à esquerda, canteiro e resposta juntos, visíveis também no celular.

## Referências e marca
- Fornecido pelo dono: Stardew Valley como tema e paleta; Jost ou Fredoka.
- Sprites: © ConcernedApe, vindos do pacote `stardew-valley-data`. A licença MIT do pacote não cobre a arte.
- Personagem das cenas de "como se faz": desenho original, em `src/cena/licoes.ts`.
- Nome aprovado pelo dono: Stardew Wiki.

## Tokens
Valores em `src/estilos/base.css`.
- Cores: tinta `#0f2f4a`, azul `#1768ac`, verde `#237a3b`, branco, realce `#ffd84a`, terra `#8a5230`. Grama e céu mudam com a estação por `data-estacao`.
- Temas de seção por `data-tema`: verde, azul, ouro, pedra, tomate (receitas), madeira (artesanato), pasto (animais) e junimo (Centro Comunitário). Nas páginas novas: verde (vila, habilidades), azul (ilha, museu), madeira (missões, notas, livros), tomate (festivais), pedra (monstros), ouro (conquistas, Perfeição) e pasto (árvores). Meu jogo é azul, Equipamentos é madeira, Casamento é tomate, Fazendas é pasto e o uso sem internet é junimo.
- Tipografia: Fredoka em títulos e controles, Jost no texto (18px). Ambas com licença OFL, servidas localmente.
- Largura do miolo: 78rem. Margem lateral de 1.1 a 4.5rem.
- Componentes: cantos em degrau (`--degrau`), sem sombra nem brilho. Sprites sempre com `image-rendering: pixelated`.
- Movimento: ladrilhos na troca de página e de estação (0,55 a 0,9 s), sprite clicado voa até a próxima página, elementos brotam do chão ao aparecer. Com movimento reduzido, tudo vai direto ao resultado e as cenas começam pausadas.

## Comportamento
- Larguras de referência: 1440, 1280, 390 e 320. Até 860px, o menu vai para o rodapé da tela.
- Menu em cinco grupos: Fazenda, Vila, Mar e mina, Oficina e Diário. O grupo abre com mouse por cima, clique ou Enter; Esc fecha e devolve o foco.
- Teclado: `/` ou Ctrl/Cmd+K abre a busca, setas e Enter escolhem, Esc fecha. No canteiro, setas andam entre os lotes.
- Depois da troca de página, o foco vai para o título.
- O cursor próprio só aparece com mouse; em campos de texto vale o do sistema.
- Mapa da vila: arrastar, rolar, setas e botões de zoom. Clicar num prédio aproxima e abre a casa como portas de madeira; Esc volta ao mapa e devolve o foco ao prédio. A hora escurece o mapa.
- Listas para marcar: item pronto fica verde claro; no museu, a silhueta ganha cor. Completar uma vitrine ou região solta confete.
- Perfeição: barra dividida em 11 trechos, com largura igual ao peso de cada parte. Verde já conta; listrado amarelo é progresso de parte "tudo ou nada", que ainda vale zero. Item marcado continua na tela até a pessoa trocar o filtro, e "Marcar todos" vira "Desfazer".
- Páginas de item mostram a caixinha da Perfeição logo abaixo dos dados principais.
- Revelações da história e respostas de notas ficam cobertas até a pessoa pedir.
- Menu no celular baixo (até 780px de altura): duas colunas, só com os nomes. Em uma coluna, o primeiro item do Diário sai da tela.
- Meu jogo: a pessoa vê o que foi achado e escolhe entre somar às marcas ou trocar por elas antes de aplicar. Depois aparece "Desfazer".
- Planejador: peças ao lado do mapa no computador e logo abaixo no celular. Setas andam, Enter coloca, Delete tira, Esc solta. O que não cabe fica vermelho e a linha acima do mapa diz por quê. Água e areia geram aviso, mas não impedem.
- Versão nova: um aviso pergunta antes de atualizar. A página nunca recarrega sozinha.
- Vazio: busca e catálogos dizem o que tentar e oferecem limpar filtros.

## Decisões
- 2026-12-24: as cenas de "como se faz" são animações em canvas, não GIFs: ficam nítidas, pesam menos e aceitam pausa e passos. Cada uma dá lugar à gravação do jogo assim que o arquivo existe em `src/gravacoes`. Onde não há animação nem gravação, aparece uma figura parada com os passos.
- 2026-12-24: a estação escolhida vale para o site todo e fica guardada no navegador.
