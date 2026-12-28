import Link from "next/link";
import { getMessages } from "@/i18n";
import { DEFAULT_AUTHENTICATED_PATH, SignOutButton } from "@/modules/auth";
import { BrandLogo } from "@/shared/ui";
import { getAccountNavigationItem, getNavigationItems } from "../navigation";
import { NavLinks } from "./nav-links";

export function AppSidebar() {
  const { appShell, common } = getMessages();
  return (
    <aside className="border-border bg-surface sticky top-0 hidden h-dvh w-64 shrink-0 flex-col border-r p-4 lg:flex">
      <Link href={DEFAULT_AUTHENTICATED_PATH} aria-label={common.appName} className="px-2 py-2">
        <BrandLogo label={common.appName} />
      </Link>
      <nav aria-label={appShell.mainNavigationLabel} className="mt-6 flex-1 overflow-y-auto">
        <NavLinks items={getNavigationItems()} orientation="column" />
      </nav>
      <div className="border-border space-y-1 border-t pt-4">
        <NavLinks items={[getAccountNavigationItem()]} orientation="column" />
        <SignOutButton variant="ghost" className="text-muted w-full justify-start px-3" />
      </div>
    </aside>
  );
}
