import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { currentUser } from "@/server/auth/session";
import { myCompletedLessons } from "@/server/queries/student";
import { EmptyState } from "@/components/ui/EmptyState";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";

export const metadata: Metadata = {
  title: "میرے مکمل اسباق",
  description: "جن اسباق کو آپ نے خود مکمل کیا۔",
};

async function CompletedList({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  const user = await currentUser();
  if (!user) redirect("/login");
  const params = await searchParams;
  const page = Math.max(1, Number(params.page ?? "1") || 1);
  const { rows, total, pages } = await myCompletedLessons(user.id, page);

  if (total === 0) {
    return (
      <EmptyState
        title="ابھی کوئی سبق مکمل نہیں"
        body="سبق پڑھنے کے بعد «سبق مکمل کریں» سے خود مکمل کیجیے — کھولنا خود مکمل نہیں ہوتا۔"
      />
    );
  }

  return (
    <div className="space-y-4">
      <p className="text-sm text-ink-muted tabular-nums">
        کل {total} مکمل اسباق · صفحہ {page} از {pages}
      </p>
      <ul className="space-y-3">
        {rows.map((r) => (
          <li
            key={r.id}
            className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-line bg-surface-raised px-4 py-3 shadow-card"
          >
            <div className="min-w-0">
              <Link href={`/read/${r.lesson.uniqueLessonCode}`} className="font-bold hover:text-primary">
                {r.lesson.titleUr}
              </Link>
              <p className="mt-1 text-xs text-ink-muted">
                {r.lesson.book?.titleUr ?? ""} · {r.lesson.subject?.nameUr ?? ""} ·{" "}
                {r.completedAt ? new Date(r.completedAt).toLocaleDateString("ur-PK") : ""}
              </p>
            </div>
            <Link href={`/read/${r.lesson.uniqueLessonCode}`} className="text-xs font-bold text-accent">
              دوبارہ پڑھیے →
            </Link>
          </li>
        ))}
      </ul>
      <nav className="flex items-center justify-between gap-3 text-sm" aria-label="صفحات">
        {page > 1 ? (
          <Link href={`/study/completed?page=${page - 1}`} className="rounded-md border border-line px-3 py-1.5 hover:bg-surface-alt">
            → پچھلا
          </Link>
        ) : (
          <span />
        )}
        {page < pages ? (
          <Link href={`/study/completed?page=${page + 1}`} className="rounded-md border border-line px-3 py-1.5 hover:bg-surface-alt">
            اگلا ←
          </Link>
        ) : (
          <span />
        )}
      </nav>
    </div>
  );
}

export default function CompletedPage({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  return (
    <div dir="rtl" lang="ur" className="mx-auto max-w-4xl px-4 py-10">
      <Breadcrumbs
        items={[{ label: "ہوم", href: "/" }, { label: "میری مطالعہ لائبریری", href: "/study" }, { label: "مکمل اسباق" }]}
      />
      <h1 className="mb-2 text-3xl font-bold text-primary">میرے مکمل اسباق</h1>
      <p className="mb-8 text-sm leading-7 text-ink-muted">
        صرف وہی اسباق جو آپ نے پڑھ کر خود مکمل کیے — کھولنے سے سبق مکمل نہیں ہوتا۔
      </p>
      <Suspense fallback={<p className="py-16 text-center text-base text-ink-muted">…لوڈ ہو رہا ہے</p>}>
        <CompletedList searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
