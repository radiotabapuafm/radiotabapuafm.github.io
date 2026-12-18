/* Rádio Tabapuã FM — service worker v28
   - Página: rede primeiro (sempre a versão nova), cache como reserva offline.
   - Arquivos do site (css/js/ícones/manifest): cache primeiro, atualiza em segundo plano.
   - Stream de áudio, versao.json e qualquer endereço de fora: NUNCA guarda em cache. */
const CACHE = "tabapua-v28";
const SHELL = ["./", "./index.html", "./style.css", "./app.js", "./manifest.webmanifest", "./icon-192.png", "./icon-512.png"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  /* Fora do site (stream, fontes etc.), áudio e versao.json: direto na rede, sem cache. */
  if (url.origin !== self.location.origin) return;
  if (req.destination === "audio" || url.pathname.endsWith("versao.json")) return;
  if (req.headers.has("range")) return;

  if (req.mode === "navigate") {
    e.respondWith(
      fetch(req)
        .then((r) => {
          const copy = r.clone();
          caches.open(CACHE).then((c) => c.put("./index.html", copy));
          return r;
        })
        .catch(() => caches.match("./index.html"))
    );
    return;
  }

  e.respondWith(
    caches.match(req).then((cached) => {
      const network = fetch(req)
        .then((r) => {
          if (r.ok) {
            const copy = r.clone();
            caches.open(CACHE).then((c) => c.put(req, copy));
          }
          return r;
        })
        .catch(() => cached);
      return cached || network;
    })
  );
});
