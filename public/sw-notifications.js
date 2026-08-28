// Background Service Worker Notification Handler for MedLog

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const targetUrl = event.notification.data?.url || '/';

  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      for (const client of clientList) {
        if (client.url.includes(self.location.origin) && 'focus' in client) {
          return client.focus();
        }
      }
      if (self.clients.openWindow) {
        return self.clients.openWindow(targetUrl);
      }
    })
  );
});

self.addEventListener('push', (event) => {
  let data = {
    title: 'Waktunya Minum Obat - MedLog',
    body: 'Jadwal minum obat Anda telah tiba. Buka MedLog untuk konfirmasi dosis.',
  };

  try {
    if (event.data) {
      data = event.data.json();
    }
  } catch (e) {
    if (event.data) {
      data.body = event.data.text();
    }
  }

  const options = {
    body: data.body,
    icon: '/pwa-icon.svg',
    badge: '/pwa-icon.svg',
    tag: data.tag || `med-push-${Date.now()}`,
    vibrate: [300, 100, 300, 100, 400],
    requireInteraction: true,
    data: {
      url: '/',
      timestamp: Date.now(),
    },
    actions: [
      { action: 'open', title: 'Buka MedLog' }
    ]
  };

  event.waitUntil(
    self.registration.showNotification(data.title, options)
  );
});

// Periodic Sync / Background Message Handler
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SHOW_NOTIFICATION') {
    const { title, body, tag, medicationName } = event.data;
    self.registration.showNotification(title, {
      body,
      icon: '/pwa-icon.svg',
      badge: '/pwa-icon.svg',
      tag: tag || `med-dose-${Date.now()}`,
      vibrate: [300, 100, 300, 100, 400],
      requireInteraction: true,
      data: {
        url: '/',
        medicationName,
      },
    });
  }
});
