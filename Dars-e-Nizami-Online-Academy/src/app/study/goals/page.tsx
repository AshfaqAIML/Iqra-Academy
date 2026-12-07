import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { currentUser } from "@/server/auth/session";
import { myGoal } from "@/server/queries/student";
import { GoalPlanner, type GoalStats } from "@/components/student/GoalPlanner";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";

export const metadata: Metadata = {
  title: "میرے اہدافِ مطالعہ",
  description: "روزانہ اور ہفتہ وار مطالعہ کے ہدف اور مسلسل مطالعہ کے اعداد۔",
};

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

export default function GoalsPage() {
  return (
    <div dir="rtl" lang="ur" className="mx-auto max-w-3xl px-4 py-10">
      <Breadcrumbs
        items={[{ label: "ہوم", href: "/" }, { label: "میری مطالعہ لائبریری", href: "/study" }, { label: "اہدافِ مطالعہ" }]}
      />
      <h1 className="mb-2 text-3xl font-bold text-primary">میرے اہدافِ مطالعہ</h1>
      <p className="mb-8 text-sm leading-7 text-ink-muted">
        مطالعہ کی رفتار آپ کی اپنی ہے — اعداد صرف آپ کی رہنمائی کے لیے ہیں، پریشر کے لیے نہیں۔
      </p>
      <Suspense fallback={<p className="py-16 text-center text-base text-ink-muted">…لوڈ ہو رہا ہے</p>}>
        <Goals />
      </Suspense>
    </div>
  );
}
