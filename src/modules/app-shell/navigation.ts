import { getMessages } from "@/i18n";
import type { NavigationItem } from "./app-shell.types";

// Solo se listan secciones implementadas; cada módulo agrega aquí su entrada.
export function getNavigationItems(): NavigationItem[] {
  const { appShell } = getMessages();
  return [{ href: "/dashboard", label: appShell.dashboard }];
}
