// Service worker de Che, hagamos: app instalable y uso sin conexión.
// Estrategias:
// - Páginas (navegación): red primero; sin conexión, la última versión guardada (o la portada).
//   Así nunca se sirve una versión vieja si hay red, y offline la app sigue andando (los datos van en el JS).
// - /assets/* (archivos con hash, inmutables): caché primero.
// - Resto del mismo origen (íconos, og.png, manifest): caché y actualización en segundo plano.
// No toca pedidos a otros sitios. Al cambiar VERSION se borran las cachés anteriores.
// v2 (15/12/2026): Albus 2.0 reemplazó las poses con el mismo nombre; se borran las cachés viejas para que nadie vea el Albus anterior.
const VERSION = 'v2';
const PAGES = `pages-${VERSION}`;
const ASSETS = `assets-${VERSION}`;
const STATIC = `static-${VERSION}`;
const SHELL = ['/', '/ideas', '/agenda', '/guardadas'];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(PAGES)
      .then((cache) => cache.addAll(SHELL))
      .catch(() => undefined) // sin red al instalar: se completa en el primer uso
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => !k.endsWith(VERSION)).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

async function networkFirstPage(request) {
  const cache = await caches.open(PAGES);
  try {
    const response = await fetch(request);
    if (response.ok) cache.put(request, response.clone());
    return response;
  } catch {
    return (await cache.match(request, { ignoreSearch: true })) || (await cache.match('/')) || Response.error();
  }
}

async function cacheFirst(request, name) {
  const cache = await caches.open(name);
  const hit = await cache.match(request);
  if (hit) return hit;
  const response = await fetch(request);
  if (response.ok) cache.put(request, response.clone());
  return response;
}

async function staleWhileRevalidate(request) {
  const cache = await caches.open(STATIC);
  const hit = await cache.match(request);
  const fresh = fetch(request)
    .then((response) => {
      if (response.ok) cache.put(request, response.clone());
      return response;
    })
    .catch(() => hit);
  return hit || fresh;
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  // Cuentas del Pasaporche: siempre directo al servidor, nunca una copia guardada en el celular.
  if (url.pathname.startsWith('/api/pasaporche/')) return;
  if (request.mode === 'navigate') return event.respondWith(networkFirstPage(request));
  if (url.pathname.startsWith('/assets/')) return event.respondWith(cacheFirst(request, ASSETS));
  event.respondWith(staleWhileRevalidate(request));
});
