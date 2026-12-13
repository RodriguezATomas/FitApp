"use client";

import { useState } from "react";
import { getMessages } from "@/i18n";
import { Button } from "@/shared/ui";
import { requestNotificationPermission } from "../browser-notifications";
import { useNotificationSupport } from "./use-notification-support";

export function BrowserNotificationControl() {
  const { calendar } = getMessages();
  const support = useNotificationSupport();
  const [isRequesting, setIsRequesting] = useState(false);

  async function handleEnable() {
    setIsRequesting(true);
    try {
      await requestNotificationPermission();
    } finally {
      setIsRequesting(false);
    }
  }

  if (support === "unknown") return null;
  const statusText = {
    unsupported: calendar.notificationsUnsupported,
    default: calendar.notificationsDefault,
    granted: calendar.notificationsGranted,
    denied: calendar.notificationsDenied,
  }[support];

  return (
    <div className="space-y-2 text-sm">
      <p role="status">{statusText}</p>
      {support === "default" && (
        <Button variant="secondary" onClick={handleEnable} disabled={isRequesting}>
          {calendar.notificationsEnable}
        </Button>
      )}
      {support !== "unsupported" && (
        <p className="text-muted">{calendar.notificationsLimitation}</p>
      )}
    </div>
  );
}
