"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";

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

const STATUS_LABELS_UR: Record<string, string> = {
  ACTIVE: "جاری",
  PAUSED: "موقوف",
  COMPLETED: "مکمل",
};

/**
 * Programme enrolment (Prompt 8 §2): select any of the five programmes,
 * choose the academic starting level, enrol in one or more programmes,
 * and pause/resume/complete each enrolment. Self-service only.
 */
export function EnrollmentWidget({
  programmes,
  enrollments,
}: {
  programmes: readonly EnrolProgrammeOption[];
  enrollments: readonly EnrolRow[];
}) {
  const router = useRouter();
  const [programmeId, setProgrammeId] = useState("");
  const [year, setYear] = useState(1);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const programme = programmes.find((p) => p.id === programmeId);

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
        setError(data.errorUr ?? "داخلگی ناکام رہی");
        return;
      }
      router.refresh();
    } catch {
      setError("رابطہ ناکام رہا — دوبارہ کوشش کیجیے");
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
        setError(data.errorUr ?? "حالت نہیں بدلی جا سکی");
        return;
      }
      router.refresh();
    } finally {
      setBusy(false);
    }
  };

  return (
    <Card>
      <CardHeader
        title="میرا نصابی پروگرام"
        description="پانچوں آزاد پروگراموں میں سے انتخاب کیجیے — ایک سے زیادہ پروگراموں میں بیک وقت داخلہ ممکن ہے۔"
      />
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
                    {e.titleUr}
                    <span className="ms-2 rounded-full bg-primary/10 px-2 py-0.5 text-xs text-primary">
                      {STATUS_LABELS_UR[e.status] ?? e.status}
                    </span>
                  </p>
                  <p className="text-sm text-ink-muted">
                    تعلیمی آغاز: {e.startYearNumber} سال{" "}
                    {e.recognitionStatusUr ? `· ${e.recognitionStatusUr}` : ""}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  {e.status === "ACTIVE" && (
                    <>
                      <button type="button" disabled={busy} onClick={() => setStatus(e.id, "PAUSED")} className="rounded-md border border-line px-3 py-1.5 text-sm hover:bg-surface-raised">
                        موقوف کیجیے
                      </button>
                      <button type="button" disabled={busy} onClick={() => setStatus(e.id, "COMPLETED")} className="rounded-md border border-line px-3 py-1.5 text-sm hover:bg-surface-raised">
                        مکمل کیجیے
                      </button>
                    </>
                  )}
                  {e.status === "PAUSED" && (
                    <button type="button" disabled={busy} onClick={() => setStatus(e.id, "ACTIVE")} className="rounded-md bg-primary px-3 py-1.5 text-sm font-bold text-on-primary">
                      دوبارہ شروع کیجیے
                    </button>
                  )}
                  {e.status === "COMPLETED" && (
                    <button type="button" disabled={busy} onClick={() => setStatus(e.id, "ACTIVE")} className="rounded-md border border-line px-3 py-1.5 text-sm hover:bg-surface-raised">
                      دوبارہ داخلہ
                    </button>
                  )}
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="rounded-lg border border-dashed border-line px-4 py-3 text-sm leading-7 text-ink-muted">
            ابھی کسی پروگرام میں داخلہ نہیں لیا گیا۔ نیچے منتخب کر کے اپنی تعلیمی سفر کا آغاز کیجیے۔
          </p>
        )}

        <div className="grid gap-3 sm:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_auto]">
          <label className="space-y-1.5">
            <span className="block text-sm font-bold">نصابی پروگرام</span>
            <select
              value={programmeId}
              onChange={(e) => {
                setProgrammeId(e.target.value);
                setYear(1);
              }}
              className="w-full rounded-md border border-line bg-surface-raised px-3 py-2 text-base focus:border-primary focus:outline-none"
            >
              <option value="">پروگرام منتخب کیجیے</option>
              {programmes.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.titleUr} ({p.durationYears} سال)
                </option>
              ))}
            </select>
          </label>
          <label className="space-y-1.5">
            <span className="block text-sm font-bold">تعلیمی آغاز</span>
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
              {busy ? "…انتظار" : "داخلہ لیجیے"}
            </button>
          </div>
        </div>
        {error && (
          <p role="alert" className="rounded-md bg-danger/10 px-4 py-2 text-sm text-danger">
            {error}
          </p>
        )}
        <p className="text-xs leading-6 text-ink-muted">
          تین سالہ پروگرام عالمیت کے مساوی نہیں — ہر پروگرام کی علمی حیثیت اس کے صفحے پر صاف طور پر درج ہے۔
        </p>
      </CardBody>
    </Card>
  );
}
