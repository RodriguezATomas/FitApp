import { getMessages } from "@/i18n";
import { ASSISTANT_PATH } from "@/modules/assistant";
import { DEFAULT_AUTHENTICATED_PATH } from "@/modules/auth";
import { CALENDAR_PATH } from "@/modules/calendar";
import { PAPER_ROUTINES_PATH } from "@/modules/paper-routines";
import { ACCOUNT_PATH } from "@/modules/profile";
import { PROGRESS_PATH } from "@/modules/progress";
import { EXERCISES_PATH, ROUTINES_PATH } from "@/modules/routines";
import type { NavigationItem } from "./app-shell.types";

// Solo se listan secciones implementadas; cada módulo agrega aquí su entrada.
export function getNavigationItems(): NavigationItem[] {
  const { appShell, assistant, calendar, paperRoutines, progress, routines } = getMessages();
  return [
    { href: DEFAULT_AUTHENTICATED_PATH, label: appShell.dashboard, icon: "dashboard" },
    { href: ROUTINES_PATH, label: routines.navRoutines, icon: "routines" },
    { href: EXERCISES_PATH, label: routines.navExercises, icon: "dumbbell" },
    { href: PROGRESS_PATH, label: progress.navProgress, icon: "progress" },
    { href: CALENDAR_PATH, label: calendar.navCalendar, icon: "calendar" },
    { href: PAPER_ROUTINES_PATH, label: paperRoutines.navLabel, icon: "image" },
    { href: ASSISTANT_PATH, label: assistant.navLabel, icon: "sparkles" },
  ];
}

export function getAccountNavigationItem(): NavigationItem {
  return { href: ACCOUNT_PATH, label: getMessages().account.navLabel, icon: "user" };
}
