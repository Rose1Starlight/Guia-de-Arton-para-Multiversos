/* Service worker do Guia de Arton.
   Estratégia: REDE PRIMEIRO. Sempre que há internet, busca a versão mais nova
   do site (revalidando com o servidor), então o que você sobe no GitHub aparece
   no app na próxima vez que ele abrir. Sem internet, usa a cópia guardada.
   Não precisa mudar este arquivo a cada versão do site. */
const CACHE = 'arton-pwa';
/* Scriptorium: fontes, sons e blocos (chunks) têm nome fixo/hash, então ficam em cache-primeiro
   (sem ir à rede toda vez). Se editar algum arquivo dentro de scriptorium/fonts|sounds|chunks, suba o número abaixo. */
const CACHE_SC = 'arton-scriptorium-v3';
const SC_ESTATICO = /\/scriptorium\/(fonts|sounds|chunks)\//;

self.addEventListener('install', () => self.skipWaiting());

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(ks => Promise.all(ks.filter(k => k !== CACHE && k !== CACHE_SC).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;           // Supabase, YouTube, Spotify, Worker etc. passam direto
  if (url.pathname.endsWith('/version.json')) return;    // aviso de atualização: sempre direto da rede
  if (req.headers.has('range')) return;                 // áudio/vídeo com Range passam direto

  if (SC_ESTATICO.test(url.pathname)) {
    e.respondWith((async () => {
      const cache = await caches.open(CACHE_SC);
      const hit = await cache.match(req);
      if (hit) return hit;
      const res = await fetch(req, { cache: 'reload' });
      if (res && res.ok) cache.put(req, res.clone());
      return res;
    })());
    return;
  }

  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const res = await fetch(req, { cache: 'no-cache' });  // revalida com o servidor
      if (res && res.ok) cache.put(req, res.clone());
      return res;
    } catch (err) {
      const hit = await cache.match(req, { ignoreSearch: false }) ||
                  (req.mode === 'navigate' ? await cache.match('./') || await cache.match('index.html') : null);
      if (hit) return hit;
      throw err;
    }
  })());
});
