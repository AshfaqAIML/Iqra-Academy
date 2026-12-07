import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { currentUser } from "@/server/auth/session";
import { myBookmarks } from "@/server/queries/student";
import { StudyItemRemoval } from "@/components/student/StudyItemRemoval";
import { EmptyState } from "@/components/ui/EmptyState";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";

export const metadata: Metadata = {
  title: "میری نشانیاں",
  description: "محفوظ نشانیاں اور ہائی لائٹس — صرف آپ کے لیے۔",
};

const KIND_UR: Record<string, string> = {
  BOOKMARK: "نشانی",
  HIGHLIGHT: "ہائی لائٹ",
};

async function BookmarksList({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  const user = await currentUser();
  if (!user) redirect("/login");
  const params = await searchParams;
  const page = Math.max(1, Number(params.page ?? "1") || 1);
  const { rows, total, pages } = await myBookmarks(user.id, { page });

  if (total === 0) {
    return (
      <EmptyState
        title="ابھی کوئی نشانی نہیں"
        body="مطالعے کے دوران کسی قطعے کو نشانی بنا لیجیے — یہاں محفوظ رہے گی۔"
      />
    );
  }

  return (
    <div className="space-y-4">
      <p className="text-sm text-ink-muted tabular-nums">
        کل {total} نشانیاں · صفحہ {page} از {pages}
      </p>
      <ul className="space-y-3">
        {rows.map((b) => (
          <li
            key={b.id}
            className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-line bg-surface-raised px-4 py-3 shadow-card"
          >
            <div className="min-w-0">
              <Link href={`/read/${b.lesson.uniqueLessonCode}`} className="font-bold hover:text-primary">
                {b.lesson.titleUr}
              </Link>
              <p className="mt-1 text-xs text-ink-muted">
                {b.lesson.book?.titleUr ?? ""} · {KIND_UR[b.kind] ?? b.kind} · بلاک {b.blockOrderIndex} ·{" "}
                {new Date(b.createdAt).toLocaleDateString("ur-PK")}
              </p>
              {b.noteUr && <p className="mt-1 text-sm leading-7 text-ink">{b.noteUr}</p>}
            </div>
            <StudyItemRemoval endpoint="/api/bookmarks" id={b.id} labelUr="حذف" />
          </li>
        ))}
      </ul>
      <nav className="flex items-center justify-between gap-3 text-sm" aria-label="صفحات">
        {page > 1 ? (
          <Link href={`/study/bookmarks?page=${page - 1}`} className="rounded-md border border-line px-3 py-1.5 hover:bg-surface-alt">
            → پچھلا
          </Link>
        ) : (
          <span />
        )}
        {page < pages ? (
          <Link href={`/study/bookmarks?page=${page + 1}`} className="rounded-md border border-line px-3 py-1.5 hover:bg-surface-alt">
            اگلا ←
          </Link>
        ) : (
          <span />
        )}
      </nav>
    </div>
  );
}

export default function BookmarksPage({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  return (
    <div dir="rtl" lang="ur" className="mx-auto max-w-4xl px-4 py-10">
      <Breadcrumbs
        items={[{ label: "ہوم", href: "/" }, { label: "میری مطالعہ لائبریری", href: "/study" }, { label: "نشانیاں" }]}
      />
      <h1 className="mb-2 text-3xl font-bold text-primary">میری نشانیاں</h1>
      <p className="mb-8 text-sm leading-7 text-ink-muted">نشانیاں اور ہائی لائٹس — مطالعے کے دوران محفوظ کی گئیں۔</p>
      <Suspense fallback={<p className="py-16 text-center text-base text-ink-muted">…لوڈ ہو رہا ہے</p>}>
        <BookmarksList searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
