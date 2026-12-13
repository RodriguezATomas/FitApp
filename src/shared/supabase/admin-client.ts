import "server-only";
import { createClient } from "@supabase/supabase-js";
import { getPublicEnv } from "@/shared/config";
import { requireServerSecret } from "@/shared/config/server";
import type { AppSupabaseClient } from "./server-client";

// Omite RLS: usar solo en operaciones de sistema acotadas (subidas que valida el servidor) y nunca con datos del cliente sin validar.
export function createAdminSupabaseClient(): AppSupabaseClient {
  return createClient(
    getPublicEnv().NEXT_PUBLIC_SUPABASE_URL,
    requireServerSecret("SUPABASE_SECRET_KEY"),
    {
      auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    },
  );
}
