import { TRUSTED_FRAME_SOURCES } from "./constants";

export interface ContentSecurityPolicyOptions {
  nonce: string;
  isDevelopment: boolean;
  supabaseUrl: string;
  siteUrl: string;
  frameSources?: readonly string[];
}

export function createNonce(): string {
  const randomBytes = crypto.getRandomValues(new Uint8Array(16));
  return btoa(String.fromCharCode(...randomBytes));
}

export function buildContentSecurityPolicy({
  nonce,
  isDevelopment,
  supabaseUrl,
  siteUrl,
  frameSources = TRUSTED_FRAME_SOURCES,
}: ContentSecurityPolicyOptions): string {
  const supabaseOrigin = new URL(supabaseUrl).origin;
  // En desarrollo React necesita eval y la recarga en caliente inyecta estilos sin nonce.
  const scriptSources = ["'self'", `'nonce-${nonce}'`, "'strict-dynamic'"];
  if (isDevelopment) scriptSources.push("'unsafe-eval'");
  const styleSources = isDevelopment
    ? ["'self'", "'unsafe-inline'"]
    : ["'self'", `'nonce-${nonce}'`];

  const directives: Record<string, string[]> = {
    "default-src": ["'self'"],
    "script-src": scriptSources,
    "style-src": styleSources,
    "img-src": ["'self'", "blob:", "data:", supabaseOrigin],
    "media-src": ["'self'", "blob:", supabaseOrigin],
    "font-src": ["'self'"],
    "connect-src": ["'self'", supabaseOrigin],
    "frame-src": frameSources.length > 0 ? [...frameSources] : ["'none'"],
    "worker-src": ["'self'"],
    "manifest-src": ["'self'"],
    "object-src": ["'none'"],
    "base-uri": ["'self'"],
    "form-action": ["'self'"],
    "frame-ancestors": ["'none'"],
  };

  const policy = Object.entries(directives).map(
    ([directive, sources]) => `${directive} ${sources.join(" ")}`,
  );
  if (!isDevelopment && new URL(siteUrl).protocol === "https:") {
    policy.push("upgrade-insecure-requests");
  }
  return policy.join("; ");
}
