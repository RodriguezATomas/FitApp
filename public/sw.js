// Service worker mínimo de FitApp: solo abre la app al tocar un aviso. No guarda caché ni datos.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()));

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const requestedUrl = new URL(event.notification.data?.url ?? "/calendar", self.location.origin);
  // Solo se abren rutas de la propia app.
  const targetUrl =
    requestedUrl.origin === self.location.origin
      ? requestedUrl.href
      : `${self.location.origin}/calendar`;
  event.waitUntil(
    (async () => {
      const windows = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
      const existing = windows.find((client) => "focus" in client);
      if (existing) {
        await existing.focus();
        await existing.navigate(targetUrl).catch(() => undefined);
        return;
      }
      await self.clients.openWindow(targetUrl);
    })(),
  );
});
