import conquistas from '../data/mundo/conquistas.json';
import livros from '../data/mundo/livros.json';
import notas from '../data/mundo/notas.json';
import { PECAS } from '../data/museu';
import { CATEGORIAS, somar } from '../data/perfeicao';

/** As listas do site que o save preenche: onde cada uma aparece e como se conta. */
export interface ListaDoSave { lista: string; nome: string; para: string; imagem: string; validos: ReadonlySet<string>; total: number; contar: (s: ReadonlySet<string>) => number }
const outra = (lista: string, nome: string, para: string, imagem: string, ids: string[]): ListaDoSave => ({ lista, nome, para, imagem, validos: new Set(ids), total: ids.length, contar: (s) => s.size });
export const LISTAS: ListaDoSave[] = [
  ...CATEGORIAS.map((c) => ({ lista: c.lista, nome: c.nome, para: `/perfeicao/${c.id}`, imagem: c.imagem, validos: c.validos, total: c.total, contar: (s: ReadonlySet<string>) => somar(c, s) })),
  outra('museu', 'Doações ao museu', '/museu', '/sprites/mundo/casas/museum.png', PECAS.map((p) => p.id)),
  outra('conquistas', 'Conquistas', '/conquistas', '/sprites/mundo/conquistas/0.jpg', conquistas.conquistas.map((c) => c.id)),
  outra('notas', 'Notas secretas', '/notas-secretas', '/sprites/cena/lupa.png', notas.notas.map((n) => String(n.id))),
  outra('livros', 'Livros e itens especiais', '/livros', '/sprites/mundo/livro-perdido.png', [...livros.poderes.map((p) => p.id), ...livros.perdidos.map((_, i) => `perdido-${i + 1}`)]),
];
