const CACHE_NAME = 'arcknowledge-sksa-2027-v1';
const STATIC_ASSETS = [
  './index.html',
  './manifest.json'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(STATIC_ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;

  const url = new URL(event.request.url);
  if (url.hostname.endsWith('supabase.co')) {
    return;
  }

  if (event.request.mode === 'navigate') {
    event.respondWith(
      fetch(event.request).catch(() =>
        caches.match('./index.html').then((cached) =>
          cached ||
          new Response(
            '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Offline - Arcknowledge</title><style>body{font-family:system-ui,sans-serif;background:#fff;color:#0a0a0a;display:grid;place-items:center;min-height:100vh;margin:0;padding:24px;text-align:center}.box{max-width:420px;border:1px solid #e5e7eb;border-radius:20px;padding:28px}.badge{display:inline-block;background:#B6FF00;color:#0a0a0a;font-weight:700;padding:4px 12px;border-radius:999px;font-size:12px;margin-bottom:12px}button{margin-top:16px;background:#0a0a0a;color:#fff;border:0;padding:12px 20px;border-radius:12px;font-weight:600;cursor:pointer}</style></head><body><div class="box"><span class="badge">OFFLINE MODE</span><h1>You are offline</h1><p>Reconnect to sync with Arcknowledge - Student Kit SA - 2027.</p><button onclick="location.reload()">Retry connection</button></div></body></html>',
            { headers: { 'Content-Type': 'text/html; charset=utf-8' } }
          )
        )
      )
    );
    return;
  }

  event.respondWith(
    caches.match(event.request).then((cached) => {
      if (cached) return cached;
      return fetch(event.request)
        .then((res) => {
          if (res && res.status === 200 && res.type === 'basic') {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
          }
          return res;
        })
        .catch(() => cached);
    })
  );
});