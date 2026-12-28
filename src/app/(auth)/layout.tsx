import Link from "next/link";
import { getMessages } from "@/i18n";
import { BrandLogo } from "@/shared/ui";

export default function AuthLayout({ children }: LayoutProps<"/">) {
  const { common } = getMessages();
  return (
    <div className="relative flex flex-1 flex-col items-center overflow-hidden px-4 py-10 sm:py-16">
      <div
        aria-hidden="true"
        className="bg-primary/10 pointer-events-none absolute -top-40 left-1/2 size-[32rem] -translate-x-1/2 rounded-full blur-3xl"
      />
      <Link href="/" aria-label={common.appName} className="relative mb-8">
        <BrandLogo label={common.appName} className="text-2xl" />
      </Link>
      <main
        id="main-content"
        className="border-border bg-surface relative w-full max-w-md rounded-3xl border p-6 shadow-2xl sm:p-8"
      >
        {children}
      </main>
    </div>
  );
}
