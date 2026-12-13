import { getMessages } from "@/i18n";
import { classNames } from "@/shared/lib/class-names";
import { BADGE_CLASSES } from "@/shared/ui";
import type { AssistantRole } from "../assistant.types";

interface AssistantMessageProps {
  role: AssistantRole;
  content: string;
  isTruncated?: boolean;
}

export function AssistantMessageBubble({ role, content, isTruncated }: AssistantMessageProps) {
  const { assistant } = getMessages();
  const isAssistant = role === "assistant";
  return (
    <article
      className={classNames(
        "rounded-xl border p-4",
        isAssistant ? "border-border bg-surface" : "border-primary/40 bg-primary/10 sm:ml-12",
      )}
    >
      <header className="mb-2 flex flex-wrap items-center gap-2">
        <h3 className="text-sm font-semibold">
          {isAssistant ? assistant.assistantLabel : assistant.userLabel}
        </h3>
        {isAssistant && <span className={BADGE_CLASSES}>{assistant.aiGeneratedBadge}</span>}
      </header>
      {/* Texto plano: React escapa el contenido, así una respuesta nunca se interpreta como HTML. */}
      <p className="text-sm leading-relaxed whitespace-pre-wrap">{content}</p>
      {isAssistant && (
        <footer className="text-muted mt-3 space-y-1 text-xs">
          {isTruncated && <p>{assistant.truncatedNotice}</p>}
          <p>{assistant.aiGeneratedNotice}</p>
        </footer>
      )}
    </article>
  );
}
