"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { apiErrorMessage } from "@/lib/api-error";

/** Topic keys accepted by the /api/contact schema (labels from the dictionary). */
const TOPIC_KEYS = ["ADMISSIONS", "CURRICULUM", "TEACHING", "TECHNICAL", "GENERAL"] as const;

/** Public contact form — posts to /api/contact (rate-limited, validated).
 *  The select's value always stays the raw topic KEY sent to the API;
 *  only the displayed label follows the interface locale. */
export function ContactForm() {
  const t = useTranslations("contact");
  const tErrors = useTranslations("errors");
  const [form, setForm] = useState({
    name: "",
    email: "",
    topic: "GENERAL",
    subjectUr: "",
    bodyUr: "",
  });
  const [error, setError] = useState<string | null>(null);
  const [reference, setReference] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const set =
    (key: keyof typeof form) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
      setForm((f) => ({ ...f, [key]: e.target.value }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setReference(null);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setError(apiErrorMessage(data) ?? tErrors("network"));
        return;
      }
      setReference(data.data.reference);
      setForm({ name: "", email: "", topic: "GENERAL", subjectUr: "", bodyUr: "" });
    } catch {
      setError(tErrors("network"));
    } finally {
      setBusy(false);
    }
  };

  if (reference) {
    return (
      <div
        role="status"
        className="rounded-lg border border-success/40 bg-success/5 px-6 py-8 text-center"
      >
        <p className="text-3xl text-success">✓</p>
        <h2 className="mt-2 text-xl font-bold text-primary">{t("success.title")}</h2>
        <p className="mt-2 text-base leading-8 text-ink-muted">
          {t("success.reference")}{" "}
          <span dir="ltr" className="font-latin font-bold text-ink">
            {reference}
          </span>
        </p>
        <button
          type="button"
          onClick={() => setReference(null)}
          className="mt-4 rounded-md bg-primary px-5 py-2 text-base font-bold text-on-primary hover:bg-primary-soft"
        >
          {t("success.new")}
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={submit}
      className="space-y-4 rounded-lg border border-line bg-surface-raised p-6 shadow-card"
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="space-y-1.5">
          <span className="block text-base font-bold">{t("form.name")}</span>
          <input
            type="text"
            required
            value={form.name}
            onChange={set("name")}
            className="w-full rounded-md border border-line bg-surface-raised px-3 py-2 text-base focus:border-primary focus:outline-none"
          />
        </label>
        <label className="space-y-1.5">
          <span className="block text-base font-bold">{t("form.email")}</span>
          <input
            type="email"
            required
            dir="ltr"
            value={form.email}
            onChange={set("email")}
            className="w-full rounded-md border border-line bg-surface-raised px-3 py-2 text-base focus:border-primary focus:outline-none"
          />
        </label>
      </div>
      <label className="block space-y-1.5">
        <span className="block text-base font-bold">{t("form.topic")}</span>
        <select
          value={form.topic}
          onChange={set("topic")}
          className="w-full rounded-md border border-line bg-surface-raised px-3 py-2 text-base focus:border-primary focus:outline-none"
        >
          {TOPIC_KEYS.map((key) => (
            <option key={key} value={key}>
              {t(`topics.${key}`)}
            </option>
          ))}
        </select>
      </label>
      <label className="block space-y-1.5">
        <span className="block text-base font-bold">{t("form.subject")}</span>
        <input
          type="text"
          required
          value={form.subjectUr}
          onChange={set("subjectUr")}
          className="w-full rounded-md border border-line bg-surface-raised px-3 py-2 text-base focus:border-primary focus:outline-none"
        />
      </label>
      <label className="block space-y-1.5">
        <span className="block text-base font-bold">{t("form.body")}</span>
        <textarea
          required
          rows={6}
          value={form.bodyUr}
          onChange={set("bodyUr")}
          className="w-full rounded-md border border-line bg-surface-raised px-3 py-2 text-base leading-8 focus:border-primary focus:outline-none"
        />
      </label>
      {error && (
        <p role="alert" className="rounded-md bg-danger/10 px-4 py-2 text-base text-danger">
          {error}
        </p>
      )}
      <button
        type="submit"
        disabled={busy}
        className="rounded-md bg-primary px-6 py-2.5 text-base font-bold text-on-primary transition-colors hover:bg-primary-soft disabled:opacity-50"
      >
        {busy ? t("form.sending") : t("form.submit")}
      </button>
    </form>
  );
}
