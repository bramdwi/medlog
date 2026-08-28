// Mobile & Desktop System Notification Service (Service Worker & Push API)

export async function requestNotificationPermission(): Promise<NotificationPermission> {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'denied';
  }
  try {
    const permission = await Notification.requestPermission();
    return permission;
  } catch {
    return 'denied';
  }
}

export function getNotificationPermission(): NotificationPermission {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'denied';
  }
  return Notification.permission;
}

export async function sendMedicationNotification(options: {
  title: string;
  body: string;
  tag?: string;
  medicationName?: string;
  requireInteraction?: boolean;
}): Promise<boolean> {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return false;
  }

  const permission = Notification.permission;
  if (permission !== 'granted') {
    return false;
  }

  // 1. Mobile Service Worker Notification (Works on Android Lock Screen, iOS PWA Home Screen, and Desktop)
  if ('serviceWorker' in navigator) {
    try {
      const registration = await navigator.serviceWorker.ready;
      if (registration && registration.showNotification) {
        await registration.showNotification(options.title, {
          body: options.body,
          icon: '/pwa-icon.svg',
          badge: '/pwa-icon.svg',
          tag: options.tag || `med-dose-${Date.now()}`,
          vibrate: [300, 100, 300, 100, 400],
          requireInteraction: options.requireInteraction ?? true,
          data: {
            url: '/',
            medicationName: options.medicationName,
            time: new Date().toISOString(),
          },
          actions: [
            { action: 'open', title: 'Buka MedLog' }
          ]
        } as any);
        return true;
      }
    } catch (swErr) {
      console.warn('ServiceWorker showNotification failed, trying browser constructor:', swErr);
    }
  }

  // 2. Fallback for Desktop browsers without active Service Worker
  try {
    const notif = new Notification(options.title, {
      body: options.body,
      icon: '/pwa-icon.svg',
      tag: options.tag || 'med-reminder',
      badge: '/pwa-icon.svg',
      requireInteraction: options.requireInteraction ?? true,
    });

    notif.onclick = () => {
      window.focus();
      notif.close();
    };

    return true;
  } catch (e) {
    console.error('Failed to trigger browser notification:', e);
    return false;
  }
}
