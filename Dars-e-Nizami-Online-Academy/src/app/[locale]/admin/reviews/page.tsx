import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { prisma } from "@/server/db";
import { ReviewForm, type ReviewTarget } from "@/components/admin/ReviewForm";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";

export const metadata: Metadata = {
  title: "جائزہ ڈیسک",
  description: "علمی و لسانی جائزے کی قطار، تصدیقی چیک لسٹ اور فیصلے۔",
};

const TYPE_LABELS: Record<string, string> = {
  ACADEMIC: "علمی جائزہ",
  LANGUAGE_AR: "لسانی جائزہ (عربی)",
  LANGUAGE_UR: "لسانی جائزہ (اردو)",
};
const STATUS_LABELS: Record<string, string> = {
  PENDING: "منتظر",
  ASSIGNED: "سونپا گیا",
  COMPLETED: "مکمل",
};

export default function AdminReviewsPage() {
  return (
    <Suspense
      fallback={
        <div dir="rtl" lang="ur" className="mx-auto max-w-5xl px-4 py-24 text-center text-base text-ink-muted">
          …جائزہ ڈیسک لوڈ ہو رہا ہے
        </div>
      }
    >
      <ReviewDesk />
    </Suspense>
  );
}

async function ReviewDesk() {
  const [assignments, recentReviews] = await Promise.all([
    prisma.reviewAssignment.findMany({
      where: { status: { not: "COMPLETED" } },
      include: {
        lesson: {
          select: {
            id: true,
            titleUr: true,
            uniqueLessonCode: true,
            publicationStatus: true,
            _count: { select: { blocks: true } },
          },
        },
      },
      orderBy: { createdAt: "asc" },
      take: 20,
    }),
    prisma.contentReview.findMany({
      orderBy: { createdAt: "desc" },
      take: 10,
      include: {
        lesson: { select: { id: true, titleUr: true, uniqueLessonCode: true } },
        comments: true,
      },
    }),
  ]);

  // assignee/reviewer are raw FK columns (no relation) — resolve names once.
  const userIds = [
    ...new Set(
      [
        ...assignments.map((a) => a.assigneeId),
        ...recentReviews.map((r) => r.reviewerId),
      ].filter(Boolean) as string[],
    ),
  ];
  const users = userIds.length
    ? await prisma.user.findMany({
        where: { id: { in: userIds } },
        select: { id: true, profile: { select: { displayName: true } } },
      })
    : [];
  const nameById = new Map(users.map((u) => [u.id, u.profile?.displayName ?? "—"]));

  const targets: ReviewTarget[] = assignments.map((a) => ({
    assignmentId: a.id,
    reviewType: a.reviewType as ReviewTarget["reviewType"],
    lessonTitleUr: a.lesson.titleUr,
    lessonCode: a.lesson.uniqueLessonCode,
    blockCount: a.lesson._count.blocks,
  }));

  return (
    <div dir="rtl" lang="ur" className="mx-auto max-w-5xl px-4 py-10">
      <Breadcrumbs
        items={[
          { label: "ہوم", href: "/" },
          { label: "انتظامی سیکشن", href: "/admin" },
          { label: "جائزہ ڈیسک" },
        ]}
      />

      <header className="mb-8">
        <h1 className="text-3xl font-bold text-primary">جائزہ ڈیسک</h1>
        <p className="mt-2 max-w-3xl text-base leading-8 text-ink-muted">
          علمی اور لسانی جائزے الگ الگ ہیں — دونوں منظوریوں کے بغیر کوئی سبق شائع نہیں ہو
          سکتا۔ ہر فیصلے کے ساتھ تصدیقی چیک لسٹ (اقتباسات، تراجم، حوالے، کاپی رائٹ) اور
          بلاک پر مبنی تبصرے محفوظ ہوتے ہیں۔
        </p>
      </header>

      <section className="space-y-4">
        <h2 className="flex items-center gap-3 text-xl font-bold text-primary">
          <span aria-hidden className="gold-rule inline-block w-8" />
          زیرِ جائزہ ({assignments.length})
        </h2>
        {assignments.length === 0 && (
          <p className="rounded-lg border border-dashed border-line px-5 py-8 text-center text-ink-muted">
            فی الحال کوئی جائزہ زیرِ التوا نہیں — اسباق{" "}
            <Link href="/admin/lessons" className="text-accent hover:underline">
              یہاں سے
            </Link>{" "}
            جائزے کے لیے پیش کریں۔
          </p>
        )}
        {assignments.map((a, i) => (
          <div key={a.id}>
            <p className="mb-1.5 text-sm">
              <span className="rounded-full bg-primary/10 px-3 py-0.5 text-xs font-bold text-primary">
                {TYPE_LABELS[a.reviewType] ?? a.reviewType}
              </span>{" "}
              <span className="text-ink-muted">
                {STATUS_LABELS[a.status] ?? a.status}
                {a.assigneeId && nameById.get(a.assigneeId) ? ` · ${nameById.get(a.assigneeId)}` : ""}
              </span>
            </p>
            <ReviewForm target={targets[i]} />
          </div>
        ))}
      </section>

      <section className="mt-10">
        <h2 className="mb-4 flex items-center gap-3 text-xl font-bold text-primary">
          <span aria-hidden className="gold-rule inline-block w-8" />
          حالیہ فیصلے
        </h2>
        {recentReviews.length === 0 ? (
          <p className="rounded-lg border border-dashed border-line px-5 py-6 text-center text-ink-muted">
            ابھی کوئی فیصلہ ریکارڈ نہیں ہوا۔
          </p>
        ) : (
          <div className="overflow-x-auto rounded-lg border border-line bg-surface-raised shadow-card">
            <table className="w-full min-w-[42rem] text-sm">
              <caption className="sr-only">حالیہ جائزوں کے فیصلے مع تصدیقی نشانات</caption>
              <thead className="bg-surface-alt">
                <tr>
                  <th scope="col" className="px-4 py-3 text-start font-bold">سبق</th>
                  <th scope="col" className="px-4 py-3 text-start font-bold">قسم</th>
                  <th scope="col" className="px-4 py-3 text-start font-bold">فیصلہ</th>
                  <th scope="col" className="px-4 py-3 text-start font-bold">تصدیقات</th>
                  <th scope="col" className="px-4 py-3 text-start font-bold">جائزہ کار</th>
                </tr>
              </thead>
              <tbody>
                {recentReviews.map((r) => (
                  <tr key={r.id} className="border-t border-line/80">
                    <td className="px-4 py-2.5">
                      <Link href={`/admin/lessons/${r.lesson.id}`} className="font-bold text-primary hover:underline">
                        {r.lesson.titleUr}
                      </Link>
                    </td>
                    <td className="px-4 py-2.5">{TYPE_LABELS[r.type] ?? r.type}</td>
                    <td className="px-4 py-2.5">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                          r.outcome === "APPROVED"
                            ? "bg-success/10 text-success"
                            : r.outcome === "REJECTED"
                              ? "bg-danger/10 text-danger"
                              : "bg-warning/10 text-warning"
                        }`}
                      >
                        {r.outcome === "APPROVED" ? "منظور" : r.outcome === "REJECTED" ? "مسترد" : "تصحیح طلب"}
                      </span>
                    </td>
                    <td className="px-4 py-2.5 text-xs">
                      {[
                        r.arabicQuotationVerified && "اقتباس",
                        r.urduTranslationVerified && "ترجمہ",
                        r.citationsVerified && "حوالہ",
                        r.copyrightVerified && "کاپی رائٹ",
                      ]
                        .filter(Boolean)
                        .join(" ✓ ") || "—"}
                      {r.comments.length > 0 && (
                        <span className="ms-1 text-ink-muted">· {r.comments.length} تبصرے</span>
                      )}
                    </td>
                    <td className="px-4 py-2.5">{nameById.get(r.reviewerId) ?? "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
