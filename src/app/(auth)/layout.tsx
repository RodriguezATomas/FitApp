import Link from "next/link";
import { getMessages } from "@/i18n";

export default function AuthLayout({ children }: LayoutProps<"/">) {
  const { common } = getMessages();
  return (
    <div className="flex flex-1 flex-col items-center px-4 py-10 sm:py-16">
      <Link href="/" className="text-primary mb-8 text-2xl font-bold">
        {common.appName}
      </Link>
      <main
        id="main-content"
        className="border-border bg-surface w-full max-w-md rounded-xl border p-6 shadow-sm sm:p-8"
      >
        {children}
      </main>
    </div>
  );
}
