# Stardew Wiki

## O projeto
- Propósito: guia de Stardew Valley em português, bonito, interativo e didático, em que a resposta aparece rápido.
- Público: quem está jogando e precisa de uma resposta agora (o que plantar, que peixe morde, que presente dar), e quem acabou de começar.
- Stack: React 19, Vite 8, TypeScript, React Router, GSAP. Só frontend, sem servidor nem banco (confirmado pelo dono).

## Fontes da verdade
- `DESIGN.md`: identidade visual. Leia antes de mexer em interface.
- `docs/architecture.md`: módulos, dados e decisões. Leia antes de mudanças estruturais.
- Pedidos do dono (2026-12-24): azul, verde e branco do jogo; tipografia como Jost ou Fredoka; React e Vite; animações muito fluidas, transição de página, carregamento e cursor próprio; muitas cenas mostrando como se faz; localhost sempre ligado durante a construção.
- Decisões do dono (2026-12-24): o nome é "Stardew Wiki"; ele mesmo grava os vídeos do jogo.

## Comandos
- `npm install`
- `npm run dev`: http://localhost:5190
- `npm test`: regras de cultivo, pesca, busca, cozinha, criação e Centro Comunitário (`regras.test.ts`); rotinas, mapa da vila, ilha, museu e listas (`mundo.test.ts`); conta e listas da Perfeição (`perfeicao.test.ts`); equipamentos, casamento, fazendas e planejador (`guias.test.ts`); leitura do save (`src/save/ler.test.ts`)
- `npm run build`: checa tipos e gera `dist/`; `npm run preview` abre em 5191. O uso sem internet só existe aí: no `npm run dev` ele fica desligado
- `npm run dados`: refaz `src/data/gerado.json`, `src/data/mundo/` e `public/sprites/`. Usa o `cwebp` do sistema para os mapas; sem ele, salva em PNG, bem mais pesado
- Publicar: enviar para `main`. O GitHub testa, monta e atualiza https://dominicklim4.github.io/stardew-wiki/. Para montar igual: `BASE=/stardew-wiki/ npm run build`

## Vocabulário e invariantes
- Código e textos em português. O nome em inglês de cada item fica visível e pesquisável.
- Não edite `src/data/gerado.json` nem `src/data/mundo/` à mão: corrija `scripts/` (nomes em `nomes.mjs` e `nomes-mundo.mjs`, textos em `mundo-textos.mjs`, histórias em `historias.mjs`) e rode `npm run dados`.
- A estação tem 28 dias. O dia do jogo vai das 6h às 2h, e as horas depois da meia-noite são 24, 25 e 26.
- Nomes em português seguem a tradução oficial do jogo. Conferir antes de inventar um.
- Correções aos números do pacote de dados ficam em `scripts/importar-dados.mjs`, com o motivo ao lado.
- Gravações: `src/gravacoes/<id>.mp4` (ou webm, mov, gif). Os ids e roteiros estão em `src/data/gravacoes.ts`; `/gravacoes` lista o que falta e só existe no `npm run dev`.
- Posições no mapa são em ladrilhos do jogo. Prédios da vila: `src/data/locais.ts`. Terreno da ilha: `src/data/ilha.ts`.
- Mapas da ilha: o desenho é esquemático. Uma captura do jogo em `src/mapas/<região>.png` toma o lugar dele (veja `src/mapas/LEIA-ME.md`).
- Mapas das fazendas: `src/data/fazendas.ts`, com o tamanho em ladrilhos. Uma captura em `src/mapas/fazenda-<id>.png` toma o lugar da imagem do pacote.
- Leitor do save (`src/save`): só lê, dentro do navegador, e nunca envia nem altera o arquivo. Foi testado apenas com um save inventado (`saveDeMentira.ts`). Não guarde saves de pessoas no projeto nem nos testes.
- Rotinas valem para o começo do jogo: pouca amizade, sem eventos e sem ônibus.
- Perfeição: pesos e lista de envio vêm do pacote por `scripts/perfeicao.mjs`; textos, ordem e regras de tudo ou nada ficam em `src/data/perfeicao.ts`. Nozes, metas de monstros e frutas-estrela usam as mesmas listas guardadas das páginas delas.
- `useMarcados` com o mesmo nome só pode aparecer uma vez por página: duas cópias não se enxergam.
- Texto que revela a história fica dentro de `Surpresa`.
- `fases[pronta]` é a planta pronta; o que vem depois é a rebrota.
- O robots.txt da stardewvalleywiki.com bloqueia robôs do Claude: não colete dados de lá.
- A arte é da ConcernedApe. A política oficial (vista em 2026-12-24) proíbe usar a arte original em produtos à venda e não trata de site gratuito de fã. Não ponha anúncio, venda ou doação sem permissão, e mantenha o aviso no rodapé e no README.

## Conclusão de tarefas
Rode `npm test` e `npm run build`, confira a tela em computador e celular e relate o que não foi verificado. Quando uma decisão mudar, atualize o documento correspondente na mesma tarefa.
