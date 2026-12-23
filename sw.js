// Frog Triage service worker (PWA scaffold)
//
// A service worker is a small script the browser runs in the background.
// It can save copies of the app's files so Frog Triage still opens when
// you are offline. It only ever touches files from this same site.

// Change this name whenever the app files change, so old copies get cleared.
const CACHE_NAME = 'frog-triage-v3-20261223';

// The core files needed to open the app.
const CORE_FILES = [
  './',
  './index.html',
  './manifest.json',
  './icons/icon-192.png',
  './icons/icon-512.png'
];

// 1. INSTALL: runs once when this service worker is first downloaded.
//    Saves the core files into the cache, then activates straight away.
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(CORE_FILES))
      .then(() => self.skipWaiting())
  );
});

// 2. ACTIVATE: runs when this service worker takes over.
//    Deletes any older caches (from earlier versions), then takes control of open pages.
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((names) => Promise.all(
        names.filter((name) => name !== CACHE_NAME).map((name) => caches.delete(name))
      ))
      .then(() => self.clients.claim())
  );
});

// 3. FETCH: runs every time the page asks for a file or a web address.
self.addEventListener('fetch', (event) => {
  const request = event.request;
  const url = new URL(request.url);

  // Only handle normal GET requests for files on this same site.
  // Calls to other sites (OpenRouter AI, GitHub Gist sync) pass straight
  // through to the network and are never cached or changed.
  if (request.method !== 'GET' || url.origin !== self.location.origin) {
    return;
  }

  const isPage = request.mode === 'navigate' || url.pathname.endsWith('/index.html');

  if (isPage) {
    // Pages: try the internet first (so you get the newest version),
    // and if offline, fall back to the saved copy of index.html.
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response && response.ok) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put('./index.html', copy));
          }
          return response;
        })
        .catch(() => caches.match('./index.html', { ignoreSearch: true }))
    );
  } else {
    // Other same-site files (manifest, icons): use the saved copy if we have one,
    // otherwise download it from the internet.
    event.respondWith(
      caches.match(request).then((cached) => {
        if (cached) return cached;
        return fetch(request).then((response) => {
          if (response && response.ok) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
          }
          return response;
        });
      })
    );
  }
});
