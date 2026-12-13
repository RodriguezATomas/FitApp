"use client";

import { useSyncExternalStore } from "react";
import {
  readNotificationSupport,
  subscribeToNotificationPermission,
  type NotificationSupport,
} from "../browser-notifications";

// En el servidor no se sabe si el navegador permite avisos: se informa "unknown" hasta hidratar.
export function useNotificationSupport(): NotificationSupport {
  return useSyncExternalStore(
    subscribeToNotificationPermission,
    readNotificationSupport,
    () => "unknown",
  );
}
