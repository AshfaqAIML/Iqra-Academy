import type { MetadataRoute } from "next";
import { sitemapEntries, programmeSlug } from "@/server/queries/catalog";

/**
 * Search-engine sitemap — static public pages + every programme, subject,
 * book and PUBLISHED lesson (all from the database, Prompt 4 §5).
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  const { programs, subjects, books, lessons } = await sitemapEntries();

  const staticPages: MetadataRoute.Sitemap = [
    "",
    "/about",
    "/curricula",
    "/curricula/compare",
    "/subjects",
    "/library",
    "/teachers",
    "/resources",
    "/contact",
    "/faq",
    "/privacy",
    "/terms",
    "/academic-disclaimer",
    "/login",
    "/register",
  ].map((path) => ({
    url: `${base}${path}`,
    changeFrequency: "weekly" as const,
    priority: path === "" ? 1 : 0.7,
  }));

  return [
    ...staticPages,
    ...programs.flatMap((p) => [
      {
        url: `${base}/programmes/${programmeSlug(p.familyKey, p.variantKey)}`,
        lastModified: p.updatedAt,
        changeFrequency: "monthly" as const,
        priority: 0.9,
      },
      {
        url: `${base}/programmes/${programmeSlug(p.familyKey, p.variantKey)}/curriculum`,
        lastModified: p.updatedAt,
        changeFrequency: "monthly" as const,
        priority: 0.8,
      },
    ]),
    ...subjects.map((s) => ({
      url: `${base}/subjects/${s.slug}`,
      lastModified: s.updatedAt,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
    ...books.map((b) => ({
      url: `${base}/library/${b.slug}`,
      lastModified: b.updatedAt,
      changeFrequency: "weekly" as const,
      priority: 0.7,
    })),
    ...lessons.map((l) => ({
      url: `${base}/read/${l.uniqueLessonCode}`,
      lastModified: l.updatedAt,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
  ];
}
