"use client";

import { useMemo, useState } from "react";
import { normalizeUrduArabic } from "@/lib/arabic";
import { SUBJECT_GROUPS, SUBJECT_GROUP_LABELS_UR } from "@/lib/constants/curriculum";
import { BookCard } from "@/components/learn/Cards";
import { EmptyState } from "@/components/ui/EmptyState";

/** A catalogue book row prepared by the server page (from the database). */
export interface BrowserBook {
  slug: string;
  titleAr: string;
  titleUr: string;
  authorNameUr: string;
  descriptionUr: string;
  languageLabelUr: string;
  levelLabelUr: string;
  eraLabelUr: string;
  verified: boolean;
  subjectSlug: string;
  subjectNameUr: string;
  subjectGroupKey: string;
  searchText: string; // pre-normalised search column
}

export interface BrowserSubject {
  slug: string;
  nameUr: string;
}

export function LibraryBrowser({
  books,
  subjects,
}: {
  books: readonly BrowserBook[];
  subjects: readonly BrowserSubject[];
}) {
  const [subject, setSubject] = useState("all");
  const [level, setLevel] = useState("all");
  const [query, setQuery] = useState("");

  const levels = useMemo(() => [...new Set(books.map((b) => b.levelLabelUr))], [books]);

  const filtered = useMemo(() => {
    const q = normalizeUrduArabic(query);
    return books.filter((b) => {
      if (subject !== "all" && b.subjectSlug !== subject) return false;
      if (level !== "all" && b.levelLabelUr !== level) return false;
      if (q && !b.searchText.includes(q)) return false;
      return true;
    });
  }, [books, subject, level, query]);

  const grouped = useMemo(() => {
    const map = new Map<string, typeof filtered>();
    for (const b of filtered) {
      if (!map.has(b.subjectGroupKey)) map.set(b.subjectGroupKey, []);
      map.get(b.subjectGroupKey)!.push(b);
    }
    return [...map.entries()];
  }, [filtered]);

  return (
    <div dir="rtl" lang="ur">
      <form
        className="mb-8 grid gap-3 rounded-lg border border-line bg-surface-raised p-4 shadow-card md:grid-cols-4"
        onSubmit={(e) => e.preventDefault()}
      >
        <label className="space-y-1.5">
          <span className="block text-sm font-bold">تلاش</span>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="عنوان یا مصنف…"
            className="w-full rounded-md border border-line bg-surface-raised px-3 py-2 text-base focus:border-primary focus:outline-none"
          />
        </label>
        <label className="space-y-1.5">
          <span className="block text-sm font-bold">علم</span>
          <select
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            className="w-full rounded-md border border-line bg-surface-raised px-3 py-2 text-base focus:border-primary focus:outline-none"
          >
            <option value="all">تمام علوم</option>
            {subjects.map((s) => (
              <option key={s.slug} value={s.slug}>
                {s.nameUr}
              </option>
            ))}
          </select>
        </label>
        <label className="space-y-1.5">
          <span className="block text-sm font-bold">درجہ</span>
          <select
            value={level}
            onChange={(e) => setLevel(e.target.value)}
            className="w-full rounded-md border border-line bg-surface-raised px-3 py-2 text-base focus:border-primary focus:outline-none"
          >
            <option value="all">تمام درجات</option>
            {levels.map((l) => (
              <option key={l} value={l}>
                {l}
              </option>
            ))}
          </select>
        </label>
        <div className="flex items-end justify-end gap-2">
          <p className="rounded-full bg-primary/10 px-4 py-1.5 text-sm font-bold text-primary">
            {filtered.length} کتابیں
          </p>
        </div>
      </form>

      {filtered.length === 0 ? (
        <EmptyState
          title="اس منتخب شرط پر کوئی کتاب نہیں ملی"
          body="فلٹر تبدیل کیجیے یا تلاش کا لفظ بدل کر دوبارہ کوشش کیجیے۔"
        />
      ) : (
        <div className="space-y-10">
          {grouped.map(([groupKey, booksInGroup]) => (
            <section key={groupKey}>
              <h2 className="mb-4 flex items-center gap-3 text-xl font-bold text-primary">
                <span aria-hidden className="gold-rule inline-block w-8" />
                {SUBJECT_GROUP_LABELS_UR[groupKey as (typeof SUBJECT_GROUPS)[number]] ?? "دیگر"}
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
