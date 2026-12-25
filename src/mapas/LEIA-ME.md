# Mapas da Ilha Gengibre

O site desenha a ilha de forma esquemática. Para trocar por uma captura do jogo, salve a imagem aqui com o nome da região. Ela aparece sozinha.

| Arquivo | Região | Ladrilhos (largura × altura) |
| --- | --- | --- |
| `sul.png` | Cais e praia | 43 × 45 |
| `leste.png` | Selva leste | 35 × 50 |
| `santuario.png` | Santuário | 48 × 40 |
| `sudeste.png` | Enseada dos piratas | 35 × 35 |
| `oeste.png` | Oeste e fazenda | 110 × 90 |
| `norte.png` | Norte e escavação | 70 × 90 |
| `caldeira.png` | Topo do vulcão | 40 × 42 |

Também vale `.webp` ou `.jpg`. A imagem precisa mostrar o mapa inteiro, sem corte: os pinos são colocados pela posição em ladrilhos. Se os pinos ficarem deslocados, confira o tamanho em `src/data/ilha.ts` (os do santuário e da caldeira são estimados).

# Mapas das fazendas

As imagens do pacote são pequenas e ficam borradas de perto. Uma captura do mapa inteiro com um destes nomes toma o lugar delas, na página Fazendas e no planejador.

| Arquivo | Ladrilhos (largura × altura) |
| --- | --- |
| `fazenda-padrao.png` | 80 × 65 |
| `fazenda-rios.png` | 80 × 65 |
| `fazenda-floresta.png` | 80 × 65 |
| `fazenda-colina.png` | 80 × 65 |
| `fazenda-remota.png` | 80 × 65 |
| `fazenda-quatro-cantos.png` | 80 × 80 |
| `fazenda-praia.png` | 110 × 110 |
| `fazenda-prados.png` | 100 × 75 |

Também vale `.webp` ou `.jpg`.
