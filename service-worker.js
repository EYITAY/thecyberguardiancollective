// Self-destructing Service Worker
// This will clear all caches and unregister itself to resolve stale cache issues.

self.addEventListener('install', event => {
  self.skipWaiting();
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(cacheNames => {
      return Promise.all(
        cacheNames.map(cacheName => {
          console.log('Self-destructing Service Worker: Deleting cache', cacheName);
          return caches.delete(cacheName);
        })
      );
    }).then(() => {
      return self.clients.claim();
    }).then(() => {
      // Unregister itself
      return self.registration.unregister();
    }).then(() => {
      console.log('Self-destructing Service Worker: Successfully unregistered');
    })
  );
});

// Do not intercept fetch events so they go directly to the network
self.addEventListener('fetch', event => {
  return;
});
