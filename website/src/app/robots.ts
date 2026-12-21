import type { MetadataRoute } from "next";

/** robots.txt — public pages crawlable, private/admin areas disallowed. */
export default function robots(): MetadataRoute.Robots {
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/api", "/*/admin", "/*/dashboard", "/*/notes", "/*/profile", "/*/study"],
      },
    ],
    sitemap: `${base}/sitemap.xml`,
  };
}
