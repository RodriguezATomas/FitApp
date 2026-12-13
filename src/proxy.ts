import type { NextRequest } from "next/server";
import {
  buildContentSecurityPolicy,
  createNonce,
  CSP_HEADER_NAME,
  NONCE_HEADER_NAME,
} from "@/shared/security";
import { getPublicEnv } from "@/shared/config";
import { refreshProxySession } from "@/shared/supabase/proxy-session";

export async function proxy(request: NextRequest) {
  const env = getPublicEnv();
  const nonce = createNonce();
  const contentSecurityPolicy = buildContentSecurityPolicy({
    nonce,
    isDevelopment: process.env.NODE_ENV === "development",
    supabaseUrl: env.NEXT_PUBLIC_SUPABASE_URL,
    siteUrl: env.NEXT_PUBLIC_SITE_URL,
  });

  const { response } = await refreshProxySession(request, (headers) => {
    headers.set(NONCE_HEADER_NAME, nonce);
    headers.set(CSP_HEADER_NAME, contentSecurityPolicy);
  });

  response.headers.set(CSP_HEADER_NAME, contentSecurityPolicy);
  return response;
}

export const config = {
  matcher: [
    {
      source: "/((?!api/cron|_next/static|_next/image|favicon.ico|sw.js|manifest.webmanifest).*)",
      missing: [
        { type: "header", key: "next-router-prefetch" },
        { type: "header", key: "purpose", value: "prefetch" },
      ],
    },
  ],
};
