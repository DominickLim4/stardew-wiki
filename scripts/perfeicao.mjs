// Lista de envio, obeliscos e pesos da Perfeição. O resto das listas já existe em gerado.json e em mundo/.
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';

// A ordem decide o grupo: o mesmo item pode aparecer em mais de um arquivo do pacote.
const FONTES = [['crops', 'plantacao'], ['forageables', 'coleta'], ['trees', 'fruta'], ['animals', 'animal'], ['artisan-goods', 'artesanal'], ['minerals', 'material'], ['monster-loot', 'monstro']];
// O pacote guarda estes junto com as coletas, as árvores e as plantas.
const GRUPO = { Clay: 'material', Wood: 'material', Stone: 'material', Hardwood: 'material', Fiber: 'material', 'Battery Pack': 'material', Moss: 'material', Sap: 'material',
  'Nautilus Shell': 'praia', Coral: 'praia', 'Rainbow Shell': 'praia', 'Sea Urchin': 'praia', Roe: 'praia', 'Squid Ink': 'praia',
  'Maple Syrup': 'artesanal', 'Oak Resin': 'artesanal', 'Pine Tar': 'artesanal', 'Mystic Syrup': 'artesanal' };

// Onde a frase automática enganaria.
const ONDE = { 'Cactus Fruit': 'No deserto, ou plantado dentro de casa e na estufa', 'Tea Leaves': 'Arbusto de chá, na última semana da primavera, do verão e do outono' };

export function gerarPerfeicao({ raiz, ler, sprite, slug, presente, estacoesDe, lugarDe, plantacoes, minerais, nomeEstacoes }) {
  const nomes = new Map();
  for (const [arquivo, grupo] of FONTES) (function anda(x) {
    if (!x || typeof x !== 'object') return;
    const id = x.itemId ?? x.id, nome = x.itemName ?? x.item ?? x.name;
    if (id != null && typeof nome === 'string' && !nomes.has(String(id))) nomes.set(String(id), { ingles: nome, grupo });
    Object.values(x).forEach(anda);
  })(ler(arquivo));
  const maiuscula = (t) => t.charAt(0).toUpperCase() + t.slice(1);
  const envio = ler('collections').itemsShipped.map((id) => {
    const achado = nomes.get(id);
    if (!achado) throw new Error(`item de envio sem nome: ${id}`);
    const { ingles } = achado, planta = plantacoes.find((p) => p.ingles === ingles), pedra = minerais.find((m) => m.ingles === ingles), est = estacoesDe.get(ingles);
    const onde = ONDE[ingles] ?? lugarDe[ingles] ?? (pedra ? pedra.fontes.slice(0, 2).join(', ') || 'na fornalha' : planta ? `Plante ${nomeEstacoes(planta.estacoes)}` : null);
    if (!onde) throw new Error(`item de envio sem lugar: ${ingles}`);
    return { id, ...presente(ingles), grupo: GRUPO[ingles] ?? achado.grupo, onde: maiuscula(onde), estacoes: est?.length && est.length < 4 ? est : null };
  });
  const construcoes = ler('buildings').filter((b) => / Obelisk$|^Gold Clock$/.test(b.name)).map((b) => ({
    id: b.id, ingles: b.name, preco: b.buildCost, materiais: b.materials.map((m) => ({ ...presente(m.item), quantidade: m.quantity })), imagem: sprite(b.image, `mundo/perfeicao/${slug(b.name)}.png`),
  }));
  const pesos = Object.fromEntries(ler('perfection').map((p) => [p.id, { peso: p.weight, total: p.count }]));
  writeFileSync(join(raiz, 'src/data/mundo/perfeicao.json'), JSON.stringify({ envio, construcoes, pesos }));
  return { envio: envio.length, construcoes: construcoes.length };
}
