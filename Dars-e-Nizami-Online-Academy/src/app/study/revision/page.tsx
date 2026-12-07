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
  title: "میری ریویژن لسٹ",
  description: "دہرانے کے لیے منتخب کیے گئے اسباق۔",
};

async function RevisionList({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  const user = await currentUser();
  if (!user) redirect("/login");
  const params = await searchParams;
  const page = Math.max(1, Number(params.page ?? "1") || 1);
  const { rows, total, pages } = await myBookmarks(user.id, { kind: "REVISION", page });

  if (total === 0) {
    return (
      <EmptyState
        title="ریویژن لسٹ خالی ہے"
        body="سبق پڑھتے وقت «☆ ریویژن» بٹن سے اسے اس فہرست میں شامل کیجیے — امتحان سے پہلے دہرائیے۔"
      />
    );
  }

  return (
    <div className="space-y-4">
      <p className="text-sm text-ink-muted tabular-nums">
        کل {total} اسباق · صفحہ {page} از {pages}
      </p>
      <ul className="space-y-3">
        {rows.map((b) => (
          <li
            key={b.id}
            className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-accent/40 bg-accent/5 px-4 py-3"
          >
            <div className="min-w-0">
              <Link href={`/read/${b.lesson.uniqueLessonCode}`} className="font-bold hover:text-primary">
                {b.lesson.titleUr}
              </Link>
              <p className="mt-1 text-xs text-ink-muted">
                {b.lesson.book?.titleUr ?? ""} · شامل کرنے کی تاریخ{" "}
                {new Date(b.createdAt).toLocaleDateString("ur-PK")}
              </p>
            </div>
            <StudyItemRemoval endpoint="/api/bookmarks" id={b.id} labelUr="فہرست سے ہٹائیے" />
          </li>
        ))}
      </ul>
      <nav className="flex items-center justify-between gap-3 text-sm" aria-label="صفحات">
        {page > 1 ? (
          <Link href={`/study/revision?page=${page - 1}`} className="rounded-md border border-line px-3 py-1.5 hover:bg-surface-alt">
            → پچھلا
          </Link>
        ) : (
          <span />
        )}
        {page < pages ? (
          <Link href={`/study/revision?page=${page + 1}`} className="rounded-md border border-line px-3 py-1.5 hover:bg-surface-alt">
            اگلا ←
          </Link>
        ) : (
          <span />
        )}
      </nav>
    </div>
  );
}

export default function RevisionPage({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  return (
    <div dir="rtl" lang="ur" className="mx-auto max-w-4xl px-4 py-10">
      <Breadcrumbs
        items={[{ label: "ہوم", href: "/" }, { label: "میری مطالعہ لائبریری", href: "/study" }, { label: "ریویژن لسٹ" }]}
      />
      <h1 className="mb-2 text-3xl font-bold text-primary">میری ریویژن لسٹ</h1>
      <p className="mb-8 text-sm leading-7 text-ink-muted">
        جو اسباق آپ نے دوبارہ پڑھنے کے لیے منتخب کیے — سبق کھول کر «☆ ریویژن» دبائیے تاکہ یہاں شامل ہو جائے۔
      </p>
      <Suspense fallback={<p className="py-16 text-center text-base text-ink-muted">…لوڈ ہو رہا ہے</p>}>
        <RevisionList searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
