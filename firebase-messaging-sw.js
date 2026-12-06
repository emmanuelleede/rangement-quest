importScripts('https://www.gstatic.com/firebasejs/10.14.1/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/10.14.1/firebase-messaging-compat.js');

// =========================================================================
// 1. CONFIGURATION FIREBASE MESSAGING (NOTIFICATIONS PUSH)
// =========================================================================
firebase.initializeApp({
  apiKey: "AIzaSyAjtfR02H34qd6kbUrn5IZq4tzvPHBNbx8",
  authDomain: "entre-nous-19270.firebaseapp.com",
  projectId: "entre-nous-19270",
  storageBucket: "entre-nous-19270.firebasestorage.app",
  messagingSenderId: "407829557584",
  appId: "1:407829557584:web:c12582b70e8a3f8d86bc55"
});

const messaging = firebase.messaging();

messaging.onBackgroundMessage((payload) => {
  const notif = payload.notification || {};
  const data = payload.data || {};

  const title = notif.title || data.title || 'Rangement Quest';
  const body = notif.body || data.body || '';

  const options = {
    body,
    icon: './icons/icon-192.png',
    badge: './icons/icon-192.png',
    tag: data.tag || 'rangement-quest-reminder',
    data: {
      url: data.url || './'
    }
  };

  self.registration.showNotification(title, options);
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const targetUrl = (event.notification.data && event.notification.data.url) || './';

  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      for (const client of clientList) {
        if ('focus' in client) {
          return client.focus();
        }
      }
      if (clients.openWindow) {
        return clients.openWindow(targetUrl);
      }
    })
  );
});

// =========================================================================
// 2. CACHE PWA & MODE HORS-LIGNE (FUSION DE SW.JS)
// =========================================================================
const CACHE_NAME = 'rangement-quest-unified-v2';
const STATIC_ASSETS = [
  './manifest.webmanifest',
  './icons/icon-192.png',
  './icons/icon-512.png'
];

self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(STATIC_ASSETS)).catch(() => {})
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  // Ne jamais intercepter les appels API Google / Firebase
  if (req.url.includes('googleapis.com') || req.url.includes('gstatic.com')) {
    return;
  }

  // Page HTML : toujours chercher la version fraîche sur GitHub en priorité
  if (req.mode === 'navigate' || req.url.endsWith('index.html') || req.url.endsWith('/')) {
    event.respondWith(
      fetch(req)
        .then((res) => {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
          return res;
        })
        .catch(() => caches.match(req))
    );
    return;
  }

  // Icônes et ressources locales : cache d'abord, réseau en secours
  event.respondWith(
    caches.match(req).then((cached) => cached || fetch(req))
  );
});
