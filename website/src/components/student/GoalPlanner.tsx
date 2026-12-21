"use client";

import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { useState } from "react";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { apiErrorMessage, apiValidationIssue } from "@/lib/api-error";

export interface GoalStats {
  hasGoal: boolean;
  targetLessonsPerDay: number | null;
  targetLessonsPerWeek: number | null;
  streak: number;
  todayCompleted: number;
  weekCompleted: number;
  totalCompleted: number;
  totalMinutes: number;
  weekSessions: number;
}

/**
 * Study planner (Prompt 8 §7): daily/weekly goals with learning streaks and
 * gentle statistics — deliberately free of pressure language.
 */
export function GoalPlanner({ stats }: { stats: GoalStats }) {
  const router = useRouter();
  const t = useTranslations("study.goal");
  const tAuth = useTranslations("auth.register");
  const tErrors = useTranslations("errors");
  const [daily, setDaily] = useState<string>(stats.targetLessonsPerDay?.toString() ?? "");
  const [weekly, setWeekly] = useState<string>(stats.targetLessonsPerWeek?.toString() ?? "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const save = async () => {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/goals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...(daily.trim() ? { targetLessonsPerDay: Number(daily) } : {}),
          ...(weekly.trim() ? { targetLessonsPerWeek: Number(weekly) } : {}),
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        const issue = apiValidationIssue(data);
        setError(issue ? tAuth("invalid", { issue }) : (apiErrorMessage(data) ?? tErrors("network")));
        return;
      }
      router.refresh();
    } catch {
      setError(tErrors("network"));
    } finally {
      setBusy(false);
    }
  };

  const pause = async () => {
    setBusy(true);
    try {
      await fetch("/api/goals", { method: "PUT" });
      router.refresh();
    } finally {
      setBusy(false);
    }
  };

  const dayPct = stats.targetLessonsPerDay
    ? Math.min(100, (stats.todayCompleted / stats.targetLessonsPerDay) * 100)
    : 0;
  const weekPct = stats.targetLessonsPerWeek
    ? Math.min(100, (stats.weekCompleted / stats.targetLessonsPerWeek) * 100)
    : 0;

  return (
    <Card>
      <CardHeader title={t("title")} description={t("description")} />
      <CardBody className="space-y-5">
        <div className="grid grid-cols-3 gap-3 text-center">
          <div className="rounded-lg border border-line bg-surface-alt/40 px-2 py-3">
            <p className="text-3xl font-bold tabular-nums text-primary">{stats.streak}</p>
            <p className="mt-1 text-xs leading-5 text-ink-muted">{t("streak")}</p>
          </div>
          <div className="rounded-lg border border-line bg-surface-alt/40 px-2 py-3">
            <p className="text-3xl font-bold tabular-nums text-primary">{stats.todayCompleted}</p>
            <p className="mt-1 text-xs leading-5 text-ink-muted">{t("todayCompleted")}</p>
          </div>
          <div className="rounded-lg border border-line bg-surface-alt/40 px-2 py-3">
            <p className="text-3xl font-bold tabular-nums text-primary">{stats.weekCompleted}</p>
            <p className="mt-1 text-xs leading-5 text-ink-muted">{t("weekCompleted")}</p>
          </div>
        </div>

        {stats.hasGoal && (
          <div className="space-y-3">
            {stats.targetLessonsPerDay ? (
              <ProgressBar value={dayPct} label={t("dailyTarget")} />
            ) : null}
            {stats.targetLessonsPerWeek ? (
              <ProgressBar value={weekPct} label={t("weeklyTarget")} />
            ) : null}
            <p className="text-xs leading-6 text-ink-muted">
              {t("totalsLine", {
                lessons: stats.totalCompleted,
                minutes: stats.totalMinutes,
                sessions: stats.weekSessions,
              })}
            </p>
          </div>
        )}

        <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto]">
          <label className="space-y-1.5">
            <span className="block text-sm font-bold">{t("dailyLessons")}</span>
            <input
              type="number"
              min={1}
              max={50}
              inputMode="numeric"
              value={daily}
              onChange={(e) => setDaily(e.target.value)}
              placeholder={t("dailyPlaceholder")}
              className="w-full rounded-md border border-line bg-surface-raised px-3 py-2 text-base focus:border-primary focus:outline-none"
            />
          </label>
          <label className="space-y-1.5">
            <span className="block text-sm font-bold">{t("weeklyLessons")}</span>
            <input
              type="number"
              min={1}
              max={300}
              inputMode="numeric"
              value={weekly}
              onChange={(e) => setWeekly(e.target.value)}
              placeholder={t("weeklyPlaceholder")}
              className="w-full rounded-md border border-line bg-surface-raised px-3 py-2 text-base focus:border-primary focus:outline-none"
            />
          </label>
          <div className="flex items-end gap-2">
            <button
              type="button"
              disabled={busy || (!daily.trim() && !weekly.trim())}
              onClick={save}
              className="rounded-md bg-primary px-5 py-2.5 text-base font-bold text-on-primary transition-colors hover:bg-primary-soft disabled:opacity-50"
            >
              {busy ? "…" : stats.hasGoal ? t("renewGoal") : t("setGoal")}
            </button>
            {stats.hasGoal && (
              <button
                type="button"
                disabled={busy}
                onClick={pause}
                className="rounded-md border border-line px-3 py-2.5 text-sm hover:bg-surface-raised"
              >
                {t("pauseGoal")}
              </button>
            )}
          </div>
        </div>
        {error && (
          <p role="alert" className="rounded-md bg-danger/10 px-4 py-2 text-sm text-danger">
            {error}
          </p>
        )}
        <p className="text-xs leading-6 text-ink-muted">{t("note")}</p>
      </CardBody>
    </Card>
  );
}
