import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, relative, resolve, sep } from 'node:path';
import type { Plugin } from 'vite';

const VIDEO = /\.(mp4|webm|mov|gif)$/i, IMAGEM = /\.(png|webp|jpe?g|svg)$/i;
/** Alfabetos que o site não usa: o navegador só os baixaria por acaso. */
const FORA = /(cyrillic|hebrew|greek|vietnamese).*\.woff2?$/i;
const marca = (b: Buffer | string) => createHash('sha256').update(b).digest('hex').slice(0, 10);

/** Escreve dist/sem-internet.js com a lista exata do que saiu na montagem. No `npm run dev` ele não existe. */
export function semInternet(): Plugin {
  let destino = 'dist', base = '/';
  return {
    name: 'sem-internet', apply: 'build',
    configResolved(c) { destino = resolve(c.root, c.build.outDir); base = c.base; },
    closeBundle() {
      const casca = [base], imagens: Record<string, [string, number]> = {}, marcas = [marca(readFileSync(join(destino, 'index.html')))];
      for (const f of readdirSync(destino, { recursive: true, withFileTypes: true })) {
        if (!f.isFile()) continue;
        const arquivo = join(f.parentPath, f.name), nome = relative(destino, arquivo).split(sep).join('/'), url = base + nome;
        if (nome === 'sem-internet.js' || nome.endsWith('.html') || url.endsWith('.md') || VIDEO.test(url) || FORA.test(url) || f.name.startsWith('.')) continue;
        const b = readFileSync(arquivo);
        if (IMAGEM.test(url) && nome.startsWith('sprites/')) imagens[url] = [marca(b), b.length]; else { casca.push(url); marcas.push(url + marca(b)); }
      }
      const modelo = readFileSync(new URL('./src/app/sem-internet.js', import.meta.url), 'utf8');
      const versao = marca(modelo + marcas.sort().join() + JSON.stringify(imagens));
      writeFileSync(join(destino, 'sem-internet.js'), modelo.replace('__CASCA__', () => JSON.stringify(casca.sort())).replace('__IMAGENS__', () => JSON.stringify(imagens)).replace('__VERSAO__', versao).replace('__BASE__', base));
    },
  };
}
