import { describe, expect, it } from "vitest";
import { buildContentSecurityPolicy, createNonce } from "./content-security-policy";

const SUPABASE_URL = "https://project.supabase.co";
const SITE_URL = "https://fitapp.example";

function parseDirectives(policy: string): Map<string, string[]> {
  return new Map(
    policy.split("; ").map((directive) => {
      const [name, ...sources] = directive.split(" ");
      return [name, sources];
    }),
  );
}

describe("buildContentSecurityPolicy", () => {
  it("usa nonce estricto y bloquea eval e iframes en producción", () => {
    const directives = parseDirectives(
      buildContentSecurityPolicy({
        nonce: "abc",
        isDevelopment: false,
        supabaseUrl: SUPABASE_URL,
        siteUrl: SITE_URL,
      }),
    );
    expect(directives.get("script-src")).toEqual(["'self'", "'nonce-abc'", "'strict-dynamic'"]);
    expect(directives.get("style-src")).toEqual(["'self'", "'nonce-abc'"]);
    expect(directives.get("frame-ancestors")).toEqual(["'none'"]);
    expect(directives.get("object-src")).toEqual(["'none'"]);
    expect(directives.get("frame-src")).toEqual(["'none'"]);
    expect(directives.has("upgrade-insecure-requests")).toBe(true);
  });

  it("permite conexiones solo al origen de Supabase configurado", () => {
    const directives = parseDirectives(
      buildContentSecurityPolicy({
        nonce: "abc",
        isDevelopment: false,
        supabaseUrl: `${SUPABASE_URL}/rest/v1`,
        siteUrl: SITE_URL,
      }),
    );
    expect(directives.get("connect-src")).toEqual(["'self'", SUPABASE_URL]);
    expect(directives.get("img-src")).toContain(SUPABASE_URL);
  });

  it("relaja eval y estilos solo en desarrollo", () => {
    const directives = parseDirectives(
      buildContentSecurityPolicy({
        nonce: "abc",
        isDevelopment: true,
        supabaseUrl: SUPABASE_URL,
        siteUrl: SITE_URL,
      }),
    );
    expect(directives.get("script-src")).toContain("'unsafe-eval'");
    expect(directives.get("style-src")).toEqual(["'self'", "'unsafe-inline'"]);
    expect(directives.has("upgrade-insecure-requests")).toBe(false);
  });

  it("no fuerza HTTPS cuando el sitio se sirve por HTTP", () => {
    const policy = buildContentSecurityPolicy({
      nonce: "abc",
      isDevelopment: false,
      supabaseUrl: "http://127.0.0.1:54321",
      siteUrl: "http://localhost:3000",
    });
    expect(policy).not.toContain("upgrade-insecure-requests");
  });

  it("incluye los orígenes de iframes permitidos", () => {
    const directives = parseDirectives(
      buildContentSecurityPolicy({
        nonce: "abc",
        isDevelopment: false,
        supabaseUrl: SUPABASE_URL,
        siteUrl: SITE_URL,
        frameSources: ["https://www.youtube-nocookie.com"],
      }),
    );
    expect(directives.get("frame-src")).toEqual(["https://www.youtube-nocookie.com"]);
  });
});

describe("createNonce", () => {
  it("genera valores distintos en base64", () => {
    const first = createNonce();
    const second = createNonce();
    expect(first).not.toEqual(second);
    expect(first).toMatch(/^[A-Za-z0-9+/]+=*$/);
  });
});
