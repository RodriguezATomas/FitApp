import { NextResponse, type NextRequest } from "next/server";
import {
  DEFAULT_AUTHENTICATED_PATH,
  isGuestOnlyPath,
  isProtectedPath,
  LOGIN_PATH,
  NEXT_PATH_PARAM,
  TURNSTILE_FRAME_ORIGIN,
} from "@/modules/auth";
import { ASSISTANT_PROTECTED_PATHS } from "@/modules/assistant";
import { CALENDAR_PROTECTED_PATHS } from "@/modules/calendar";
import { PAPER_ROUTINES_PROTECTED_PATHS } from "@/modules/paper-routines";
import { PROGRESS_PROTECTED_PATHS } from "@/modules/progress";
import { ROUTINES_PROTECTED_PATHS, VIDEO_EMBED_ORIGINS } from "@/modules/routines";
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

const MODULE_PROTECTED_PATHS: readonly string[] = [
  ...ROUTINES_PROTECTED_PATHS,
  ...PROGRESS_PROTECTED_PATHS,
  ...CALENDAR_PROTECTED_PATHS,
  ...PAPER_ROUTINES_PROTECTED_PATHS,
  ...ASSISTANT_PROTECTED_PATHS,
];

function getFrameSources(): string[] {
  const isCaptchaEnabled = Boolean(process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY);
  const frameSources = [...TRUSTED_FRAME_SOURCES, ...VIDEO_EMBED_ORIGINS];
  return isCaptchaEnabled ? [...frameSources, TURNSTILE_FRAME_ORIGIN] : frameSources;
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

  // Antes de sacar a alguien de las páginas de invitado se confirma la sesión con Auth, para no generar un bucle de redirecciones.
  const { response, claims } = await refreshProxySession(
    request,
    (headers) => {
      headers.set(NONCE_HEADER_NAME, nonce);
      headers.set(CSP_HEADER_NAME, contentSecurityPolicy);
      headers.set(REQUEST_PATH_HEADER_NAME, `${pathname}${search}`);
    },
    { verifyWithAuthServer: isGuestOnlyPath(pathname) },
  );

  // Redirección optimista: la autorización real ocurre en el servidor y en RLS.
  if (!claims && isProtectedPath(pathname, MODULE_PROTECTED_PATHS)) {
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
      source: "/((?!_next/static|_next/image|favicon.ico|sw.js|manifest.webmanifest).*)",
      missing: [
        { type: "header", key: "next-router-prefetch" },
        { type: "header", key: "purpose", value: "prefetch" },
      ],
    },
  ],
};
