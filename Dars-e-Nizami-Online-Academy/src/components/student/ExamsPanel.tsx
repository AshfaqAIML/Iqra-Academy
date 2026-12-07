"use client";

import { useEffect, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { apiErrorMessage } from "@/lib/api-error";
import { Card, CardBody } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";

/** Student exam list + attempt history (GET /api/exams). */
type ListExam = {
  id: string;
  slug: string;
  titleUr: string;
  scope: string;
  timeLimitMinutes: number;
  totalMarks: number;
  passingScore: number;
  maxAttempts: number;
  questionCount: number;
  attemptsUsed: number;
  bestScore: number | null;
  hasPassed: boolean;
  openAttemptId: string | null;
  subjectNameUr: string | null;
  subjectNameEn: string | null;
  programTitleUr: string | null;
  programTitleEn: string | null;
};

type HistoryRow = {
  id: string;
  titleUr: string;
  attemptNumber: number;
  date: string;
  score: number | null;
  passed: boolean | null;
  status: string;
};

export function ExamsPanel() {
  const t = useTranslations("exams");
  const tCommon = useTranslations("common");
  const tErrors = useTranslations("errors");
  const locale = useLocale();
  const dateLocale = locale === "ur" ? "ur-PK" : "en-GB";

  const [exams, setExams] = useState<ListExam[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const run = async () => {
      try {
        const res = await fetch("/api/exams", { cache: "no-store" });
        const body = await res.json();
        if (!res.ok || !body.ok) throw new Error("failed");
        setExams(body.data.exams as ListExam[]);
      } catch {
        setError(tErrors("network"));
      }
    };
    void run();
  }, [tErrors]);

  if (error) {
    return <EmptyState title={tCommon("loading")} body={error} />;
  }
  if (!exams) {
    return <p className="py-12 text-center text-base text-ink-muted">{tCommon("loading")}</p>;
  }
  if (exams.length === 0) {
    return <EmptyState title={t("list.emptyTitle")} body={t("list.emptyBody")} />;
  }

  const history: HistoryRow[] = [];
  const withAttempts = exams.filter((e) => e.attemptsUsed > 0 || e.openAttemptId);
  for (const e of withAttempts) {
    if (e.bestScore !== null) {
      history.push({
        id: e.id,
        titleUr: e.titleUr,
        attemptNumber: e.attemptsUsed,
        date: "",
        score: e.bestScore,
        passed: e.hasPassed,
        status: "GRADED",
      });
    }
  }

  return (
    <div className="space-y-8">
      <ul className="grid gap-5 md:grid-cols-2">
        {exams.map((e) => {
          const open = Boolean(e.openAttemptId);
          const href = `/exam/${e.slug}`;
          return (
            <Card as="li" key={e.id}>
              <CardBody className="flex h-full flex-col gap-3">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <Link href={href} className="text-lg font-bold text-primary hover:underline">
                    <span dir="rtl" lang="ur" className="font-urdu">{e.titleUr}</span>
                  </Link>
                  {e.hasPassed && (
                    <span className="rounded-full bg-primary/10 px-3 py-0.5 text-xs font-bold text-primary">
                      {t("list.passedBadge")}
                    </span>
                  )}
                  {open && (
                    <span className="rounded-full bg-accent/10 px-3 py-0.5 text-xs font-bold text-accent">
                      {t("list.openBadge")}
                    </span>
                  )}
                </div>
                <p className="text-xs text-ink-muted">
                  {e.subjectNameUr && (
                    <>
                      <span dir="rtl" lang="ur" className="font-urdu">{locale === "en" && e.subjectNameEn ? e.subjectNameEn : e.subjectNameUr}</span>
                      {" · "}
                    </>
                  )}
                  {e.programTitleUr && (
                    <span dir="rtl" lang="ur" className="font-urdu">{locale === "en" && e.programTitleEn ? e.programTitleEn : e.programTitleUr}</span>
                  )}
                </p>
                <div className="mt-auto flex flex-wrap gap-x-4 gap-y-1 text-sm text-ink-muted tabular-nums">
                  <span>{t("list.questionCount", { count: e.questionCount })}</span>
                  <span>{t("list.timeLimit", { minutes: e.timeLimitMinutes })}</span>
                  <span>{t("list.totalMarks", { marks: e.totalMarks })}</span>
                  <span>{t("list.passingScore", { marks: e.passingScore })}</span>
                  <span>
                    {e.maxAttempts > 0
                      ? t("list.attemptsUsed", { used: e.attemptsUsed, max: e.maxAttempts })
                      : t("list.unlimitedAttempts", { used: e.attemptsUsed })}
                  </span>
                  {e.bestScore !== null && <span>{t("list.bestScore", { score: e.bestScore })}</span>}
                </div>
                <Link
                  href={href}
                  className={`self-start rounded-md px-5 py-2 text-sm font-bold ${
                    open
                      ? "border border-accent/60 bg-accent/10 text-accent hover:bg-accent/20"
                      : "bg-primary text-on-primary hover:bg-primary-soft"
                  }`}
                >
                  {open ? t("list.resume") : e.attemptsUsed > 0 ? t("list.open") : t("list.start")}
                </Link>
              </CardBody>
            </Card>
          );
        })}
      </ul>

      <section>
        <h2 className="mb-3 text-xl font-bold">{t("history.title")}</h2>
        {exams.every((e) => e.attemptsUsed === 0) ? (
          <EmptyState title={t("history.empty")} />
        ) : (
          <div className="overflow-x-auto rounded-lg border border-line bg-surface-raised shadow-card">
            <table className="w-full min-w-[32rem] text-sm">
              <thead>
                <tr className="border-b border-line text-ink-muted">
                  <th className="px-4 py-2 text-start font-bold">{t("history.colExam")}</th>
                  <th className="px-4 py-2 text-start font-bold">{t("history.colAttempt")}</th>
                  <th className="px-4 py-2 text-start font-bold">{t("history.colScore")}</th>
                  <th className="px-4 py-2 text-start font-bold">{t("history.colResult")}</th>
                </tr>
              </thead>
              <tbody>
                {exams
                  .filter((e) => e.attemptsUsed > 0)
                  .map((e) => (
                    <tr key={e.id} className="border-b border-line/60">
                      <td className="px-4 py-2">
                        <Link href={`/exam/${e.slug}`} className="font-bold hover:text-primary">
                          <span dir="rtl" lang="ur" className="font-urdu">{e.titleUr}</span>
                        </Link>
                      </td>
                      <td className="px-4 py-2 tabular-nums">{e.attemptsUsed}</td>
                      <td className="px-4 py-2 tabular-nums">{e.bestScore ?? "—"} / {e.totalMarks}</td>
                      <td className="px-4 py-2">
                        {e.hasPassed ? t("list.passedBadge") : "—"}
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
      <p className="sr-only">{dateLocale}</p>
    </div>
  );
}
