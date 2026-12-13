import type { Metadata } from "next";
import { getMessages } from "@/i18n";
import { ASSISTANT_PATH, AssistantChat, AssistantNotices } from "@/modules/assistant";
import { isAssistantConfigured } from "@/modules/assistant/server";
import { requireUser } from "@/modules/auth/server";
import { Alert, PageHeader } from "@/shared/ui";

export const metadata: Metadata = { title: getMessages().assistant.title };

export default async function AssistantPage() {
  const { assistant } = getMessages();
  await requireUser(ASSISTANT_PATH);
  return (
    <>
      <PageHeader title={assistant.title} description={assistant.description} />
      {isAssistantConfigured() ? (
        <div className="grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
          {/* Los avisos van primero en el DOM para leerse antes de escribir; en pantallas anchas pasan a la derecha. */}
          <aside className="lg:order-last">
            <AssistantNotices />
          </aside>
          <AssistantChat />
        </div>
      ) : (
        <Alert variant="warning" title={assistant.notConfiguredTitle}>
          {assistant.notConfigured}
        </Alert>
      )}
    </>
  );
}
