import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { enderecoBase } from './vite-endereco-base';
import { semInternet } from './vite-sem-internet';

/** `BASE=/stardew-wiki/ npm run build` monta o site para morar num subendereço, como no GitHub Pages. */
export default defineConfig({ base: process.env.BASE ?? '/', plugins: [react(), enderecoBase(), semInternet()] });
