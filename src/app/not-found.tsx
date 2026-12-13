import { NotFoundContent } from "@/shared/ui";

export default function NotFound() {
  return (
    <main
      id="main-content"
      className="mx-auto flex w-full max-w-xl flex-1 flex-col justify-center px-4 py-16"
    >
      <NotFoundContent homeHref="/" />
    </main>
  );
}
