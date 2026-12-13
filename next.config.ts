import type { NextConfig } from "next";
import { STATIC_SECURITY_HEADERS } from "./src/shared/security/constants";

// cacheComponents queda desactivado: todas las vistas son privadas por usuario y la CSP con nonce
// exige renderizado dinámico.
const nextConfig: NextConfig = {
  poweredByHeader: false,
  reactStrictMode: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async headers() {
    return [{ source: "/:path*", headers: [...STATIC_SECURITY_HEADERS] }];
  },
};

export default nextConfig;
