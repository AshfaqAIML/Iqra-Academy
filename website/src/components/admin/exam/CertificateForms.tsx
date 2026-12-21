"use client";

import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { apiErrorMessage } from "@/lib/api-error";
import { pickName, pickTitle, type AppLocale } from "@/i18n/content";
import { CERTIFICATE_SCOPE_TYPES } from "@/lib/constants/assessment";

/**
 * Certificate issue + revoke forms (exam CMS §5) — POST/PATCH
 * /api/admin/certificates. Issue: pick student + scopeType + target + titles;
 * revoke by certificate id. These are platform learning-completion records —
 * the disclaimer is rendered on the page itself.
 */

export function CertificateIssueForm({
  users,
  programmes,
  subjects,
  books,
  examinations,
}: {
  users: { id: string; name: string }[];
  programmes: { id: string; titleUr: string; titleEn: string }[];
  subjects: { id: string; nameUr: string; nameEn: string }[];
  books: { id: string; titleUr: string; titleEn: string | null }[];
  examinations: { id: string; titleUr: string }[];
}) {
  const locale = useLocale() as AppLocale;
  const router = useRouter();
  const t = useTranslations("admin.certificates.issueForm");
  const tCommon = useTranslations("admin.common");
  const tErrors = useTranslations("errors");
  const [userId, setUserId] = useState("");
  const [scopeType, setScopeType] = useState<"PROGRAM" | "SUBJECT" | "BOOK">("PROGRAM");
  const [curriculumProgramId, setCurriculumProgramId] = useState("");
  const [subjectId, setSubjectId] = useState("");
  const [bookId, setBookId] = useState("");
  const [examinationId, setExaminationId] = useState("");
  const [titleUr, setTitleUr] = useState("");
  const [titleEn, setTitleEn] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setSuccess(null);
    try {
      const res = await fetch("/api/admin/certificates", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId,
          scopeType,
          ...(scopeType === "PROGRAM" && curriculumProgramId ? { curriculumProgramId } : {}),
          ...(scopeType === "SUBJECT" && subjectId ? { subjectId } : {}),
          ...(scopeType === "BOOK" && bookId ? { bookId } : {}),
          ...(examinationId ? { examinationId } : {}),
          titleUr,
          titleEn,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setError(apiErrorMessage(data) ?? tErrors("network"));
        return;
      }
      setSuccess(data?.data?.created === false ? t("successExisting") : t("success"));
      setTitleUr("");
      setTitleEn("");
      setExaminationId("");
      router.refresh();
    } catch {
      setError(tErrors("network"));
    } finally {
      setBusy(false);
    }
  };

  const input =
    "w-full rounded-md border border-line bg-surface-raised px-3 py-2 text-base leading-7 focus:border-primary focus:outline-none";
  const label = "block text-sm font-bold";

  return (
    <section className="rounded-lg border border-line bg-surface-raised p-5 shadow-card">
      <h2 className="text-lg font-bold text-primary">{t("title")}</h2>
      <form className="mt-3 grid gap-3 md:grid-cols-3" onSubmit={submit}>
        <label className="space-y-1 md:col-span-2">
          <span className={label}>{t("student")}</span>
          <select required className={input} value={userId} onChange={(e) => setUserId(e.target.value)}>
            <option value="">{tCommon("selectPrompt")}</option>
            {users.map((u) => (
              <option key={u.id} value={u.id}>
                {u.name}
              </option>
            ))}
          </select>
        </label>

        <label className="space-y-1">
          <span className={label}>{t("scopeType")}</span>
          <select
            required
            className={input}
            value={scopeType}
            onChange={(e) => setScopeType(e.target.value as "PROGRAM" | "SUBJECT" | "BOOK")}
          >
            {CERTIFICATE_SCOPE_TYPES.map((s) => (
              <option key={s} value={s}>
                {tCommon(`certScope.${s}`)}
              </option>
            ))}
          </select>
        </label>

        {scopeType === "PROGRAM" && (
          <label className="space-y-1 md:col-span-3">
            <span className={label}>{t("programme")}</span>
            <select
              required
              className={input}
              value={curriculumProgramId}
              onChange={(e) => setCurriculumProgramId(e.target.value)}
            >
              <option value="">{tCommon("selectPrompt")}</option>
              {programmes.map((p) => (
                <option key={p.id} value={p.id}>
                  {pickTitle(locale, p)}
                </option>
              ))}
            </select>
          </label>
        )}
        {scopeType === "SUBJECT" && (
          <label className="space-y-1 md:col-span-3">
            <span className={label}>{t("subject")}</span>
            <select required className={input} value={subjectId} onChange={(e) => setSubjectId(e.target.value)}>
              <option value="">{tCommon("selectPrompt")}</option>
              {subjects.map((s) => (
                <option key={s.id} value={s.id}>
                  {pickName(locale, s)}
                </option>
              ))}
            </select>
          </label>
        )}
        {scopeType === "BOOK" && (
          <label className="space-y-1 md:col-span-3">
            <span className={label}>{t("book")}</span>
            <select required className={input} value={bookId} onChange={(e) => setBookId(e.target.value)}>
              <option value="">{tCommon("selectPrompt")}</option>
              {books.map((b) => (
                <option key={b.id} value={b.id}>
                  {pickTitle(locale, b)}
                </option>
              ))}
            </select>
          </label>
        )}

        <label className="space-y-1 md:col-span-3">
          <span className={label}>{t("examination")}</span>
          <select className={input} value={examinationId} onChange={(e) => setExaminationId(e.target.value)}>
            <option value="">{tCommon("noneOption")}</option>
            {examinations.map((e) => (
              <option key={e.id} value={e.id}>
                {e.titleUr}
              </option>
            ))}
          </select>
        </label>

        <label className="space-y-1 md:col-span-2">
          <span className={label}>{t("titleUr")}</span>
          <input
            required
            minLength={3}
            dir="rtl"
            lang="ur"
            className={`${input} font-urdu`}
            value={titleUr}
            onChange={(e) => setTitleUr(e.target.value)}
          />
        </label>
        <label className="space-y-1">
          <span className={label}>{t("titleEn")}</span>
          <input
            required
            minLength={3}
            dir="ltr"
            lang="en"
            className={`${input} font-latin`}
            value={titleEn}
            onChange={(e) => setTitleEn(e.target.value)}
          />
        </label>

        {error && (
          <p role="alert" className="md:col-span-3 rounded-md bg-danger/10 px-3 py-2 text-sm text-danger">
            {error}
          </p>
        )}
        {success && (
          <p className="md:col-span-3 rounded-md bg-success/10 px-3 py-2 text-sm font-bold text-success">
            ✓ {success}
          </p>
        )}
        <div className="md:col-span-3">
          <button
            disabled={busy}
            className="rounded-md bg-primary px-5 py-2 font-bold text-on-primary hover:bg-primary-soft disabled:opacity-50"
          >
            {t("submit")}
          </button>
        </div>
      </form>
    </section>
  );
}

export function CertificateRevokeForm({ certificateId }: { certificateId: string }) {
  const router = useRouter();
  const t = useTranslations("admin.certificates.revokeForm");
  const tErrors = useTranslations("errors");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ kind: "ok" | "err"; text: string } | null>(null);

  const revoke = async () => {
    setBusy(true);
    setMessage(null);
    try {
      const res = await fetch("/api/admin/certificates", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ certificateId }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setMessage({ kind: "err", text: apiErrorMessage(data) ?? tErrors("network") });
        return;
      }
      setMessage({ kind: "ok", text: t("success") });
      router.refresh();
    } catch {
      setMessage({ kind: "err", text: tErrors("network") });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-1">
      <button
        type="button"
        disabled={busy}
        onClick={revoke}
        className="rounded-md border border-danger/40 px-3 py-1 text-xs font-bold text-danger hover:bg-danger/10 disabled:opacity-50"
      >
        {t("label")}
      </button>
      {message && (
        <p className={`text-xs font-bold ${message.kind === "ok" ? "text-success" : "text-danger"}`}>
          {message.text}
        </p>
      )}
    </div>
  );
}
