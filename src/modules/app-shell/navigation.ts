import { getMessages } from "@/i18n";
import { CALENDAR_PATH } from "@/modules/calendar";
import { PROGRESS_PATH } from "@/modules/progress";
import { EXERCISES_PATH, ROUTINES_PATH } from "@/modules/routines";
import type { NavigationItem } from "./app-shell.types";

// Solo se listan secciones implementadas; cada módulo agrega aquí su entrada.
export function getNavigationItems(): NavigationItem[] {
  const { appShell, calendar, progress, routines } = getMessages();
  return [
    { href: "/dashboard", label: appShell.dashboard },
    { href: ROUTINES_PATH, label: routines.navRoutines },
    { href: EXERCISES_PATH, label: routines.navExercises },
    { href: PROGRESS_PATH, label: progress.navProgress },
    { href: CALENDAR_PATH, label: calendar.navCalendar },
  ];
}
