// Cordiapp: guarda la app en el teléfono para que abra sin internet.
// Con señal busca la versión nueva (máximo 3 segundos); sin señal usa la guardada.
const CACHE = "cordiapp-v1";
const ARCHIVOS = ["./", "./index.html", "./manifest.json", "./icon-192.png", "./icon-512.png", "./apple-touch-icon.png"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARCHIVOS)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
function conTiempo(p, ms){ return new Promise((ok, mal) => { const t = setTimeout(() => mal(new Error("lento")), ms); p.then(r => { clearTimeout(t); ok(r); }, e => { clearTimeout(t); mal(e); }); }); }
self.addEventListener("fetch", e => {
  const req = e.request;
  if(req.method !== "GET" || new URL(req.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try{
      const r = await conTiempo(fetch(req, { cache: "no-cache" }), 3000);
      if(r && r.ok) cache.put(req.mode === "navigate" ? "./index.html" : req, r.clone());
      return r;
    }catch(err){
      return (await cache.match(req.mode === "navigate" ? "./index.html" : req, { ignoreSearch: true })) || (await cache.match("./index.html")) || Response.error();
    }
  })());
});
