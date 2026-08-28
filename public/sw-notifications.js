// Background Service Worker Notification & Schedule Engine for MedLog

let activeReminders = [];
let activeTimeouts = [];

// Helper to clear existing timeouts
function clearExistingTimeouts() {
  activeTimeouts.forEach(t => clearTimeout(t));
  activeTimeouts = [];
}

// Trigger a single notification
function triggerDoseNotification(item) {
  const options = {
    body: item.body,
    icon: '/pwa-icon.svg',
    badge: '/pwa-icon.svg',
    tag: `medlog-dose-${item.id}`,
    vibrate: [400, 200, 400, 200, 600],
    requireInteraction: true,
    data: {
      url: '/',
      medicationName: item.medicationName,
      time: item.time,
      id: item.id,
      timestamp: Date.now(),
    },
    actions: [
      { action: 'open', title: 'Buka MedLog' }
    ]
  };

  self.registration.showNotification(item.title, options).catch(err => {
    console.warn('[SW] showNotification error:', err);
  });
}

// Schedule all upcoming reminders for today
function scheduleReminders(reminders) {
  clearExistingTimeouts();
  activeReminders = Array.isArray(reminders) ? reminders : [];

  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth();
  const currentDate = now.getDate();

  activeReminders.forEach(item => {
    if (!item.time) return;
    const [hoursStr, minutesStr] = item.time.split(':');
    const hours = parseInt(hoursStr, 10);
    const minutes = parseInt(minutesStr, 10);

    const targetDate = new Date(currentYear, currentMonth, currentDate, hours, minutes, 0, 0);
    const delayMs = targetDate.getTime() - Date.now();

    // If schedule is in the future (within 24 hours)
    if (delayMs > 0 && delayMs <= 86400000) {
      console.log(`[SW] Scheduled dose "${item.title}" in ${Math.round(delayMs / 60000)} minutes`);
      const timer = setTimeout(() => {
        triggerDoseNotification(item);
      }, delayMs);
      activeTimeouts.push(timer);
    }
  });
}

// Notification Click Handler (Buka & Fokus Aplikasi dari Layar Kunci)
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

// Web Push Event Handler (Cloud Push from Server / Supabase)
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
    vibrate: [400, 200, 400, 200, 600],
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

// Periodic Background Sync (if supported by browser)
self.addEventListener('periodicsync', (event) => {
  if (event.tag === 'check-med-schedules') {
    const now = new Date();
    const currentHHmm = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    
    activeReminders.forEach(item => {
      if (item.time === currentHHmm) {
        triggerDoseNotification(item);
      }
    });
  }
});

// Background Message Dispatcher from Main App
self.addEventListener('message', (event) => {
  if (!event.data) return;

  if (event.data.type === 'SCHEDULE_REMINDERS') {
    console.log('[SW] Received SCHEDULE_REMINDERS payload with', event.data.reminders?.length, 'items');
    scheduleReminders(event.data.reminders);
  }

  if (event.data.type === 'SHOW_NOTIFICATION') {
    triggerDoseNotification(event.data);
  }
});
