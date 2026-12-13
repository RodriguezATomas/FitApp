"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { classNames } from "@/shared/lib/class-names";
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
                "block rounded-lg px-3 py-2 text-sm font-medium",
                isCurrent
                  ? "bg-primary text-primary-foreground"
                  : "text-foreground hover:bg-background",
              )}
            >
              {item.label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
