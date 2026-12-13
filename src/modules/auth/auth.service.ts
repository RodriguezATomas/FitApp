import "server-only";
import { redirect } from "next/navigation";
import { cache } from "react";
import { createServerSupabaseClient } from "@/shared/supabase/server";
import type { CurrentUser } from "./auth.types";
import {
  LOGIN_PATH,
  MFA_CHALLENGE_PATH,
  MFA_FACTOR_STATUS_VERIFIED,
  NEXT_PATH_PARAM,
} from "./constants";

// getUser consulta al servidor de Auth: así un usuario eliminado o una sesión cerrada en otro dispositivo dejan de valer al instante.
export const getCurrentUser = cache(async (): Promise<CurrentUser | null> => {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) return null;
  return { id: data.user.id, email: data.user.email ?? "" };
});

// Usa la misma regla que las políticas RLS, con el JWT verificado y los factores guardados en Auth.
export const needsMfaChallenge = cache(async (): Promise<boolean> => {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase.rpc("mfa_requirement_met");
  if (error) throw new Error(`MFA requirement check failed: ${error.code}`);
  return data !== true;
});

// listFactors consulta al servidor de Auth; la cookie de sesión no es confiable para decidir esto.
export const hasVerifiedMfaFactor = cache(async (): Promise<boolean> => {
  if (!(await getCurrentUser())) return false;
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase.auth.mfa.listFactors();
  if (error) throw new Error(`MFA factor listing failed: ${error.code ?? error.name}`);
  return data.all.some((factor) => factor.status === MFA_FACTOR_STATUS_VERIFIED);
});

// Guardia de servidor para vistas privadas: exige sesión y, si el usuario activó 2FA, nivel aal2.
export async function requireUser(currentPath: string): Promise<CurrentUser> {
  const user = await getCurrentUser();
  const nextQuery = `?${NEXT_PATH_PARAM}=${encodeURIComponent(currentPath)}`;
  if (!user) redirect(`${LOGIN_PATH}${nextQuery}`);
  if (await needsMfaChallenge()) redirect(`${MFA_CHALLENGE_PATH}${nextQuery}`);
  return user;
}

// Para Server Actions: devuelve el usuario solo si tiene sesión y cumplió la 2FA.
export async function getAuthorizedUser(): Promise<CurrentUser | null> {
  const user = await getCurrentUser();
  if (!user || (await needsMfaChallenge())) return null;
  return user;
}
