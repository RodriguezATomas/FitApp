import {
  NOTIFIED_REMINDERS_MAX_ENTRIES,
  NOTIFIED_REMINDERS_STORAGE_KEY,
  SERVICE_WORKER_PATH,
} from "./constants";
import { appendNotifiedKeys } from "./reminder-schedule";

export type NotificationSupport = "unknown" | "unsupported" | NotificationPermission;

interface ReminderNotification {
  title: string;
  body: string;
  tag: string;
  url: string;
}

const permissionListeners = new Set<() => void>();

function isNotificationApiAvailable(): boolean {
  return typeof window !== "undefined" && "Notification" in window;
}

export function readNotificationSupport(): NotificationSupport {
  return isNotificationApiAvailable() ? Notification.permission : "unsupported";
}

export function subscribeToNotificationPermission(onChange: () => void): () => void {
  permissionListeners.add(onChange);
  let permissionStatus: PermissionStatus | undefined;
  navigator.permissions
    ?.query({ name: "notifications" })
    .then((status) => {
      permissionStatus = status;
      status.addEventListener("change", onChange);
    })
    .catch(() => undefined);
  return () => {
    permissionListeners.delete(onChange);
    permissionStatus?.removeEventListener("change", onChange);
  };
}

// El service worker solo abre FitApp al tocar un aviso; en Android es la única forma de mostrarlo.
export async function registerReminderServiceWorker(): Promise<ServiceWorkerRegistration | null> {
  if (!("serviceWorker" in navigator)) return null;
  try {
    return await navigator.serviceWorker.register(SERVICE_WORKER_PATH);
  } catch {
    return null;
  }
}

// Se llama solo desde un clic de la persona: los navegadores bloquean pedidos de permiso automáticos.
export async function requestNotificationPermission(): Promise<NotificationSupport> {
  if (!isNotificationApiAvailable()) return "unsupported";
  const permission = await Notification.requestPermission();
  if (permission === "granted") await registerReminderServiceWorker();
  permissionListeners.forEach((listener) => listener());
  return permission;
}

// La etiqueta (tag) hace que el navegador reemplace un aviso repetido en vez de duplicarlo.
export async function showReminderNotification(notification: ReminderNotification) {
  if (readNotificationSupport() !== "granted") return false;
  const options = {
    body: notification.body,
    tag: notification.tag,
    data: { url: notification.url },
  };
  try {
    const registration = await registerReminderServiceWorker();
    if (registration) {
      await registration.showNotification(notification.title, options);
      return true;
    }
    const fallback = new Notification(notification.title, options);
    fallback.onclick = () => {
      window.focus();
      window.location.assign(notification.url);
    };
    return true;
  } catch {
    return false;
  }
}

export function readNotifiedKeys(): string[] {
  try {
    const stored: unknown = JSON.parse(
      localStorage.getItem(NOTIFIED_REMINDERS_STORAGE_KEY) ?? "[]",
    );
    return Array.isArray(stored) ? stored.filter((key) => typeof key === "string") : [];
  } catch {
    return [];
  }
}

export function rememberNotifiedKeys(keys: string[]): void {
  try {
    const merged = appendNotifiedKeys(readNotifiedKeys(), keys, NOTIFIED_REMINDERS_MAX_ENTRIES);
    localStorage.setItem(NOTIFIED_REMINDERS_STORAGE_KEY, JSON.stringify(merged));
  } catch {
    // Sin almacenamiento local (modo privado estricto) solo se pierde la deduplicación entre recargas.
  }
}
