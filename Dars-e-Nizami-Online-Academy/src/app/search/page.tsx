import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { searchDocs, TYPE_LABELS } from "@/data";
import { SearchBar } from "@/components/ui/SearchBar";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { EmptyState } from "@/components/ui/EmptyState";

export const metadata: Metadata = {
  title: "تلاش",
  description: "نصاب، علوم، کتابوں، اسباق اور عربی و اردو متن میں تلاش۔",
};

async function SearchResultsSection({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;
  const query = (q ?? "").trim();
  const results = query ? searchDocs(query) : [];
  const grouped = ["lesson", "book", "subject", "programme"] as const;

  return (
    <>
      <SearchBar defaultValue={query} size="lg" className="mb-8" />

      {query && (
        <p className="mb-5 text-base text-ink-muted">
          «{query}» پر {results.length} نتائج ملے
        </p>
      )}

      {!query ? (
        <EmptyState
          title="تلاش شروع کیجیے"
          body="اوپر کوئی لفظ لکھیے — مثلاً: میزان الصرف، فقہ، بلاغت یا درسِ نظامی۔"
        />
      ) : results.length === 0 ? (
        <EmptyState
          title="کوئی نتیجہ نہیں ملا"
          body="تلاش کا لفظ بدل کر دیکھیے — فی الحال نصابی ڈھانچہ، کتابوں کا کیٹلاگ اور ڈیمو اسباق تلاش میں شامل ہیں۔"
        />
      ) : (
        <div className="space-y-8">
          {grouped.map((type) => {
            const items = results.filter((r) => r.type === type);
            if (items.length === 0) return null;
            return (
              <section key={type}>
                <h2 className="mb-3 flex items-center gap-3 text-lg font-bold text-primary">
                  <span aria-hidden className="gold-rule inline-block w-8" />
                  {TYPE_LABELS[type]} ({items.length})
                </h2>
                <ul className="space-y-3">
                  {items.map((r) => (
                    <li key={r.href}>
                      <Link
                        href={r.href}
                        className="block rounded-lg border border-line bg-surface-raised px-5 py-4 shadow-card hover:border-primary/40"
                      >
                        <p className="text-base font-bold text-primary">{r.titleUr}</p>
                        {r.titleAlt && (
                          <p
                            dir={r.type === "book" ? "rtl" : "auto"}
                            lang={r.type === "book" ? "ar" : undefined}
                            className={`text-sm text-ink-muted ${r.type === "book" ? "font-arabic text-base" : "font-latin"}`}
                          >
                            {r.titleAlt}
                          </p>
                        )}
                        <p className="mt-1 line-clamp-2 text-sm leading-7 text-ink-muted">
                          {r.excerptUr}
                        </p>
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}
        </div>
      )}
    </>
  );
}

export default function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  return (
    <div dir="rtl" lang="ur" className="mx-auto max-w-4xl px-4 py-10">
      <Breadcrumbs items={[{ label: "ہوم", href: "/" }, { label: "تلاش" }]} />

      <header className="mb-6">
        <h1 className="text-3xl font-bold text-primary">تلاش</h1>
        <p className="mt-2 text-base text-ink-muted">
          پروگرام، علوم، کتابیں اور اسباق — عربی و اردو دونوں رسمِ الخط میں تلاش معاون ہے۔
        </p>
      </header>

      <Suspense
        fallback={
          <p className="rounded-lg border border-dashed border-line px-5 py-8 text-center text-base text-ink-muted">
            تلاش کے نتائج لوڈ ہو رہے ہیں…
          </p>
        }
      >
        <SearchResultsSection searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
