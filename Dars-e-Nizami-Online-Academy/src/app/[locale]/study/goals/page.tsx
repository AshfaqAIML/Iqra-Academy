import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { currentUser } from "@/server/auth/session";
import { myGoal } from "@/server/queries/student";
import { GoalPlanner, type GoalStats } from "@/components/student/GoalPlanner";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import type { AppLocale } from "@/i18n/content";

interface PageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "study" });
  return { title: t("sections.goals.title"), description: t("goalsMetaDescription") };
}

async function Goals() {
  const user = await currentUser();
  if (!user) redirect("/login");
  const stats = await myGoal(user.id);
  const goalStats: GoalStats = {
    hasGoal: Boolean(stats.goal),
    targetLessonsPerDay: stats.goal?.targetLessonsPerDay ?? null,
    targetLessonsPerWeek: stats.goal?.targetLessonsPerWeek ?? null,
    streak: stats.streak,
    todayCompleted: stats.todayCompleted,
    weekCompleted: stats.weekCompleted,
    totalCompleted: stats.totalCompleted,
    totalMinutes: stats.totalMinutes,
    weekSessions: stats.weekSessions,
  };
  return <GoalPlanner stats={goalStats} />;
}

export default async function GoalsPage({ params }: PageProps) {
  const locale = (await params).locale as AppLocale;
  setRequestLocale(locale);
  const [t, tCommon] = await Promise.all([
    getTranslations({ locale, namespace: "study" }),
    getTranslations({ locale, namespace: "common" }),
  ]);

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <Breadcrumbs
        items={[
          { label: tCommon("home"), href: "/" },
          { label: t("title"), href: "/study" },
          { label: t("sections.goals.title") },
        ]}
      />
      <h1 className="mb-2 text-3xl font-bold text-primary">{t("sections.goals.title")}</h1>
      <p className="mb-8 text-sm leading-7 text-ink-muted">{t("goalsLead")}</p>
      <Suspense fallback={<p className="py-16 text-center text-base text-ink-muted">{tCommon("loading")}</p>}>
        <Goals />
      </Suspense>
    </div>
  );
}
