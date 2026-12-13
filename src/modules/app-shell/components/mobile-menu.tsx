"use client";

import { usePathname } from "next/navigation";
import { useEffect, useId, useState, type ReactNode } from "react";
import { getMessages } from "@/i18n";
import { Button } from "@/shared/ui";
import type { NavigationItem } from "../app-shell.types";
import { NavLinks } from "./nav-links";

export function MobileMenu({ items, footer }: { items: NavigationItem[]; footer?: ReactNode }) {
  const { appShell } = getMessages();
  const menuId = useId();
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const [lastPathname, setLastPathname] = useState(pathname);

  // Cierra el menú al navegar a otra sección.
  if (pathname !== lastPathname) {
    setLastPathname(pathname);
    setIsOpen(false);
  }

  useEffect(() => {
    if (!isOpen) return;
    const closeOnEscape = (event: KeyboardEvent) => event.key === "Escape" && setIsOpen(false);
    document.addEventListener("keydown", closeOnEscape);
    return () => document.removeEventListener("keydown", closeOnEscape);
  }, [isOpen]);

  return (
    <div className="lg:hidden">
      <Button
        variant="secondary"
        aria-expanded={isOpen}
        aria-controls={menuId}
        onClick={() => setIsOpen((open) => !open)}
      >
        {isOpen ? appShell.closeMenu : appShell.openMenu}
      </Button>
      <nav
        id={menuId}
        aria-label={appShell.mainNavigationLabel}
        hidden={!isOpen}
        className="border-border bg-surface absolute inset-x-0 top-full z-40 border-b p-4 shadow-lg"
      >
        <NavLinks items={items} orientation="column" />
        {footer && <div className="border-border mt-3 border-t pt-3">{footer}</div>}
      </nav>
    </div>
  );
}
