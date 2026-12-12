// Imported by the generated service worker. Shows FCM web push messages.
self.addEventListener('push', (event) => {
  let p = {};
  try {
    p = event.data ? event.data.json() : {};
  } catch {
    p = {};
  }
  const n = p.notification || {};
  const d = p.data || {};
  event.waitUntil(
    self.registration.showNotification(n.title || d.title || 'Oriz', {
      body: n.body || d.body || '',
      icon: '/app/icon.svg',
      data: { url: d.url || '/app/' },
    }),
  );
});
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const url = new URL((event.notification.data && event.notification.data.url) || '/app/', self.location.origin);
  if (url.origin !== self.location.origin) return;
  event.waitUntil(self.clients.openWindow(url.href));
});
