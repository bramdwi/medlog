// Mobile & Desktop System Notification Service (Service Worker & Push API)

export interface ScheduledReminderPayload {
  id: string;
  time: string; // "HH:mm" e.g. "08:00"
  date: string; // "YYYY-MM-DD"
  title: string;
  body: string;
  medicationName: string;
}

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

/**
 * Sends scheduled reminder items to the Background Service Worker
 * so notifications fire on time even if the app tab is inactive or screen is locked.
 */
export async function syncSchedulesToServiceWorker(reminders: ScheduledReminderPayload[]) {
  if (typeof window === 'undefined' || !('serviceWorker' in navigator)) {
    return;
  }

  try {
    const registration = await navigator.serviceWorker.ready;
    
    // Post to active controller
    if (navigator.serviceWorker.controller) {
      navigator.serviceWorker.controller.postMessage({
        type: 'SCHEDULE_REMINDERS',
        reminders,
      });
    }

    // Also post to active registration
    if (registration.active) {
      registration.active.postMessage({
        type: 'SCHEDULE_REMINDERS',
        reminders,
      });
    }

    // Try registering Periodic Background Sync if browser supports it
    if ('periodicSync' in registration) {
      try {
        const status = await (navigator as any).permissions.query({
          name: 'periodic-background-sync',
        });
        if (status.state === 'granted') {
          await (registration as any).periodicSync.register('check-med-schedules', {
            minInterval: 15 * 60 * 1000, // 15 minutes
          });
        }
      } catch {
        // Periodic sync not permitted, fallback to SW timeouts
      }
    }
  } catch (err) {
    console.warn('Failed to sync schedules to service worker:', err);
  }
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
          vibrate: [400, 200, 400, 200, 600],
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
