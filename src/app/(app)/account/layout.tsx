import { AccountSectionNav } from "@/modules/app-shell";

export default function AccountLayout({ children }: LayoutProps<"/account">) {
  return (
    <>
      <AccountSectionNav />
      {children}
    </>
  );
}
