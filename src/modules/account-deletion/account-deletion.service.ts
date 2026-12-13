import "server-only";
import type { CurrentUser } from "@/modules/auth";
import { hasServerSecret } from "@/shared/config/server";
import { ServiceError } from "@/shared/lib/service-error";
import { assertWithinRateLimit } from "@/shared/security/server";
import {
  createAdminSupabaseClient,
  createServerSupabaseClient,
  type AppSupabaseClient,
} from "@/shared/supabase/server";
import {
  ACCOUNT_DELETION_ERROR_REASONS,
  ACCOUNT_DELETION_RATE_LIMIT_SCOPE,
  MILLISECONDS_PER_SECOND,
  RECENT_AUTHENTICATION_MAX_AGE_SECONDS,
  STORAGE_LIST_PAGE_SIZE,
  USER_STORAGE_BUCKETS,
} from "./constants";
import { isRecentAuthentication } from "./recent-authentication";

export function isAccountDeletionAvailable(): boolean {
  return hasServerSecret("SUPABASE_SECRET_KEY");
}

// getClaims verifica el JWT de la sesión; sin un ingreso reciente, una sesión robada no alcanza para borrar la cuenta.
export async function requiresReauthentication(): Promise<boolean> {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase.auth.getClaims();
  if (error || !data) return true;
  const nowInSeconds = Math.floor(Date.now() / MILLISECONDS_PER_SECOND);
  return !isRecentAuthentication(
    data.claims.amr,
    nowInSeconds,
    RECENT_AUTHENTICATION_MAX_AGE_SECONDS,
  );
}

// Storage no tiene borrado recursivo: se listan las carpetas del usuario y se juntan todas las rutas.
async function listFolderFiles(
  admin: AppSupabaseClient,
  bucket: string,
  folder: string,
): Promise<string[]> {
  const paths: string[] = [];
  for (let offset = 0; ; offset += STORAGE_LIST_PAGE_SIZE) {
    const { data, error } = await admin.storage
      .from(bucket)
      .list(folder, { limit: STORAGE_LIST_PAGE_SIZE, offset });
    if (error) throw new ServiceError("unexpected", { detail: `storage list: ${error.name}` });
    for (const entry of data) {
      const path = `${folder}/${entry.name}`;
      if (entry.id === null) paths.push(...(await listFolderFiles(admin, bucket, path)));
      else paths.push(path);
    }
    if (data.length < STORAGE_LIST_PAGE_SIZE) return paths;
  }
}

async function removeUserFiles(admin: AppSupabaseClient, userId: string): Promise<void> {
  for (const bucket of USER_STORAGE_BUCKETS) {
    const paths = await listFolderFiles(admin, bucket, userId);
    for (let start = 0; start < paths.length; start += STORAGE_LIST_PAGE_SIZE) {
      const { error } = await admin.storage
        .from(bucket)
        .remove(paths.slice(start, start + STORAGE_LIST_PAGE_SIZE));
      if (error) throw new ServiceError("unexpected", { detail: `storage remove: ${error.name}` });
    }
  }
}

// Primero los archivos y después el usuario: si algo falla, la cuenta sigue y se puede reintentar sin dejar archivos huérfanos.
export async function deleteAccount(user: CurrentUser): Promise<void> {
  if (!isAccountDeletionAvailable()) {
    throw new ServiceError("unavailable", { reason: ACCOUNT_DELETION_ERROR_REASONS.notAvailable });
  }
  if (await requiresReauthentication()) {
    throw new ServiceError("invalid_input", {
      reason: ACCOUNT_DELETION_ERROR_REASONS.reauthenticationRequired,
    });
  }
  const supabase = await createServerSupabaseClient();
  await assertWithinRateLimit(supabase, ACCOUNT_DELETION_RATE_LIMIT_SCOPE);
  const admin = createAdminSupabaseClient();
  await removeUserFiles(admin, user.id);
  // Borrar el usuario de Auth elimina en cascada todas sus filas (perfil, rutinas, progreso, eventos, imágenes).
  const { error } = await admin.auth.admin.deleteUser(user.id);
  if (error)
    throw new ServiceError("unexpected", { detail: `delete user: ${error.code ?? error.name}` });
  await supabase.auth.signOut({ scope: "local" });
}
