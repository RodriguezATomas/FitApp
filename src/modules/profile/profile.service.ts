import "server-only";
import { cache } from "react";
import { ServiceError } from "@/shared/lib/service-error";
import { assertWithinRateLimit } from "@/shared/security/server";
import { createServerSupabaseClient, toServiceError } from "@/shared/supabase/server";
import { DEFAULT_TIME_ZONE, PROFILE_WRITE_RATE_LIMIT_SCOPE } from "./constants";
import type { ProfileInput } from "./profile.schemas";
import type { Profile } from "./profile.types";

// RLS limita la consulta al perfil de la sesión actual.
export const getProfile = cache(async (): Promise<Profile | null> => {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("profiles")
    .select("display_name, time_zone")
    .maybeSingle();
  if (error) throw toServiceError(error);
  return data ? { displayName: data.display_name, timeZone: data.time_zone } : null;
});

export async function getUserTimeZone(): Promise<string> {
  return (await getProfile())?.timeZone ?? DEFAULT_TIME_ZONE;
}

export async function updateProfile(userId: string, input: ProfileInput): Promise<void> {
  const supabase = await createServerSupabaseClient();
  await assertWithinRateLimit(supabase, PROFILE_WRITE_RATE_LIMIT_SCOPE);
  const { data, error } = await supabase
    .from("profiles")
    .update({ display_name: input.displayName, time_zone: input.timeZone })
    .eq("id", userId)
    .select("id")
    .maybeSingle();
  if (error) throw toServiceError(error);
  if (!data) throw new ServiceError("not_found");
}
