import { getMessages } from "@/i18n";
import { LoadingState } from "@/shared/ui";

export default function AuthenticatedLoading() {
  return <LoadingState label={getMessages().common.loading} />;
}
