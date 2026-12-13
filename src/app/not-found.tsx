import { getMessages } from "@/i18n";
import { ButtonLink } from "@/shared/ui";

export default function NotFound() {
  const { common } = getMessages();
  return (
    <main
      id="main-content"
      className="mx-auto flex w-full max-w-xl flex-1 flex-col justify-center px-4 py-16"
    >
      <h1 className="text-2xl font-bold">{common.notFoundTitle}</h1>
      <p className="text-muted mt-2">{common.notFoundDescription}</p>
      <div className="mt-6">
        <ButtonLink href="/">{common.goHome}</ButtonLink>
      </div>
    </main>
  );
}
