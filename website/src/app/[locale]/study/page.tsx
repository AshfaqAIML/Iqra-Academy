import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { currentUser } from "@/server/auth/session";
import { studyLibraryCounts } from "@/server/queries/student";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import type { AppLocale } from "@/i18n/content";

interface PageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "study" });
  return { title: t("title"), description: t("metaDescription") };
}

async function StudyHub({ locale }: { locale: AppLocale }) {
  const user = await currentUser();
  if (!user) redirect("/login");
  const t = await getTranslations({ locale, namespace: "study" });
  const counts = await studyLibraryCounts(user.id);

  // Interface labels from the dictionary; icons are structural data only.
  const SECTIONS = [
    { href: "/study/bookmarks", title: t("sections.bookmarks.title"), desc: t("sections.bookmarks.desc"), icon: "✦" },
    { href: "/notes", title: t("sections.notes.title"), desc: t("sections.notes.desc"), icon: "✎" },
    { href: "/study/history", title: t("sections.history.title"), desc: t("sections.history.desc"), icon: "⏱" },
    { href: "/study/revision", title: t("sections.revision.title"), desc: t("sections.revision.desc"), icon: "↻" },
    { href: "/study/completed", title: t("sections.completed.title"), desc: t("sections.completed.desc"), icon: "✓" },
    { href: "/vocabulary", title: t("sections.vocabulary.title"), desc: t("sections.vocabulary.desc"), icon: "غ" },
    { href: "/study/goals", title: t("sections.goals.title"), desc: t("sections.goals.desc"), icon: "★" },
  ];

  const countFor = (href: string) =>
    href === "/study/bookmarks"
      ? counts.bookmarks + counts.highlights
      : href === "/notes"
        ? counts.notes
        : href === "/study/history"
          ? counts.history
          : href === "/study/revision"
            ? counts.revision
            : href === "/study/completed"
              ? counts.completed
              : href === "/vocabulary"
                ? counts.vocabulary
                : null;

  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {SECTIONS.map((s) => (
        <Link
          key={s.href}
          href={s.href}
          className="group rounded-lg border border-line bg-surface-raised p-5 shadow-card transition-colors hover:border-primary/50"
        >
          <div className="flex items-center justify-between gap-3">
            <span aria-hidden className="grid size-11 place-items-center rounded-full bg-primary/10 text-xl text-primary">
              {s.icon}
            </span>
            {countFor(s.href) !== null && (
              <span className="rounded-full bg-surface-alt px-3 py-1 text-sm font-bold tabular-nums text-ink-muted">
                {countFor(s.href)}
              </span>
            )}
          </div>
          <h2 className="mt-3 text-lg font-bold text-ink group-hover:text-primary">{s.title}</h2>
          <p className="mt-1 text-sm text-ink-muted">{s.desc}</p>
        </Link>
      ))}
    </div>
  );
}

export default async function StudyPage({ params }: PageProps) {
  const locale = (await params).locale as AppLocale;
  setRequestLocale(locale);
  const [t, tCommon] = await Promise.all([
    getTranslations({ locale, namespace: "study" }),
    getTranslations({ locale, namespace: "common" }),
  ]);

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <Breadcrumbs items={[{ label: tCommon("home"), href: "/" }, { label: t("title") }]} />
      <h1 className="mb-2 text-3xl font-bold text-primary">{t("title")}</h1>
      <p className="mb-8 text-sm leading-7 text-ink-muted">{t("lead")}</p>
      <Suspense fallback={<p className="py-16 text-center text-base text-ink-muted">{tCommon("loading")}</p>}>
        <StudyHub locale={locale} />
      </Suspense>
    </div>
  );
}
