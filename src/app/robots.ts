import type { MetadataRoute } from "next";

/** robots.txt — public pages crawlable, private/admin areas disallowed. */
export default function robots(): MetadataRoute.Robots {
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/admin", "/api", "/dashboard", "/notes"],
      },
    ],
    sitemap: `${base}/sitemap.xml`,
  };
}
