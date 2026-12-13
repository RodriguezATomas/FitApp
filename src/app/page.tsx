import { getMessages } from "@/i18n";

export default function LandingPage() {
  const { common } = getMessages();
  return (
    <main
      id="main-content"
      className="mx-auto flex w-full max-w-3xl flex-1 flex-col justify-center px-4 py-16"
    >
      <p className="text-primary text-sm font-semibold tracking-wide uppercase">{common.appName}</p>
      <h1 className="mt-2 text-4xl font-bold tracking-tight sm:text-5xl">
        {common.landingHeadline}
      </h1>
      <p className="text-muted mt-4 max-w-prose text-lg">{common.landingDescription}</p>
    </main>
  );
}
