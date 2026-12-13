import { getMessages } from "@/i18n";
import { ACCOUNT_SECURITY_PATH } from "@/modules/auth";
import { ACCOUNT_PROFILE_PATH } from "@/modules/profile";
import { NavLinks } from "./nav-links";

export function AccountSectionNav() {
  const { account, accountSecurity } = getMessages();
  return (
    <nav aria-label={account.sectionsLabel} className="border-border mb-6 border-b pb-3">
      <NavLinks
        orientation="row"
        items={[
          { href: ACCOUNT_PROFILE_PATH, label: account.profileNavLabel },
          { href: ACCOUNT_SECURITY_PATH, label: accountSecurity.navLabel },
        ]}
      />
    </nav>
  );
}
