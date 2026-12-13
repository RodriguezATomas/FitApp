import Link from "next/link";
import { getMessages } from "@/i18n";
import { ACCOUNT_SECURITY_PATH, DEFAULT_AUTHENTICATED_PATH, SignOutButton } from "@/modules/auth";
import { getNavigationItems } from "../navigation";
import { MobileMenu } from "./mobile-menu";
import { NavLinks } from "./nav-links";

export function AppHeader() {
  const { appShell, common, accountSecurity } = getMessages();
  const items = [
    ...getNavigationItems(),
    { href: ACCOUNT_SECURITY_PATH, label: accountSecurity.navLabel },
  ];
  return (
    <header className="border-border bg-surface relative border-b">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-4 py-3">
        <Link href={DEFAULT_AUTHENTICATED_PATH} className="text-primary text-lg font-bold">
          {common.appName}
        </Link>
        <nav aria-label={appShell.mainNavigationLabel} className="hidden md:block">
          <NavLinks items={items} orientation="row" />
        </nav>
        <div className="flex items-center gap-2">
          <MobileMenu items={items} footer={<SignOutButton variant="ghost" />} />
          <div className="hidden md:block">
            <SignOutButton variant="ghost" />
          </div>
        </div>
      </div>
    </header>
  );
}
