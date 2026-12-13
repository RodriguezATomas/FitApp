import { AppHeader } from "@/modules/app-shell";
import { DEFAULT_AUTHENTICATED_PATH } from "@/modules/auth";
import { requireUser } from "@/modules/auth/server";
import { getRequestPath } from "@/shared/routing/server";

export default async function AuthenticatedLayout({ children }: LayoutProps<"/">) {
  await requireUser(await getRequestPath(DEFAULT_AUTHENTICATED_PATH));
  return (
    <>
      <AppHeader />
      <main id="main-content" className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:py-8">
        {children}
      </main>
    </>
  );
}
