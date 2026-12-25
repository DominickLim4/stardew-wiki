/* Guarda o site no aparelho. A lista e a versão são preenchidas na montagem, por vite-sem-internet.ts. */
const CASCA = __CASCA__, IMAGENS = __IMAGENS__, VERSAO = '__VERSAO__', BASE = '__BASE__';
const CAIXA = `casca-${VERSAO}`, FOTOS = 'imagens';
/** Cada imagem é guardada com a marca do conteúdo: se ela mudar no site, a cópia velha deixa de valer. */
const chave = (caminho) => `${caminho}?${IMAGENS[caminho][0]}`;

self.addEventListener('install', (e) => {
  // O programa inteiro entra já na instalação. As imagens entram ao serem vistas ou quando a pessoa pede tudo.
  e.waitUntil(caches.open(CAIXA).then((c) => c.addAll(CASCA.map((u) => new Request(u, { cache: 'reload' })))));
});
self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    for (const nome of await caches.keys()) if (nome.startsWith('casca-') && nome !== CAIXA) await caches.delete(nome);
    const fotos = await caches.open(FOTOS), valem = new Set(Object.keys(IMAGENS).map(chave));
    for (const r of await fotos.keys()) { const u = new URL(r.url); if (!valem.has(u.pathname + u.search)) await fotos.delete(r); }
    await self.clients.claim();
  })());
});

async function imagem(caminho, pedido) {
  const fotos = await caches.open(FOTOS), k = chave(caminho), tem = await fotos.match(k);
  if (tem) return tem;
  const r = await fetch(pedido);
  if (r.ok && r.status === 200) await fotos.put(k, r.clone()).catch(() => { /* aparelho sem espaço: segue pela rede */ });
  return r;
}
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== self.location.origin) return;
  const caminho = decodeURIComponent(u.pathname);
  if (IMAGENS[caminho]) e.respondWith(imagem(caminho, e.request));
  else if (e.request.mode === 'navigate' && !/\.\w+$/.test(caminho)) e.respondWith(caches.open(CAIXA).then((c) => c.match(BASE)).then((r) => r ?? fetch(e.request)));
  else if (CASCA.includes(caminho)) e.respondWith(caches.open(CAIXA).then((c) => c.match(caminho)).then((r) => r ?? fetch(e.request)));
});

async function situacao() {
  const fotos = await caches.open(FOTOS), tem = new Set((await fotos.keys()).map((r) => { const u = new URL(r.url); return u.pathname + u.search; }));
  const faltam = Object.keys(IMAGENS).filter((i) => !tem.has(chave(i))), soma = (l) => l.reduce((n, i) => n + IMAGENS[i][1], 0);
  return { faltam, total: soma(Object.keys(IMAGENS)), falta: soma(faltam) };
}
async function baixarTudo(avisar) {
  const { faltam, total, falta } = await situacao(), fotos = await caches.open(FOTOS);
  let resta = falta, erros = 0;
  const fila = [...faltam];
  await Promise.all(Array.from({ length: 8 }, async () => {
    for (let i = fila.pop(); i; i = fila.pop()) {
      try { const r = await fetch(i, { cache: 'no-cache' }); if (!r.ok) throw new Error(String(r.status)); await fotos.put(chave(i), r); resta -= IMAGENS[i][1]; } catch { if (++erros > 12) fila.length = 0; }
      avisar({ total, falta: resta, baixando: true });
    }
  }));
  avisar({ total, falta: resta, baixando: false, erro: resta > 0 });
}
self.addEventListener('message', (e) => {
  const porta = e.ports[0];
  if (e.data === 'trocar') void self.skipWaiting();
  if (e.data === 'situacao') e.waitUntil(situacao().then(({ total, falta }) => porta.postMessage({ total, falta, baixando: false })));
  if (e.data === 'baixar') e.waitUntil(baixarTudo((x) => porta.postMessage(x)));
});
