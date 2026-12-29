const CACHE = 'isca-casco-v2'
const COMPARTILHADO = 'isca-compartilhado'
const CASCO = ['./', './index.html', './icone.svg', './manifest.webmanifest']

self.addEventListener('install', (evento) => {
  evento.waitUntil(caches.open(CACHE).then((c) => c.addAll(CASCO)).then(() => self.skipWaiting()))
})

self.addEventListener('activate', (evento) => {
  evento.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE && k !== COMPARTILHADO).map((k) => caches.delete(k)))).then(() => self.clients.claim()))
})

self.addEventListener('fetch', (evento) => {
  const req = evento.request
  const url = new URL(req.url)
  if (req.method === 'POST' && url.searchParams.has('compartilhado')) {
    evento.respondWith((async () => {
      const dados = await req.formData()
      const texto = [dados.get('title'), dados.get('text'), dados.get('url')].filter(Boolean).join('\n').trim()
      const caixa = await caches.open(COMPARTILHADO)
      await caixa.put('./compartilhado', new Response(texto, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } }))
      return Response.redirect('./?compartilhado=1', 303)
    })())
    return
  }
  if (req.method !== 'GET') return
  evento.respondWith((async () => {
    const caixa = await caches.open(CACHE)
    try {
      const rede = await fetch(req)
      if (rede.ok && url.origin === self.location.origin) void caixa.put(req, rede.clone())
      return rede
    } catch {
      return (await caixa.match(req)) || (await caixa.match('./index.html')) || Response.error()
    }
  })())
})
