import "server-only";
import { redirect } from "next/navigation";
import { cache } from "react";
import { createServerSupabaseClient } from "@/shared/supabase/server";
import type { CurrentUser } from "./auth.types";
import { ASSURANCE_LEVEL_MFA, LOGIN_PATH, MFA_CHALLENGE_PATH, NEXT_PATH_PARAM } from "./constants";

export const getCurrentUser = cache(async (): Promise<CurrentUser | null> => {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase.auth.getClaims();
  if (error || !data?.claims.sub) return null;
  return { id: data.claims.sub, email: String(data.claims.email ?? "") };
});

export const needsMfaChallenge = cache(async (): Promise<boolean> => {
  const supabase = await createServerSupabaseClient();
  const { data } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
  return data?.nextLevel === ASSURANCE_LEVEL_MFA && data.currentLevel !== ASSURANCE_LEVEL_MFA;
});

export const hasVerifiedMfaFactor = cache(async (): Promise<boolean> => {
  const supabase = await createServerSupabaseClient();
  const { data } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
  return data?.nextLevel === ASSURANCE_LEVEL_MFA;
});

// Guardia de servidor para vistas privadas: exige sesión y, si el usuario activó 2FA, nivel aal2.
export async function requireUser(currentPath: string): Promise<CurrentUser> {
  const user = await getCurrentUser();
  const nextQuery = `?${NEXT_PATH_PARAM}=${encodeURIComponent(currentPath)}`;
  if (!user) redirect(`${LOGIN_PATH}${nextQuery}`);
  if (await needsMfaChallenge()) redirect(`${MFA_CHALLENGE_PATH}${nextQuery}`);
  return user;
}
