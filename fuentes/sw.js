// Service worker de la página: guarda todo la primera vez y después abre sin internet.
// construir.ts pone la versión. Una versión nueva se baja de fondo y se ve la próxima vez que se abre.
const CACHE = 'fx2-@VERSION@',
  ARCHIVOS = ['./', 'manifest.webmanifest', 'icono.png', 'icono_180.png', 'icono_cuadrado.svg'];
self.addEventListener('install', e =>
  e.waitUntil(
    caches
      .open(CACHE)
      .then(c => c.addAll(ARCHIVOS.map(a => new Request(a, { cache: 'reload' }))))
      .then(() => self.skipWaiting()),
  ),
);
self.addEventListener('activate', e =>
  e.waitUntil(
    caches
      .keys()
      .then(k => Promise.all(k.filter(n => n.startsWith('fx2-') && n !== CACHE).map(n => caches.delete(n))))
      .then(() => self.clients.claim()),
  ),
);
self.addEventListener('fetch', e => {
  if (e.request.method === 'GET')
    e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(r => r || fetch(e.request)));
});
