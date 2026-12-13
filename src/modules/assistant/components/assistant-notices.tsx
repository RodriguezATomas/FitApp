import { getMessages } from "@/i18n";
import { Alert } from "@/shared/ui";
import {
  ASSISTANT_DAILY_LIMIT,
  ASSISTANT_HOURLY_LIMIT,
  HISTORY_MAX_EXCHANGES,
  PROVIDER_PRIVACY_URL,
} from "../constants";

export function AssistantNotices() {
  const { assistant } = getMessages();
  return (
    <div className="space-y-3">
      <Alert title={assistant.privacyTitle}>
        <p>{assistant.privacyNotice}</p>
        <p className="mt-2">
          <a
            href={PROVIDER_PRIVACY_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium underline underline-offset-2"
          >
            {assistant.providerPrivacyLink}
            <span className="sr-only"> {assistant.opensInNewTab}</span>
          </a>
        </p>
      </Alert>
      <Alert variant="warning">{assistant.safetyNotice}</Alert>
      <p className="text-muted text-sm">
        {assistant.limitsNotice(
          ASSISTANT_HOURLY_LIMIT,
          ASSISTANT_DAILY_LIMIT,
          HISTORY_MAX_EXCHANGES,
        )}
      </p>
    </div>
  );
}
