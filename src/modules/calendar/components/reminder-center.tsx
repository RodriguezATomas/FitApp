"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useMemo, useState, useTransition } from "react";
import { getMessages } from "@/i18n";
import { getTodayInTimeZone } from "@/shared/lib/dates";
import { Button } from "@/shared/ui";
import { acknowledgeReminderAction } from "../actions/calendar-event.actions";
import {
  readNotifiedKeys,
  rememberNotifiedKeys,
  showReminderNotification,
} from "../browser-notifications";
import { formatStartMoment } from "../calendar-format";
import type { ActiveReminder } from "../calendar.types";
import { REMINDER_MAX_TIMER_MS, REMINDER_POLL_INTERVAL_MS, REMINDERS_API_PATH } from "../constants";
import {
  activeRemindersResponseSchema,
  getDueReminders,
  getNextReminderChangeMs,
  getReminderKey,
  selectNewReminders,
} from "../reminder-schedule";
import { eventDetailPath } from "../routes";

const TITLE_ID = "reminders-title";
const MAIN_CONTENT_ID = "main-content";

// Sin conexión devuelve null: se conserva la lista anterior y se reintenta en la próxima consulta.
async function fetchActiveReminders(): Promise<ActiveReminder[] | null> {
  try {
    const response = await fetch(REMINDERS_API_PATH, { cache: "no-store" });
    if (!response.ok) return null;
    const parsed = activeRemindersResponseSchema.safeParse(await response.json());
    return parsed.success ? parsed.data.reminders : null;
  } catch {
    return null;
  }
}

export function ReminderCenter({
  timeZone,
  reminders: serverReminders,
}: {
  timeZone: string;
  reminders: ActiveReminder[];
}) {
  const { calendar } = getMessages();
  const pathname = usePathname();
  const [reminders, setReminders] = useState(serverReminders);
  const [receivedServerReminders, setReceivedServerReminders] = useState(serverReminders);
  const [nowMs, setNowMs] = useState<number | null>(null);
  const [hiddenEventIds, setHiddenEventIds] = useState<ReadonlySet<string>>(new Set());
  const [statusMessage, setStatusMessage] = useState("");
  const [, startTransition] = useTransition();

  // Cuando una acción revalida la página, el servidor manda la lista actualizada (por ejemplo, al cancelar un evento).
  if (serverReminders !== receivedServerReminders) {
    setReceivedServerReminders(serverReminders);
    setReminders(serverReminders);
  }

  const applyReminders = useCallback((result: ActiveReminder[] | null) => {
    if (result) setReminders(result);
    setNowMs(Date.now());
  }, []);

  // Se consulta al navegar entre secciones, cada pocos minutos y al volver a la pestaña.
  useEffect(() => {
    let isActive = true;
    void fetchActiveReminders().then((result) => {
      if (isActive) applyReminders(result);
    });
    return () => {
      isActive = false;
    };
  }, [pathname, applyReminders]);

  useEffect(() => {
    const pollId = window.setInterval(() => {
      if (document.visibilityState === "visible") void fetchActiveReminders().then(applyReminders);
    }, REMINDER_POLL_INTERVAL_MS);
    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") void fetchActiveReminders().then(applyReminders);
    };
    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => {
      window.clearInterval(pollId);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [applyReminders]);

  useEffect(() => {
    if (nowMs === null) return;
    const nextChangeMs = getNextReminderChangeMs(reminders, nowMs);
    const delay = Math.min(
      nextChangeMs === null ? REMINDER_MAX_TIMER_MS : nextChangeMs - nowMs,
      REMINDER_MAX_TIMER_MS,
    );
    const timeoutId = window.setTimeout(() => setNowMs(Date.now()), Math.max(delay, 0));
    return () => window.clearTimeout(timeoutId);
  }, [reminders, nowMs]);

  const dueReminders = useMemo(
    () =>
      nowMs === null
        ? []
        : getDueReminders(reminders, nowMs).filter(
            (reminder) => !hiddenEventIds.has(reminder.eventId),
          ),
    [reminders, nowMs, hiddenEventIds],
  );

  // Cada aviso del navegador se muestra una sola vez por dispositivo, aunque haya varias pestañas abiertas.
  useEffect(() => {
    if (nowMs === null) return;
    const newReminders = selectNewReminders(dueReminders, readNotifiedKeys());
    if (newReminders.length === 0) return;
    rememberNotifiedKeys(newReminders.map(getReminderKey));
    const today = getTodayInTimeZone(timeZone, new Date(nowMs));
    newReminders.forEach((reminder) => {
      void showReminderNotification({
        title: reminder.title,
        body: calendar.notificationBody(formatStartMoment(reminder.startsAt, timeZone, today)),
        tag: getReminderKey(reminder),
        url: eventDetailPath(reminder.eventId),
      });
    });
  }, [dueReminders, nowMs, timeZone, calendar]);

  function handleAcknowledge(eventId: string) {
    setHiddenEventIds((current) => new Set(current).add(eventId));
    setStatusMessage(calendar.reminderAcknowledged);
    document.getElementById(MAIN_CONTENT_ID)?.focus();
    startTransition(async () => {
      const result = await acknowledgeReminderAction(eventId);
      if (result.ok) return;
      setHiddenEventIds((current) => {
        const next = new Set(current);
        next.delete(eventId);
        return next;
      });
      setStatusMessage(calendar.reminderAcknowledgeFailed);
    });
  }

  const today = nowMs === null ? null : getTodayInTimeZone(timeZone, new Date(nowMs));
  return (
    <>
      <p role="status" className="sr-only">
        {statusMessage}
      </p>
      <div aria-live="polite">
        {today !== null && dueReminders.length > 0 && (
          <section
            aria-labelledby={TITLE_ID}
            className="mb-6 rounded-xl border border-amber-300 bg-amber-50 p-4 text-amber-950 dark:border-amber-800 dark:bg-amber-950 dark:text-amber-100"
          >
            <h2 id={TITLE_ID} className="font-semibold">
              {calendar.remindersTitle}
            </h2>
            <ul className="mt-2 space-y-3">
              {dueReminders.map((reminder) => {
                const moment = formatStartMoment(reminder.startsAt, timeZone, today);
                const hasStarted = nowMs !== null && Date.parse(reminder.startsAt) <= nowMs;
                return (
                  <li
                    key={getReminderKey(reminder)}
                    className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <p>
                      <span className="font-medium">{reminder.title}</span>{" "}
                      <span>
                        {hasStarted
                          ? calendar.reminderStartedAt(moment)
                          : calendar.reminderStartsAt(moment)}
                      </span>
                    </p>
                    <div className="flex flex-wrap gap-2">
                      <Link
                        href={eventDetailPath(reminder.eventId)}
                        className="inline-flex min-h-11 items-center rounded-lg px-3 text-sm font-semibold underline"
                      >
                        {calendar.viewEvent}
                      </Link>
                      <Button
                        variant="secondary"
                        aria-label={calendar.acknowledgeReminderLabel(reminder.title)}
                        onClick={() => handleAcknowledge(reminder.eventId)}
                      >
                        {calendar.acknowledgeReminder}
                      </Button>
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>
        )}
      </div>
    </>
  );
}
