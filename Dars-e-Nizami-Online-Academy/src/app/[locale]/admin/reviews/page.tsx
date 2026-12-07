import type { Metadata } from "next";
import { Suspense } from "react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import type { AppLocale } from "@/i18n/content";
import { prisma } from "@/server/db";
import { ReviewForm, type ReviewTarget } from "@/components/admin/ReviewForm";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";

interface PageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "admin.reviews" });
  return { title: t("title"), description: t("description") };
}

export default async function AdminReviewsPage({ params }: PageProps) {
  const locale = (await params).locale as AppLocale;
  setRequestLocale(locale);
  const tReviews = await getTranslations({ locale, namespace: "admin.reviews" });

  // The prisma reads are request-time: rendered inside a Suspense boundary.
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-5xl px-4 py-24 text-center text-base text-ink-muted">
          {tReviews("loading")}
        </div>
      }
    >
      <ReviewDesk locale={locale} />
    </Suspense>
  );
}

async function ReviewDesk({ locale }: { locale: AppLocale }) {
  const [t, tCommon, tNav, tNavItems] = await Promise.all([
    getTranslations({ locale, namespace: "admin.reviews" }),
    getTranslations({ locale, namespace: "admin.common" }),
    getTranslations({ locale, namespace: "admin.nav" }),
    getTranslations({ locale, namespace: "navigation.items" }),
  ]);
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

  const typeLabels: Record<string, string> = {
    ACADEMIC: tCommon("reviewType.ACADEMIC"),
    LANGUAGE_AR: tCommon("reviewType.LANGUAGE_AR"),
    LANGUAGE_UR: tCommon("reviewType.LANGUAGE_UR"),
  };
  const statusLabels: Record<string, string> = {
    PENDING: tCommon("assignmentStatus.PENDING"),
    ASSIGNED: tCommon("assignmentStatus.ASSIGNED"),
    COMPLETED: tCommon("assignmentStatus.COMPLETED"),
  };
  const outcomeLabels: Record<string, string> = {
    APPROVED: tCommon("outcome.APPROVED"),
    REJECTED: tCommon("outcome.REJECTED"),
    CORRECTIONS_REQUESTED: tCommon("outcome.CORRECTIONS_REQUESTED"),
  };

  const targets: ReviewTarget[] = assignments.map((a) => ({
    assignmentId: a.id,
    reviewType: a.reviewType as ReviewTarget["reviewType"],
    lessonTitleUr: a.lesson.titleUr,
    lessonCode: a.lesson.uniqueLessonCode,
    blockCount: a.lesson._count.blocks,
  }));

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <Breadcrumbs
        items={[
          { label: tNavItems("home"), href: "/" },
          { label: tNav("root"), href: "/admin" },
          { label: tNav("reviews") },
        ]}
      />

      <header className="mb-8">
        <h1 className="text-3xl font-bold text-primary">{t("title")}</h1>
        <p className="mt-2 max-w-3xl text-base leading-8 text-ink-muted">
          {t("lead")}
        </p>
      </header>

      <section className="space-y-4">
        <h2 className="flex items-center gap-3 text-xl font-bold text-primary">
          <span aria-hidden className="gold-rule inline-block w-8" />
          {t("queueHeading", { count: assignments.length })}
        </h2>
        {assignments.length === 0 && (
          <p className="rounded-lg border border-dashed border-line px-5 py-8 text-center text-ink-muted">
            {t("emptyPrefix")}
            <Link href="/admin/lessons" className="text-accent hover:underline">
              {t("emptyLink")}
            </Link>{" "}
            {t("emptySuffix")}
          </p>
        )}
        {assignments.map((a, i) => (
          <div key={a.id}>
            <p className="mb-1.5 text-sm">
              <span className="rounded-full bg-primary/10 px-3 py-0.5 text-xs font-bold text-primary">
                {typeLabels[a.reviewType] ?? a.reviewType}
              </span>{" "}
              <span className="text-ink-muted">
                {statusLabels[a.status] ?? a.status}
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
          {t("recentHeading")}
        </h2>
        {recentReviews.length === 0 ? (
          <p className="rounded-lg border border-dashed border-line px-5 py-6 text-center text-ink-muted">
            {t("recentEmpty")}
          </p>
        ) : (
          <div className="overflow-x-auto rounded-lg border border-line bg-surface-raised shadow-card">
            <table className="w-full min-w-[42rem] text-sm">
              <caption className="sr-only">{t("recentCaption")}</caption>
              <thead className="bg-surface-alt">
                <tr>
                  <th scope="col" className="px-4 py-3 text-start font-bold">{tCommon("lessonLabel")}</th>
                  <th scope="col" className="px-4 py-3 text-start font-bold">{tCommon("typeLabel")}</th>
                  <th scope="col" className="px-4 py-3 text-start font-bold">{t("columns.decision")}</th>
                  <th scope="col" className="px-4 py-3 text-start font-bold">{t("columns.verifications")}</th>
                  <th scope="col" className="px-4 py-3 text-start font-bold">{t("columns.reviewer")}</th>
                </tr>
              </thead>
              <tbody>
                {recentReviews.map((r) => (
                  <tr key={r.id} className="border-t border-line/80">
                    <td className="px-4 py-2.5">
                      <Link href={`/admin/lessons/${r.lesson.id}`} className="font-bold text-primary hover:underline">
                        <span dir="rtl" lang="ur" className="font-urdu">{r.lesson.titleUr}</span>
                      </Link>
                    </td>
                    <td className="px-4 py-2.5">{typeLabels[r.type] ?? r.type}</td>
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
                        {r.outcome ? outcomeLabels[r.outcome] ?? r.outcome : outcomeLabels.CORRECTIONS_REQUESTED}
                      </span>
                    </td>
                    <td className="px-4 py-2.5 text-xs">
                      {[
                        r.arabicQuotationVerified && t("checks.quotation"),
                        r.urduTranslationVerified && t("checks.translation"),
                        r.citationsVerified && t("checks.citation"),
                        r.copyrightVerified && t("checks.copyright"),
                      ]
                        .filter(Boolean)
                        .join(" ✓ ") || "—"}
                      {r.comments.length > 0 && (
                        <span className="ms-1 text-ink-muted">· {t("commentsCount", { count: r.comments.length })}</span>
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
