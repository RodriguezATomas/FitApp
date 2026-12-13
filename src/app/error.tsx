"use client";

import { getMessages } from "@/i18n";
import { Button } from "@/shared/ui";

export default function ErrorBoundary({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const { common } = getMessages();
  return (
    <main
      id="main-content"
      className="mx-auto flex w-full max-w-xl flex-1 flex-col justify-center px-4 py-16"
    >
      <h1 className="text-2xl font-bold">{common.errorTitle}</h1>
      <p role="alert" className="text-muted mt-2">
        {common.genericError}
      </p>
      <div className="mt-6">
        <Button onClick={reset}>{common.retry}</Button>
      </div>
    </main>
  );
}
