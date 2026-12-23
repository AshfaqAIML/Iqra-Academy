import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  // Production security headers (M12 audit §13-1). frame-ancestors instead of
  // X-Frame-Options: the sandbox preview gateway (*.space-z.ai) can embed the
  // app while all other framing is blocked.
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
          { key: "Strict-Transport-Security", value: "max-age=31536000; includeSubDomains" },
          { key: "Content-Security-Policy", value: "frame-ancestors 'self' *.space-z.ai" },
        ],
      },
    ];
  },
  partialPrefetching: true,
  // Dev-mode origin allowlist: local checks (127.0.0.1) and the sandbox preview
  // gateway (*.space-z.ai) — Next.js dev blocks cross-origin /_next resources
  // (incl. the HMR websocket, which stalls hydration) without these.
  allowedDevOrigins: ["127.0.0.1", "*.space-z.ai"],
  // The repo root holds a second package-lock.json (tooling + embedded DB),
  // which makes Turbopack treat the WHOLE repo as the app root and scan
  // unrelated directories — the dev server then dies silently on heavy
  // route compiles (reproduced; fixed by scoping the root here).
  turbopack: {
    root: __dirname,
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
