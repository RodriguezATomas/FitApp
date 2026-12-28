import type { IconName } from "@/shared/ui";

export interface NavigationItem {
  href: string;
  label: string;
  icon?: IconName;
}
