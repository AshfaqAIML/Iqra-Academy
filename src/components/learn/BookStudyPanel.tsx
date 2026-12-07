"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

/**
 * Book study panel (Prompt 7 §5): search inside a book, continue where you
 * stopped, and overall completion progress. Anonymous visitors see the
 * search box only (progress is private and server-persisted).
 */

interface SearchHit {
  uniqueLessonCode: string;
  titleUr: string;
  chapterTitleUr: string | null;
  excerpt: string;
}

export function BookStudyPanel({ slug, firstLessonCode }: { slug: string; firstLessonCode: string | null }) {
  const [query, setQuery] = useState("");
  const [hits, setHits] = useState<SearchHit[] | null>(null);
  const [searching, setSearching] = useState(false);
  const [progress, setProgress] = useState<{
    completedCodes: string[];
    total: number;
    lastLessonCode: string | null;
    lastLessonTitleUr: string | null;
  } | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch(`/api/books/${slug}/progress`, { cache: "no-store" });
        if (!res.ok) return; // anonymous
        const data = await res.json();
        if (!cancelled && data.ok && data.data.book) setProgress(data.data);
      } catch {
        /* offline */
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [slug]);

  const search = async (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim().length < 2) {
      setHits(null);
      return;
    }
    setSearching(true);
    try {
      const res = await fetch(`/api/books/${slug}/search?q=${encodeURIComponent(query.trim())}`);
      const data = await res.json();
      setHits(res.ok && data.ok ? data.data.results : []);
    } catch {
      setHits([]);
    } finally {
      setSearching(false);
    }
  };

  const input =
    "w-full rounded-md border border-line bg-surface-raised px-3 py-2 text-base focus:border-primary focus:outline-none";
  const done = progress?.completedCodes.length ?? 0;
  const total = progress?.total ?? 0;

  return (
    <div className="space-y-4">
      <div className="rounded-lg border border-line bg-surface-raised p-5 shadow-card">
        <h3 className="mb-2 text-base font-bold text-primary">کتاب میں تلاش</h3>
        <form className="flex gap-2" onSubmit={search} role="search">
          <input
            dir="rtl"
            className={input}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="کوئی لفظ یا جملہ تلاش کیجیے…"
            aria-label="کتاب میں تلاش"
          />
          <button
            type="submit"
            disabled={searching}
            className="shrink-0 rounded-md bg-primary px-4 py-2 text-sm font-bold text-on-primary hover:bg-primary-soft disabled:opacity-50"
          >
            تلاش
          </button>
        </form>
        {hits !== null && (
          <div className="mt-3 space-y-2">
            {hits.length === 0 && (
              <p className="text-sm text-ink-muted">«{query}» اس کتاب کے شائع شدہ اسباق میں نہیں ملا۔</p>
            )}
            {hits.map((h) => (
              <Link
                key={h.uniqueLessonCode}
                href={`/read/${h.uniqueLessonCode}`}
                className="block rounded-md border border-line/70 bg-surface-alt/40 px-3 py-2 hover:border-primary/40"
              >
                <span className="text-sm font-bold text-primary">{h.titleUr}</span>
                {h.chapterTitleUr && <span className="ms-1 text-xs text-ink-muted">· {h.chapterTitleUr}</span>}
                <span className="mt-0.5 block text-xs leading-6 text-ink-muted">{h.excerpt}</span>
              </Link>
            ))}
          </div>
        )}
      </div>

      {progress && total > 0 && (
        <div className="rounded-lg border border-line bg-surface-raised p-5 shadow-card">
          <h3 className="mb-2 text-base font-bold text-primary">آپ کی پیش رفت</h3>
          <div className="mb-2 h-2.5 overflow-hidden rounded-full bg-surface-alt">
            <div
              className="h-full rounded-full bg-accent transition-all"
              style={{ width: `${total ? (done / total) * 100 : 0}%` }}
              aria-label={`${done} از ${total}`}
            />
          </div>
          <p className="text-sm text-ink-muted">
            {done} از {total} اسباق مکمل
          </p>
          {progress.lastLessonCode ? (
            <Link
              href={`/read/${progress.lastLessonCode}`}
              className="mt-3 block rounded-md bg-primary px-4 py-2 text-center text-sm font-bold text-on-primary hover:bg-primary-soft"
            >
              جاری رکھیں: {progress.lastLessonTitleUr}
            </Link>
          ) : firstLessonCode ? (
            <Link
              href={`/read/${firstLessonCode}`}
              className="mt-3 block rounded-md bg-primary px-4 py-2 text-center text-sm font-bold text-on-primary hover:bg-primary-soft"
            >
              پہلا سبق پڑھیں
            </Link>
          ) : null}
        </div>
      )}
    </div>
  );
}
