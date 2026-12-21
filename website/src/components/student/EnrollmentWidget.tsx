"use client";

import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { useState } from "react";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { apiErrorMessage } from "@/lib/api-error";

export interface EnrolProgrammeOption {
  id: string;
  titleUr: string;
  durationYears: number;
  recognitionStatusUr: string | null;
  years: { number: number; titleUr: string }[];
}

export interface EnrolRow {
  id: string;
  programmeId: string;
  titleUr: string;
  programmeHref: string;
  startYearNumber: number;
  status: string;
  recognitionStatusUr: string | null;
}

/**
 * Programme enrolment (Prompt 8 §2): select any of the five programmes,
 * choose the academic starting level, enrol in one or more programmes,
 * and pause/resume/complete each enrolment. Self-service only.
 * Programme titles and year names are DB content (Urdu) — kept as-is.
 */
export function EnrollmentWidget({
  programmes,
  enrollments,
}: {
  programmes: readonly EnrolProgrammeOption[];
  enrollments: readonly EnrolRow[];
}) {
  const router = useRouter();
  const t = useTranslations("student.enrol");
  const tErrors = useTranslations("errors");
  const [programmeId, setProgrammeId] = useState("");
  const [year, setYear] = useState(1);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const programme = programmes.find((p) => p.id === programmeId);

  const statusLabels: Record<string, string> = {
    ACTIVE: t("status.ACTIVE"),
    PAUSED: t("status.PAUSED"),
    COMPLETED: t("status.COMPLETED"),
  };

  const enrol = async () => {
    if (!programmeId) return;
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/enrollments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ curriculumProgramId: programmeId, startYearNumber: year }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setError(apiErrorMessage(data) ?? tErrors("network"));
        return;
      }
      router.refresh();
    } catch {
      setError(tErrors("network"));
    } finally {
      setBusy(false);
    }
  };

  const setStatus = async (enrollmentId: string, status: string) => {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/enrollments", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ enrollmentId, status }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setError(apiErrorMessage(data) ?? tErrors("network"));
        return;
      }
      router.refresh();
    } finally {
      setBusy(false);
    }
  };

  return (
    <Card>
      <CardHeader title={t("title")} description={t("description")} />
      <CardBody className="space-y-5">
        {enrollments.length > 0 ? (
          <ul className="space-y-3">
            {enrollments.map((e) => (
              <li
                key={e.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-line bg-surface-alt/40 px-4 py-3"
              >
                <div className="min-w-0">
                  <p className="font-bold text-ink">
                    <span dir="rtl" lang="ur" className="font-urdu">{e.titleUr}</span>
                    <span className="ms-2 rounded-full bg-primary/10 px-2 py-0.5 text-xs text-primary">
                      {statusLabels[e.status] ?? e.status}
                    </span>
                  </p>
                  <p className="text-sm text-ink-muted">
                    {t("startYearLine", { year: e.startYearNumber })}
                    {e.recognitionStatusUr ? (
                      <>
                        {" · "}
                        <span dir="rtl" lang="ur" className="font-urdu">{e.recognitionStatusUr}</span>
                      </>
                    ) : ""}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  {e.status === "ACTIVE" && (
                    <>
                      <button type="button" disabled={busy} onClick={() => setStatus(e.id, "PAUSED")} className="rounded-md border border-line px-3 py-1.5 text-sm hover:bg-surface-raised">
                        {t("pauseBtn")}
                      </button>
                      <button type="button" disabled={busy} onClick={() => setStatus(e.id, "COMPLETED")} className="rounded-md border border-line px-3 py-1.5 text-sm hover:bg-surface-raised">
                        {t("completeBtn")}
                      </button>
                    </>
                  )}
                  {e.status === "PAUSED" && (
                    <button type="button" disabled={busy} onClick={() => setStatus(e.id, "ACTIVE")} className="rounded-md bg-primary px-3 py-1.5 text-sm font-bold text-on-primary">
                      {t("resumeBtn")}
                    </button>
                  )}
                  {e.status === "COMPLETED" && (
                    <button type="button" disabled={busy} onClick={() => setStatus(e.id, "ACTIVE")} className="rounded-md border border-line px-3 py-1.5 text-sm hover:bg-surface-raised">
                      {t("reEnrolBtn")}
                    </button>
                  )}
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="rounded-lg border border-dashed border-line px-4 py-3 text-sm leading-7 text-ink-muted">
            {t("empty")}
          </p>
        )}

        <div className="grid gap-3 sm:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_auto]">
          <label className="space-y-1.5">
            <span className="block text-sm font-bold">{t("programmeLabel")}</span>
            <select
              value={programmeId}
              onChange={(e) => {
                setProgrammeId(e.target.value);
                setYear(1);
              }}
              className="w-full rounded-md border border-line bg-surface-raised px-3 py-2 text-base focus:border-primary focus:outline-none"
            >
              <option value="">{t("programmePlaceholder")}</option>
              {programmes.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.titleUr} ({p.durationYears} {t("yearsUnit")})
                </option>
              ))}
            </select>
          </label>
          <label className="space-y-1.5">
            <span className="block text-sm font-bold">{t("startYearLabel")}</span>
            <select
              value={year}
              disabled={!programme}
              onChange={(e) => setYear(Number(e.target.value))}
              className="w-full rounded-md border border-line bg-surface-raised px-3 py-2 text-base focus:border-primary focus:outline-none disabled:opacity-50"
            >
              {(programme?.years ?? []).map((y) => (
                <option key={y.number} value={y.number}>
                  {y.titleUr}
                </option>
              ))}
            </select>
          </label>
          <div className="flex items-end">
            <button
              type="button"
              disabled={!programmeId || busy}
              onClick={enrol}
              className="w-full rounded-md bg-primary px-5 py-2.5 text-base font-bold text-on-primary transition-colors hover:bg-primary-soft disabled:opacity-50"
            >
              {busy ? t("busy") : t("enrolBtn")}
            </button>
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
