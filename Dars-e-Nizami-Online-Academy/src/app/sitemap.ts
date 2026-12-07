import type { MetadataRoute } from "next";
import { sitemapEntries, programmeSlug } from "@/server/queries/catalog";

/**
 * Search-engine sitemap — static public pages + every programme, subject,
 * book and PUBLISHED lesson (all from the database, Prompt 4 §5).
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  const { programs, subjects, books, lessons } = await sitemapEntries();

  /* Locale-aware URLs (§7): the default locale (ur) is canonical, with an
     hreflang alternate for en — one application, one sitemap. */
  const localized = (path: string, extra: Partial<MetadataRoute.Sitemap[number]> = {}) => ({
    url: `${base}/ur${path}`,
    changeFrequency: "weekly" as const,
    priority: path === "" ? 1 : 0.7,
    ...extra,
    alternates: {
      languages: {
        ur: `${base}/ur${path}`,
        en: `${base}/en${path}`,
      },
    },
  });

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
  ].map((path) => localized(path));

  return [
    ...staticPages,
    ...programs.flatMap((p) => [
      {
        url: `${base}/ur/programmes/${programmeSlug(p.familyKey, p.variantKey)}`,
        lastModified: p.updatedAt,
        changeFrequency: "monthly" as const,
        priority: 0.9,
        alternates: { languages: { ur: `${base}/ur/programmes/${programmeSlug(p.familyKey, p.variantKey)}`, en: `${base}/en/programmes/${programmeSlug(p.familyKey, p.variantKey)}` } },
      },
      {
        url: `${base}/ur/programmes/${programmeSlug(p.familyKey, p.variantKey)}/curriculum`,
        lastModified: p.updatedAt,
        changeFrequency: "monthly" as const,
        priority: 0.8,
        alternates: { languages: { ur: `${base}/ur/programmes/${programmeSlug(p.familyKey, p.variantKey)}/curriculum`, en: `${base}/en/programmes/${programmeSlug(p.familyKey, p.variantKey)}/curriculum` } },
      },
    ]),
    ...subjects.map((s) => ({
      url: `${base}/ur/subjects/${s.slug}`,
      lastModified: s.updatedAt,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
    ...books.map((b) => ({
      url: `${base}/ur/library/${b.slug}`,
      lastModified: b.updatedAt,
      changeFrequency: "weekly" as const,
      priority: 0.7,
    })),
    ...lessons.map((l) => ({
      url: `${base}/ur/read/${l.uniqueLessonCode}`,
      lastModified: l.updatedAt,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
  ];
}
