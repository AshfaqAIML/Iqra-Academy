"use client";

import { useMemo, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { normalizeUrduArabic } from "@/lib/arabic";
import { BookCard } from "@/components/learn/Cards";
import { EmptyState } from "@/components/ui/EmptyState";
import { pickName, type AppLocale } from "@/i18n/content";

/** A catalogue book row prepared by the server page (from the database). */
export interface BrowserBook {
  slug: string;
  titleAr: string;
  titleUr: string;
  titleEn?: string | null;
  authorNameUr: string;
  authorNameEn?: string | null;
  descriptionUr: string;
  originalLanguage: string; // ARABIC | PERSIAN | URDU — label localised by BookCard
  levelLabel: string | null; // academic importance (content label, recorded Urdu)
  eraLabel: string | null; // historical period (content label, recorded Urdu)
  verified: boolean;
  subjectSlug: string;
  subjectNameUr: string;
  subjectGroupKey: string;
  searchText: string; // pre-normalised search column
}

export interface BrowserSubject {
  slug: string;
  nameUr: string;
  nameEn: string | null;
}

export function LibraryBrowser({
  books,
  subjects,
}: {
  books: readonly BrowserBook[];
  subjects: readonly BrowserSubject[];
}) {
  const t = useTranslations("library");
  const tCommon = useTranslations("common");
  const locale = useLocale() as AppLocale;
  const [subject, setSubject] = useState("all");
  const [level, setLevel] = useState("all");
  const [query, setQuery] = useState("");

  const levelOf = (b: BrowserBook) => b.levelLabel ?? t("levelGeneral");
  const levels = useMemo(
    () => [...new Set(books.map(levelOf))],
    // eslint-disable-next-line react-hooks/exhaustive-deps -- t is stable per locale
    [books, t],
  );

  const filtered = useMemo(() => {
    const q = normalizeUrduArabic(query);
    return books.filter((b) => {
      if (subject !== "all" && b.subjectSlug !== subject) return false;
      if (level !== "all" && levelOf(b) !== level) return false;
      if (q && !b.searchText.includes(q)) return false;
      return true;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- t is stable per locale
  }, [books, subject, level, query, t]);

  const grouped = useMemo(() => {
    const map = new Map<string, typeof filtered>();
    for (const b of filtered) {
      if (!map.has(b.subjectGroupKey)) map.set(b.subjectGroupKey, []);
      map.get(b.subjectGroupKey)!.push(b);
    }
    return [...map.entries()];
  }, [filtered]);

  // Subject-group labels — explicit Record (never t.raw for objects).
  const groupLabels: Record<string, string> = {
    QURAN: t("groups.QURAN"),
    ARABIC: t("groups.ARABIC"),
    AQEEDAH: t("groups.AQEEDAH"),
    FIQH: t("groups.FIQH"),
    HADITH: t("groups.HADITH"),
    LOGIC: t("groups.LOGIC"),
    HISTORY: t("groups.HISTORY"),
    ETHICS: t("groups.ETHICS"),
  };

  return (
    <div>
      <form
        className="mb-8 grid gap-3 rounded-lg border border-line bg-surface-raised p-4 shadow-card md:grid-cols-4"
        onSubmit={(e) => e.preventDefault()}
      >
        <label className="space-y-1.5">
          <span className="block text-sm font-bold">{tCommon("search")}</span>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t("searchPlaceholder")}
            className="w-full rounded-md border border-line bg-surface-raised px-3 py-2 text-base focus:border-primary focus:outline-none"
          />
        </label>
        <label className="space-y-1.5">
          <span className="block text-sm font-bold">{t("subjectLabel")}</span>
          <select
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            className="w-full rounded-md border border-line bg-surface-raised px-3 py-2 text-base focus:border-primary focus:outline-none"
          >
            <option value="all">{t("allSubjects")}</option>
            {subjects.map((s) => (
              <option key={s.slug} value={s.slug}>
                {pickName(locale, s)}
              </option>
            ))}
          </select>
        </label>
        <label className="space-y-1.5">
          <span className="block text-sm font-bold">{t("levelLabel")}</span>
          <select
            value={level}
            onChange={(e) => setLevel(e.target.value)}
            className="w-full rounded-md border border-line bg-surface-raised px-3 py-2 text-base focus:border-primary focus:outline-none"
          >
            <option value="all">{t("allLevels")}</option>
            {levels.map((l) => (
              <option key={l} value={l}>
                {l}
              </option>
            ))}
          </select>
        </label>
        <div className="flex items-end justify-end gap-2">
          <p className="rounded-full bg-primary/10 px-4 py-1.5 text-sm font-bold text-primary">
            {tCommon("bookCount", { count: filtered.length })}
          </p>
        </div>
      </form>

      {filtered.length === 0 ? (
        <EmptyState title={t("emptyTitle")} body={t("emptyBody")} />
      ) : (
        <div className="space-y-10">
          {grouped.map(([groupKey, booksInGroup]) => (
            <section key={groupKey}>
              <h2 className="mb-4 flex items-center gap-3 text-xl font-bold text-primary">
                <span aria-hidden className="gold-rule inline-block w-8" />
                {groupLabels[groupKey] ?? t("groupsOther")}
              </h2>
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {booksInGroup.map((b) => (
                  <BookCard key={b.slug} book={b} />
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
