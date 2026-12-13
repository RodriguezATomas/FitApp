import { DEFAULT_AUTHENTICATED_PATH } from "@/modules/auth";
import { NotFoundContent } from "@/shared/ui";

// El layout privado ya define <main>; aquí solo va el contenido para no duplicar el landmark.
export default function AuthenticatedNotFound() {
  return (
    <section className="mx-auto max-w-xl py-12">
      <NotFoundContent homeHref={DEFAULT_AUTHENTICATED_PATH} />
    </section>
  );
}
