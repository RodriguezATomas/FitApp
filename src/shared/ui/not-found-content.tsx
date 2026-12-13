import { getMessages } from "@/i18n";
import { ButtonLink } from "./button";

export function NotFoundContent({ homeHref }: { homeHref: string }) {
  const { common } = getMessages();
  return (
    <>
      <h1 className="text-2xl font-bold">{common.notFoundTitle}</h1>
      <p className="text-muted mt-2">{common.notFoundDescription}</p>
      <div className="mt-6">
        <ButtonLink href={homeHref}>{common.goHome}</ButtonLink>
      </div>
    </>
  );
}
