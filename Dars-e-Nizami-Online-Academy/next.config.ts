import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  // Dev-mode origin allowlist: local checks (127.0.0.1) and the sandbox preview
  // gateway (*.space-z.ai) — Next.js dev blocks cross-origin /_next resources
  // (incl. the HMR websocket, which stalls hydration) without these.
  allowedDevOrigins: ["127.0.0.1", "*.space-z.ai"],
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

/** next-intl request config lives at src/i18n/request.ts (src/ convention). */
const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

export default withNextIntl(nextConfig);
