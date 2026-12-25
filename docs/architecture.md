# Arquitetura: Stardew Wiki

Descreve o que existe. O que ainda não foi construído aparece marcado como proposta.

## Contexto
- Propósito: guia de Stardew Valley em português, estático.
- Stack: React 19, React Router (modo navegador), Vite, TypeScript, GSAP.
- Entrada: `index.html` → `src/main.tsx` → `src/App.tsx` (rotas). Não há servidor, conta de usuário nem chamada a serviços externos.

## Módulos e dados
- `scripts/`: importa o pacote `stardew-valley-data`, traduz e corrige. Dono de `src/data/gerado.json` e `public/sprites/`.
- `src/data/`: tipos, acesso aos dados e regras puras (`cultivo`, `pesca`, `busca`, `cozinha`, `criacao`, `centro`, `usos`), cobertas por `regras.test.ts`. Não importa nada de interface.
- `src/data/gravacoes.ts`: os 23 tutoriais (textos, roteiro de gravação e página ligada). `videoDe(id)` encontra o arquivo em `src/gravacoes/`.
- `scripts/mundo.mjs` gera `src/data/mundo/*.json`, um arquivo por assunto (vila, gente, missões, notas, livros, conquistas, habilidades, monstros, árvores, museu, ilha, festas), para cada página baixar só o seu. Tipos em `tiposMundo.ts`.
- `src/data/rotina.ts`: escolhe e lê a rotina do dia como o jogo faz. `locais.ts`: prédios, horários e donos. `ilha.ts`: regiões e terreno. `museu.ts`: doações e prêmios. Cobertos por `mundo.test.ts`.
- Perfeição: `scripts/perfeicao.mjs` gera `mundo/perfeicao.json` (lista de envio, obeliscos, pesos). `src/data/tarefas.ts` monta as listas de envio, pesca, amizade, cozinha e fabricação, e diz o que cada página de item marca. `src/data/perfeicao.ts` junta as 11 partes e faz a conta do jogo. Separados para a página de item não baixar nozes e monstros. Cobertos por `perfeicao.test.ts`.
- `scripts/guias.mjs` (nomes em `nomes-equipamentos.mjs`) gera os dados de equipamentos, casamento e fazendas. Textos e regras em `src/data/equipamentos.ts`, `casamento.ts` e `fazendas.ts`, cobertos por `guias.test.ts`.
- `src/save/`: `xml.ts` lê o arquivo e pula os trechos pesados, `ler.ts` monta a leitura, `listas.ts` liga cada parte à lista marcada do site e `juntar.ts` soma ou troca. Não importa interface. As missões não são lidas.
- `src/fazenda/`: planejador e o chão da fazenda. As contas (rega, corvos, custo, encaixe) ficam em `src/data/fazendas.ts`.
- `src/app/`: instalação e uso sem internet. `sem-internet.js` é o modelo do service worker; `vite-sem-internet.ts` lista os arquivos do build e grava `dist/sem-internet.js`.
- `src/data/buscaMundo.ts`: verbetes do mundo, baixados só quando a busca abre.
- `fichas` em `gerado.json`: um cartão por item citado em receita, artesanato, conjunto ou animal, com nome, imagem, onde conseguir e a página dele. Itens sem página própria em outro catálogo ganham `/itens/<id>`.
- `src/nucleo/`: o que vale para o site todo: estação, transição (`Elo`, `useIr`), cursor, carregamento, busca, cabeçalho, progresso do Centro Comunitário e `Licao` (vídeo, animação ou figura).
- `src/cena/`: desenho em canvas: `vale.ts` (abertura) e `licoes.ts` (cenas de como se faz).
- `src/vila/`: mapa da vila, casa aberta com loja e rotina do morador. `src/ilha/`: terreno da ilha em canvas.
- `src/paginas/Comuns.tsx`: moldura (`Folha`), abas (`Guias`), itens citados, revelação (`Surpresa`) e progresso das páginas que não são catálogo.
- Endereços com `#`: `/vila#armazem/loja` abre o prédio e a loja; nas outras páginas o `#` leva ao item (`useAlvo`).
- `src/inicio/`: seções da página inicial. `src/paginas/`: catálogos e páginas de item.
- Dependências: páginas e início usam núcleo, cena e dados; dados não dependem de ninguém.
- Links internos usam `Elo`. Um `img[data-voa]` dentro dele voa até o `[data-pouso]` da página seguinte.
- A posição do canteiro vem do HTML; o canvas mede e desenha embaixo. Mude o CSS, não coordenadas no desenho.

## Falhas e segurança
- Imagem que falha não trava a cena; o carregamento desiste de esperar em 6 s.
- `localStorage` guarda a estação (`stardew-wiki:estacao`) o dia do mapa (`stardew-wiki:dia`), o que foi entregue no Centro Comunitário (`stardew-wiki:centro`) e as listas marcadas (`museu`, `nozes`, `missoes`, `notas`, `livros`, `conquistas`, `frutas-estrela`, `metas`, por `useMarcados`). Também guarda a última leitura do save (`meu-jogo`: fazenda, estação, dia e ano) e um plano por fazenda (`plano:<fazenda>`). Se estiver bloqueado, vale a primavera e nada marcado. Limpar os dados do navegador apaga o progresso.

## Operação
GitHub Pages, em https://dominicklim4.github.io/stardew-wiki/. Cada envio para `main` roda `.github/workflows/publicar.yml`: testes, build e publicação. Se um teste falha, o site no ar não muda.
- O site mora num subendereço. O código continua escrevendo `/sprites/...`; `vite-endereco-base.ts` corrige os caminhos no build quando existe a variável `BASE`. Sem ela, o site é montado para a raiz.
- Cada página fixa sai também como `<rota>.html`, lida das rotas de `App.tsx`. Páginas de item abrem pelo `404.html`: funcionam, mas o servidor responde 404, e buscadores não as guardam.
- O navegador só instala o aplicativo e só abre sem internet com HTTPS, que o GitHub Pages já dá.

## Decisões
- 2026-12-24: dados de pacote aberto em vez de coleta da wiki oficial, que bloqueia robôs do Claude. O pacote tem erros pontuais; as correções ficam no importador.
- 2026-12-24: nomes em português e números conferidos com os arquivos do jogo 1.6 (repositório público `kronosta/stardew-data`), usado só para consulta e não copiado para o projeto. Adotados os nomes oficiais.
- 2026-12-24: sem backend. Rever se houver contas, comentários ou edição pela comunidade.
- 2026-12-24: o mapa da Ilha Gengibre é desenhado pelo site, porque o pacote de dados não traz o mapa dela. As posições das nozes vêm dos identificadores do jogo; só o contorno é aproximado. Rever quando houver capturas do jogo.
- 2026-12-24: service worker escrito à mão, sem biblioteca. O essencial é guardado na primeira visita e as imagens quando a pessoa pede em `/sem-internet` (cerca de 9 MB). As gravações de `src/gravacoes` ficam fora, pelo peso. A versão nova só entra quando a pessoa aceita.
- 2026-12-24: o save é lido no navegador, sem servidor, porque o site não tem backend e o arquivo é pessoal.
