// Browser Notification Service

export async function requestNotificationPermission(): Promise<NotificationPermission> {
  if (!('Notification' in window)) {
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
  if (!('Notification' in window)) {
    return 'denied';
  }
  return Notification.permission;
}

export function sendMedicationNotification(options: {
  title: string;
  body: string;
  tag?: string;
  medicationName?: string;
}) {
  if (!('Notification' in window) || Notification.permission !== 'granted') {
    return null;
  }

  try {
    const notif = new Notification(options.title, {
      body: options.body,
      icon: '/favicon.ico',
      tag: options.tag || 'med-reminder',
      badge: '/favicon.ico',
      requireInteraction: true,
    });

    notif.onclick = () => {
      window.focus();
      notif.close();
    };

    return notif;
  } catch (e) {
    console.error('Failed to trigger browser notification:', e);
    return null;
  }
}
