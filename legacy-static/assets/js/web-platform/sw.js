/**
 * Minimal Service Worker for Web Platform Showcase
 * Demonstrates Service Worker registration, lifecycle activation, and safe navigation fallback.
 */
self.addEventListener('install', (event) => {
  event.waitUntil(self.skipWaiting());
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener('fetch', (event) => {
  if (event.request.mode === 'navigate') {
    event.respondWith(
      fetch(event.request).catch(() => new Response('Offline — Web Platform APIs Lab', {
        headers: { 'Content-Type': 'text/plain; charset=utf-8' }
      }))
    );
  }
});
