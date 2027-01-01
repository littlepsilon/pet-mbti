/* Pet MBTI Versioned Service Worker: Cache-First for ONNX/WASM, SWR for app shell & portraits. */

const SHELL_CACHE = 'pet-mbti-shell-v1.9.0';
const MODEL_CACHE = 'pet-mbti-models-v1.9.0';
const ACTIVE_CACHES = [SHELL_CACHE, MODEL_CACHE];

const MBTI_CODES = [
  'INTJ', 'INTP', 'ENTJ', 'ENTP',
  'INFJ', 'INFP', 'ENFJ', 'ENFP',
  'ISTJ', 'ISFJ', 'ESTJ', 'ESFJ',
  'ISTP', 'ISFP', 'ESTP', 'ESFP',
];

const SHELL_PRECACHE_URLS = [
  './',
  './index.html',
  './404.html',
  './manifest.webmanifest',
  './asset-manifest.json',
  './assets/icon-pet-mbti.svg',
  './assets/bg-pet-pattern.svg',
  './assets/hero-pet-backdrop.svg',
  './css/style.css',
  './js/app.js',
  './js/avatars.js',
  './js/card_export.js',
  './js/dom_utils.js',
  './js/i18n.js',
  './js/insights_panel.js',
  './js/onnx_engine.js',
  './js/runtime_cache.js',
  './js/sensory_fx.js',
  './data/benchmarks.json',
  './data/fortunes_16types.json',
  './data/pets_index.json',
  ...MBTI_CODES.map((code) => `./assets/mbti/${code}.jpg`),
];

const MODEL_PRECACHE_URLS = [
  './models/manifest.json',
  './models/pet_matcher_ranker.onnx',
];

function isModelAsset(pathname) {
  return (
    pathname.endsWith('.onnx') ||
    pathname.endsWith('.wasm') ||
    pathname.endsWith('/models/manifest.json') ||
    pathname === 'models/manifest.json'
  );
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    Promise.all([
      caches.open(SHELL_CACHE).then((cache) =>
        Promise.allSettled(
          SHELL_PRECACHE_URLS.map((url) =>
            cache.add(new Request(url, { cache: 'reload' })).catch(() => null)
          )
        )
      ),
      caches.open(MODEL_CACHE).then((cache) =>
        Promise.allSettled(
          MODEL_PRECACHE_URLS.map((url) =>
            cache.add(new Request(url, { cache: 'reload' })).catch(() => null)
          )
        )
      ),
    ]).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => !ACTIVE_CACHES.includes(key))
            .map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

async function cacheFirst(request, cacheName) {
  const cache = await caches.open(cacheName);
  const cached = await cache.match(request);
  if (cached) return cached;
  try {
    const response = await fetch(request);
    if (response && (response.ok || response.type === 'opaque')) {
      cache.put(request, response.clone()).catch(() => {});
    }
    return response;
  } catch (_) {
    return new Response('Offline — cached model asset unavailable', {
      status: 503,
      headers: { 'Content-Type': 'text/plain; charset=utf-8' },
    });
  }
}

async function staleWhileRevalidate(request, cacheName) {
  const cache = await caches.open(cacheName);
  const cached = await cache.match(request);
  const networkPromise = fetch(request)
    .then((response) => {
      if (response && response.ok) {
        cache.put(request, response.clone()).catch(() => {});
      }
      return response;
    })
    .catch(() => null);

  if (cached) return cached;
  const fresh = await networkPromise;
  if (fresh) return fresh;

  if (request.mode === 'navigate') {
    const fallback = (await cache.match('./index.html')) || (await cache.match('./'));
    if (fallback) return fallback;
  }

  return new Response('Offline — cached asset unavailable', {
    status: 503,
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) {
    return;
  }

  if (isModelAsset(url.pathname)) {
    event.respondWith(cacheFirst(request, MODEL_CACHE));
    return;
  }

  event.respondWith(staleWhileRevalidate(request, SHELL_CACHE));
});

self.addEventListener('message', (event) => {
  const data = event.data || {};
  const port = event.ports && event.ports[0];

  if (data.type === 'PET_MBTI_CLEAR_CACHES') {
    event.waitUntil(
      caches.keys().then(async (keys) => {
        await Promise.all(keys.map((key) => caches.delete(key)));
        if (port) port.postMessage({ ok: true, cleared: keys.length });
      })
    );
    return;
  }

  if (data.type === 'PET_MBTI_CACHE_STATUS') {
    event.waitUntil(
      (async () => {
        const shellCache = await caches.open(SHELL_CACHE);
        const modelCache = await caches.open(MODEL_CACHE);
        const [shellKeys, modelKeys] = await Promise.all([
          shellCache.keys(),
          modelCache.keys(),
        ]);
        if (port) {
          port.postMessage({
            ok: true,
            shellCache: SHELL_CACHE,
            modelCache: MODEL_CACHE,
            shellEntries: shellKeys.length,
            modelEntries: modelKeys.length,
          });
        }
      })()
    );
  }
});
