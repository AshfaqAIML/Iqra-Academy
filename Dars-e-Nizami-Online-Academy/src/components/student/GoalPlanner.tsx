"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { ProgressBar } from "@/components/ui/ProgressBar";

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
        const issue = data.issues?.[0]?.message;
        setError(issue ? `درست نہیں: ${issue}` : (data.errorUr ?? "ہدف محفوظ نہیں ہو سکا"));
        return;
      }
      router.refresh();
    } catch {
      setError("رابطہ ناکام رہا — دوبارہ کوشش کیجیے");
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
      <CardHeader
        title="اہدافِ مطالعہ"
        description="روزانہ اور ہفتہ وار ہدف مقرر کیجیے — مطالعے کی رفتار آپ کی، موازنہ کسی سے نہیں۔"
      />
      <CardBody className="space-y-5">
        <div className="grid grid-cols-3 gap-3 text-center">
          <div className="rounded-lg border border-line bg-surface-alt/40 px-2 py-3">
            <p className="text-3xl font-bold tabular-nums text-primary">{stats.streak}</p>
            <p className="mt-1 text-xs leading-5 text-ink-muted">مسلسل مطالعہ (دن)</p>
          </div>
          <div className="rounded-lg border border-line bg-surface-alt/40 px-2 py-3">
            <p className="text-3xl font-bold tabular-nums text-primary">{stats.todayCompleted}</p>
            <p className="mt-1 text-xs leading-5 text-ink-muted">آج مکمل اسباق</p>
          </div>
          <div className="rounded-lg border border-line bg-surface-alt/40 px-2 py-3">
            <p className="text-3xl font-bold tabular-nums text-primary">{stats.weekCompleted}</p>
            <p className="mt-1 text-xs leading-5 text-ink-muted">اس ہفتے مکمل</p>
          </div>
        </div>

        {stats.hasGoal && (
          <div className="space-y-3">
            {stats.targetLessonsPerDay ? (
              <ProgressBar value={dayPct} label="آج کا ہدف" />
            ) : null}
            {stats.targetLessonsPerWeek ? (
              <ProgressBar value={weekPct} label="ہفتہ وار ہدف" />
            ) : null}
            <p className="text-xs leading-6 text-ink-muted">
              کل مطالعہ: {stats.totalCompleted} اسباق · تقریباً {stats.totalMinutes} منٹ ·
              اس ہفتے {stats.weekSessions} مرتبہ مطالعہ شروع کیا۔
            </p>
          </div>
        )}

        <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto]">
          <label className="space-y-1.5">
            <span className="block text-sm font-bold">روزانہ اسباق</span>
            <input
              type="number"
              min={1}
              max={50}
              inputMode="numeric"
              value={daily}
              onChange={(e) => setDaily(e.target.value)}
              placeholder="مثلاً 2"
              className="w-full rounded-md border border-line bg-surface-raised px-3 py-2 text-base focus:border-primary focus:outline-none"
            />
          </label>
          <label className="space-y-1.5">
            <span className="block text-sm font-bold">ہفتہ وار اسباق</span>
            <input
              type="number"
              min={1}
              max={300}
              inputMode="numeric"
              value={weekly}
              onChange={(e) => setWeekly(e.target.value)}
              placeholder="مثلاً 12"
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
              {busy ? "…انتظار" : stats.hasGoal ? "تجدید کیجیے" : "ہدف مقرر کیجیے"}
            </button>
            {stats.hasGoal && (
              <button
                type="button"
                disabled={busy}
                onClick={pause}
                className="rounded-md border border-line px-3 py-2.5 text-sm hover:bg-surface-raised"
              >
                موقوف
              </button>
            )}
          </div>
        </div>
        {error && (
          <p role="alert" className="rounded-md bg-danger/10 px-4 py-2 text-sm text-danger">
            {error}
          </p>
        )}
        <p className="text-xs leading-6 text-ink-muted">
          مسلسل مطالعہ بہت اچھی عادت ہے، مگر وقفہ اور آرام بھی تعلیم کا حصہ ہیں — تھکاوٹ میں مطالعہ چھوڑ دینا
          کوتاہی نہیں، دانشمندی ہے۔
        </p>
      </CardBody>
    </Card>
  );
}
