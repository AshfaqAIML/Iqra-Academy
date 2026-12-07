import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { currentUser } from "@/server/auth/session";
import { myNotes } from "@/server/queries/student";
import { StudyItemRemoval } from "@/components/student/StudyItemRemoval";
import { EmptyState } from "@/components/ui/EmptyState";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";

export const metadata: Metadata = {
  title: "میرے ذاتی نوٹس",
  description: "سبق بہ سبق آپ کی ذاتی تحریریں — صرف آپ کے لیے محفوظ۔",
};

async function NotesList({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  const user = await currentUser();
  if (!user) redirect("/login");
  const params = await searchParams;
  const page = Math.max(1, Number(params.page ?? "1") || 1);
  const { rows, total, pages } = await myNotes(user.id, page);

  if (total === 0) {
    return (
      <EmptyState
        title="ابھی کوئی نوٹ نہیں"
        body="سبق پڑھتے ہوئے «نوٹ» بٹن سے اپنی بات درج کیجیے — نوٹ سرور پر محفوظ ہوتے ہیں، صرف آپ دیکھ سکتے ہیں۔"
      />
    );
  }

  return (
    <div className="space-y-4">
      <p className="text-sm text-ink-muted tabular-nums">
        کل {total} نوٹس · صفحہ {page} از {pages}
      </p>
      <ul className="space-y-3">
        {rows.map((n) => (
          <li
            key={n.id}
            className="rounded-lg border border-line bg-surface-raised px-4 py-3 shadow-card"
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <Link href={`/read/${n.lesson.uniqueLessonCode}`} className="font-bold hover:text-primary">
                  {n.lesson.titleUr}
                </Link>
                {n.blockOrderIndex !== null && (
                  <span className="ms-2 text-xs text-ink-muted">بلاک {n.blockOrderIndex}</span>
                )}
              </div>
              <StudyItemRemoval endpoint="/api/notes" id={n.id} labelUr="حذف" />
            </div>
            <p className="mt-2 whitespace-pre-wrap text-base leading-8 text-ink">{n.bodyUr}</p>
            <p className="mt-2 text-xs text-ink-muted tabular-nums">
              {new Date(n.updatedAt).toLocaleString("ur-PK", { dateStyle: "medium", timeStyle: "short" })}
            </p>
          </li>
        ))}
      </ul>
      <nav className="flex items-center justify-between gap-3 text-sm" aria-label="صفحات">
        {page > 1 ? (
          <Link href={`/notes?page=${page - 1}`} className="rounded-md border border-line px-3 py-1.5 hover:bg-surface-alt">
            → پچھلا
          </Link>
        ) : (
          <span />
        )}
        {page < pages ? (
          <Link href={`/notes?page=${page + 1}`} className="rounded-md border border-line px-3 py-1.5 hover:bg-surface-alt">
            اگلا ←
          </Link>
        ) : (
          <span />
        )}
      </nav>
    </div>
  );
}

export default function NotesPage({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  return (
    <div dir="rtl" lang="ur" className="mx-auto max-w-4xl px-4 py-10">
      <Breadcrumbs
        items={[{ label: "ہوم", href: "/" }, { label: "میری مطالعہ لائبریری", href: "/study" }, { label: "میرے نوٹس" }]}
      />
      <h1 className="mb-2 text-3xl font-bold text-primary">میرے ذاتی نوٹس</h1>
      <p className="mb-8 text-sm leading-7 text-ink-muted">
        آپ کی نجی تحریریں، سبق بہ سبق محفوظ — یہ نوٹس صرف آپ کے اکاؤنٹ میں نظر آتے ہیں۔
      </p>
      <Suspense fallback={<p className="py-16 text-center text-base text-ink-muted">…لوڈ ہو رہا ہے</p>}>
        <NotesList searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
