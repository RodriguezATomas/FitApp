import { AppHeader, AppSidebar } from "@/modules/app-shell";
import { DEFAULT_AUTHENTICATED_PATH } from "@/modules/auth";
import { requireUser } from "@/modules/auth/server";
import { ReminderCenter } from "@/modules/calendar";
import { getReminderCenterData } from "@/modules/calendar/server";
import { getRequestPath } from "@/shared/routing/server";

export default async function AuthenticatedLayout({ children }: LayoutProps<"/">) {
  await requireUser(await getRequestPath(DEFAULT_AUTHENTICATED_PATH));
  return (
    <div className="flex flex-1">
      <AppSidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <AppHeader />
        <main
          id="main-content"
          tabIndex={-1}
          className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 focus:outline-none sm:px-6 sm:py-8 lg:px-10 lg:py-10"
        >
          <ReminderCenter {...await getReminderCenterData()} />
          {children}
        </main>
      </div>
    </div>
  );
}
