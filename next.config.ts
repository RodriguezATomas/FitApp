import type { NextConfig } from "next";
import { PAPER_ROUTINE_REQUEST_MAX_BYTES } from "./src/modules/paper-routines/constants";
import { STATIC_SECURITY_HEADERS } from "./src/shared/security/constants";

// cacheComponents queda desactivado: todas las vistas son privadas por usuario y la CSP con nonce
// exige renderizado dinámico.
const nextConfig: NextConfig = {
  poweredByHeader: false,
  reactStrictMode: true,
  // Las imágenes de rutinas viajan en una Server Action; el resto de los formularios pesa mucho menos.
  experimental: {
    serverActions: { bodySizeLimit: PAPER_ROUTINE_REQUEST_MAX_BYTES },
    proxyClientMaxBodySize: PAPER_ROUTINE_REQUEST_MAX_BYTES,
  },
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
