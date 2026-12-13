import { createServerClient } from "@supabase/ssr";
import { isAuthApiError, type JwtPayload } from "@supabase/supabase-js";
import { NextResponse, type NextRequest } from "next/server";
import { getPublicEnv } from "@/shared/config";
import type { Database } from "./database.types";

export interface ProxySessionResult {
  response: NextResponse;
  claims: JwtPayload | null;
}

export async function refreshProxySession(
  request: NextRequest,
  decorateRequestHeaders: (headers: Headers) => void,
  { verifyWithAuthServer = false }: { verifyWithAuthServer?: boolean } = {},
): Promise<ProxySessionResult> {
  const env = getPublicEnv();
  const createForwardResponse = () => {
    const headers = new Headers(request.headers);
    decorateRequestHeaders(headers);
    return NextResponse.next({ request: { headers } });
  };

  let response = createForwardResponse();
  const supabase = createServerClient<Database>(
    env.NEXT_PUBLIC_SUPABASE_URL,
    env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll: (cookiesToSet, cacheHeaders) => {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          response = createForwardResponse();
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options),
          );
          Object.entries(cacheHeaders).forEach(([key, value]) => response.headers.set(key, value));
        },
      },
    },
  );

  // getClaims valida la firma del JWT; no reemplaza la autorización en el servidor y en RLS.
  const { data } = await supabase.auth.getClaims();
  const claims = data?.claims ?? null;
  if (!claims || !verifyWithAuthServer) return { response, claims };

  // Si Auth rechaza la sesión (usuario eliminado o sesión cerrada), se borran las cookies de este navegador.
  const { error } = await supabase.auth.getUser();
  if (!isAuthApiError(error)) return { response, claims };
  await supabase.auth.signOut({ scope: "local" });
  return { response, claims: null };
}
