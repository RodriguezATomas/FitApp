export const NONCE_HEADER_NAME = "x-nonce";
export const CSP_HEADER_NAME = "Content-Security-Policy";

export const HSTS_MAX_AGE_SECONDS = 63_072_000;

// Orígenes base para iframes; el proxy suma los de cada módulo (por ejemplo, videos embebidos).
export const TRUSTED_FRAME_SOURCES: readonly string[] = [];

export const STATIC_SECURITY_HEADERS: ReadonlyArray<{ key: string; value: string }> = [
  { key: "Strict-Transport-Security", value: `max-age=${HSTS_MAX_AGE_SECONDS}; includeSubDomains` },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), payment=(), usb=(), browsing-topics=()",
  },
];
