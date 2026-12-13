import { NextResponse, type NextRequest } from "next/server";
import {
  DEFAULT_AUTHENTICATED_PATH,
  isGuestOnlyPath,
  isProtectedPath,
  LOGIN_PATH,
  NEXT_PATH_PARAM,
  TURNSTILE_FRAME_ORIGIN,
} from "@/modules/auth";
import { getPublicEnv } from "@/shared/config";
import { REQUEST_PATH_HEADER_NAME } from "@/shared/routing";
import {
  buildContentSecurityPolicy,
  createNonce,
  CSP_HEADER_NAME,
  NONCE_HEADER_NAME,
  TRUSTED_FRAME_SOURCES,
} from "@/shared/security";
import { refreshProxySession } from "@/shared/supabase/proxy-session";

function getFrameSources(): string[] {
  const isCaptchaEnabled = Boolean(process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY);
  return isCaptchaEnabled
    ? [...TRUSTED_FRAME_SOURCES, TURNSTILE_FRAME_ORIGIN]
    : [...TRUSTED_FRAME_SOURCES];
}

function redirectWithHeaders(
  url: URL,
  source: NextResponse,
  contentSecurityPolicy: string,
): NextResponse {
  const redirect = NextResponse.redirect(url);
  source.cookies.getAll().forEach((cookie) => redirect.cookies.set(cookie));
  redirect.headers.set(CSP_HEADER_NAME, contentSecurityPolicy);
  return redirect;
}

export async function proxy(request: NextRequest) {
  const env = getPublicEnv();
  const nonce = createNonce();
  const { pathname, search } = request.nextUrl;
  const contentSecurityPolicy = buildContentSecurityPolicy({
    nonce,
    isDevelopment: process.env.NODE_ENV === "development",
    supabaseUrl: env.NEXT_PUBLIC_SUPABASE_URL,
    siteUrl: env.NEXT_PUBLIC_SITE_URL,
    frameSources: getFrameSources(),
  });

  const { response, claims } = await refreshProxySession(request, (headers) => {
    headers.set(NONCE_HEADER_NAME, nonce);
    headers.set(CSP_HEADER_NAME, contentSecurityPolicy);
    headers.set(REQUEST_PATH_HEADER_NAME, `${pathname}${search}`);
  });

  // Redirección optimista: la autorización real ocurre en el servidor y en RLS.
  if (!claims && isProtectedPath(pathname)) {
    const loginUrl = new URL(LOGIN_PATH, request.url);
    loginUrl.searchParams.set(NEXT_PATH_PARAM, `${pathname}${search}`);
    return redirectWithHeaders(loginUrl, response, contentSecurityPolicy);
  }
  if (claims && isGuestOnlyPath(pathname)) {
    return redirectWithHeaders(
      new URL(DEFAULT_AUTHENTICATED_PATH, request.url),
      response,
      contentSecurityPolicy,
    );
  }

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
