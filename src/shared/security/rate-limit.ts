import "server-only";
import type { AppSupabaseClient } from "@/shared/supabase/server";
import { ServiceError } from "@/shared/lib/service-error";

// El límite y la ventana de cada scope viven en la base de datos, nunca los decide el cliente.
export async function assertWithinRateLimit(
  supabase: AppSupabaseClient,
  scope: string,
): Promise<void> {
  const { data, error } = await supabase.rpc("consume_rate_limit", { p_scope: scope });
  if (error)
    throw new ServiceError("unexpected", { detail: `rate limit check failed: ${error.code}` });
  if (data !== true) throw new ServiceError("rate_limited");
}
