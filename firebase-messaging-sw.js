importScripts('https://www.gstatic.com/firebasejs/10.14.1/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/10.14.1/firebase-messaging-compat.js');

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
