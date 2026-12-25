import { copyFileSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import type { Plugin } from 'vite';

/**
 * O código e os dados escrevem `/sprites/...`. O Vite só corrige esse caminho no HTML e no CSS,
 * então na montagem para um subendereço ele é corrigido aqui, no programa já gerado.
 */
export function enderecoBase(): Plugin {
  let base = '/', destino = 'dist';
  return {
    name: 'endereco-base', apply: 'build', enforce: 'post',
    configResolved(c) { base = c.base; destino = resolve(c.root, c.build.outDir); },
    renderChunk(codigo) { return base === '/' ? null : { code: codigo.replace(/(["'`])\/(sprites|icones)\//g, (_, aspa, pasta) => `${aspa}${base}${pasta}/`), map: null }; },
    /**
     * O GitHub Pages não tem regra de redirecionamento. Cada página fixa ganha o seu arquivo (`/vila` lê `vila.html`);
     * as de item caem no 404.html, que é o próprio site e abre a página certa.
     */
    closeBundle() {
      const rotas = [...readFileSync(new URL('./src/App.tsx', import.meta.url), 'utf8').matchAll(/path="([a-z-]+)"/g)].map((m) => m[1]!).filter((r) => r !== 'gravacoes');
      for (const nome of ['404', ...rotas]) copyFileSync(join(destino, 'index.html'), join(destino, `${nome}.html`));
    },
  };
}
