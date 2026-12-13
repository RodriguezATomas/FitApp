import "server-only";
import { cache } from "react";
import { createServerSupabaseClient, toServiceError } from "@/shared/supabase/server";
import { DEFAULT_TIME_ZONE } from "./constants";

// RLS limita la consulta al perfil de la sesión actual.
export const getUserTimeZone = cache(async (): Promise<string> => {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase.from("profiles").select("time_zone").maybeSingle();
  if (error) throw toServiceError(error);
  return data?.time_zone ?? DEFAULT_TIME_ZONE;
});
