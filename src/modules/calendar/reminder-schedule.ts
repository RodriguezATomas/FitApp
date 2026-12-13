import { z } from "@/shared/validation";
import type { ActiveReminder } from "./calendar.types";

// La respuesta de la API se valida igual que cualquier dato externo antes de mostrarla.
export const activeRemindersResponseSchema = z.object({
  reminders: z.array(
    z.object({
      eventId: z.uuid(),
      title: z.string(),
      startsAt: z.iso.datetime({ offset: true }),
      endsAt: z.iso.datetime({ offset: true }),
      remindAt: z.iso.datetime({ offset: true }),
    }),
  ),
});

// La clave incluye la hora del aviso: si el evento cambia de horario, el aviso nuevo se muestra.
export function getReminderKey(reminder: ActiveReminder): string {
  return `${reminder.eventId}:${Date.parse(reminder.remindAt)}`;
}

export function getDueReminders(reminders: ActiveReminder[], nowMs: number): ActiveReminder[] {
  return reminders.filter(
    (reminder) => Date.parse(reminder.remindAt) <= nowMs && Date.parse(reminder.endsAt) > nowMs,
  );
}

// Próximo momento en que cambia la lista visible: un aviso que llega o un evento que termina.
export function getNextReminderChangeMs(reminders: ActiveReminder[], nowMs: number): number | null {
  const upcoming = reminders
    .flatMap((reminder) => [Date.parse(reminder.remindAt), Date.parse(reminder.endsAt)])
    .filter((instantMs) => instantMs > nowMs);
  return upcoming.length > 0 ? Math.min(...upcoming) : null;
}

export function selectNewReminders(
  dueReminders: ActiveReminder[],
  notifiedKeys: readonly string[],
): ActiveReminder[] {
  const notified = new Set(notifiedKeys);
  return dueReminders.filter((reminder) => !notified.has(getReminderKey(reminder)));
}

export function appendNotifiedKeys(
  previousKeys: readonly string[],
  addedKeys: readonly string[],
  maxEntries: number,
): string[] {
  const merged = [...previousKeys.filter((key) => !addedKeys.includes(key)), ...addedKeys];
  return merged.slice(-maxEntries);
}
