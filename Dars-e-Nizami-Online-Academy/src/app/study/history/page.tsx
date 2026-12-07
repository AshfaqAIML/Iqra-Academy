import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { currentUser } from "@/server/auth/session";
import { myHistory } from "@/server/queries/student";
import { EmptyState } from "@/components/ui/EmptyState";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";

export const metadata: Metadata = {
  title: "مطالعہ کی تاریخ",
  description: "آپ نے کب کون سا سبق کھولا اور کہاں تک پڑھا۔",
};

async function HistoryList({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  const user = await currentUser();
  if (!user) redirect("/login");
  const params = await searchParams;
  const page = Math.max(1, Number(params.page ?? "1") || 1);
  const { rows, total, pages } = await myHistory(user.id, page);

  if (total === 0) {
    return <EmptyState title="ابھی کوئی مطالعہ ریکارڈ نہیں" body="کوئی سبق کھولیے — سرگرمی خود بخود محفوظ ہوتی ہے۔" />;
  }

  return (
    <div className="space-y-4">
      <p className="text-sm text-ink-muted tabular-nums">
        کل {total} مطالعہ · صفحہ {page} از {pages}
      </p>
      <ul className="space-y-3">
        {rows.map((h) => (
          <li
            key={h.id}
            className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-line bg-surface-raised px-4 py-3 shadow-card"
          >
            <div className="min-w-0">
              <Link href={`/read/${h.lesson.uniqueLessonCode}`} className="font-bold hover:text-primary">
                {h.lesson.titleUr}
              </Link>
              <p className="mt-1 text-xs text-ink-muted">
                {h.lesson.book?.titleUr ?? ""} ·{" "}
                {new Date(h.openedAt).toLocaleString("ur-PK", { dateStyle: "medium", timeStyle: "short" })}
                {h.lastSeenBlock ? ` · آخری بلاک ${h.lastSeenBlock}` : ""}
                {h.secondsSpent ? ` · ${Math.max(1, Math.round(h.secondsSpent / 60))} منٹ` : ""}
              </p>
            </div>
            <Link href={`/read/${h.lesson.uniqueLessonCode}`} className="text-xs font-bold text-accent">
              دوبارہ کھولیے →
            </Link>
          </li>
        ))}
      </ul>
      <nav className="flex items-center justify-between gap-3 text-sm" aria-label="صفحات">
        {page > 1 ? (
          <Link href={`/study/history?page=${page - 1}`} className="rounded-md border border-line px-3 py-1.5 hover:bg-surface-alt">
            → پچھلا
          </Link>
        ) : (
          <span />
        )}
        {page < pages ? (
          <Link href={`/study/history?page=${page + 1}`} className="rounded-md border border-line px-3 py-1.5 hover:bg-surface-alt">
            اگلا ←
          </Link>
        ) : (
          <span />
        )}
      </nav>
    </div>
  );
}

export default function HistoryPage({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  return (
    <div dir="rtl" lang="ur" className="mx-auto max-w-4xl px-4 py-10">
      <Breadcrumbs
        items={[{ label: "ہوم", href: "/" }, { label: "میری مطالعہ لائبریری", href: "/study" }, { label: "مطالعہ کی تاریخ" }]}
      />
      <h1 className="mb-2 text-3xl font-bold text-primary">مطالعہ کی تاریخ</h1>
      <p className="mb-8 text-sm leading-7 text-ink-muted">
        سبق کھولنا مکمل کرنا نہیں — یہ صرف سرگرمی کا ریکارڈ ہے، کوئی فیصلہ نہیں۔
      </p>
      <Suspense fallback={<p className="py-16 text-center text-base text-ink-muted">…لوڈ ہو رہا ہے</p>}>
        <HistoryList searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
