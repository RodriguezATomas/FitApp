"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { classNames } from "@/shared/lib/class-names";
import { Icon } from "@/shared/ui";
import type { NavigationItem } from "../app-shell.types";

export function NavLinks({
  items,
  orientation,
}: {
  items: NavigationItem[];
  orientation: "row" | "column";
}) {
  const pathname = usePathname();
  return (
    <ul className={orientation === "row" ? "flex flex-wrap gap-1" : "flex flex-col gap-1"}>
      {items.map((item) => {
        const isCurrent = pathname === item.href || pathname.startsWith(`${item.href}/`);
        return (
          <li key={item.href}>
            <Link
              href={item.href}
              aria-current={isCurrent ? "page" : undefined}
              className={classNames(
                "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                isCurrent
                  ? "bg-primary text-primary-foreground font-semibold"
                  : "text-muted hover:bg-surface-raised hover:text-foreground",
              )}
            >
              {item.icon && <Icon name={item.icon} />}
              {item.label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
