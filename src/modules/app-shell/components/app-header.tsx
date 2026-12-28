import Link from "next/link";
import { getMessages } from "@/i18n";
import { DEFAULT_AUTHENTICATED_PATH, SignOutButton } from "@/modules/auth";
import { BrandLogo } from "@/shared/ui";
import { getAccountNavigationItem, getNavigationItems } from "../navigation";
import { MobileMenu } from "./mobile-menu";

// En pantallas grandes la navegación vive en la barra lateral; esta barra es para celulares.
export function AppHeader() {
  const { common } = getMessages();
  const items = [...getNavigationItems(), getAccountNavigationItem()];
  return (
    <header className="border-border bg-surface/95 sticky top-0 z-30 border-b backdrop-blur lg:hidden">
      <div className="flex w-full items-center justify-between gap-4 px-4 py-3">
        <Link href={DEFAULT_AUTHENTICATED_PATH} aria-label={common.appName}>
          <BrandLogo label={common.appName} />
        </Link>
        <MobileMenu
          items={items}
          footer={
            <SignOutButton variant="ghost" className="text-muted w-full justify-start px-3" />
          }
        />
      </div>
    </header>
  );
}
