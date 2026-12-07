"use client";

import { useLocale, useTranslations } from "next-intl";
import { Link, useRouter } from "@/i18n/navigation";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { apiErrorMessage } from "@/lib/api-error";

/** Login form (client): request-time ?next= via useSearchParams — always
 *  rendered inside the page's Suspense boundary. On success the response's
 *  user.preferredLanguage (§6 locale restore) decides the landing locale:
 *  a stored preference different from the browsing locale switches to
 *  /{preferred}/dashboard; the ?next= path is kept when it already carries
 *  an explicit /ur|/en prefix. */
export function LoginForm() {
  const locale = useLocale() as "ur" | "en";
  const router = useRouter();
  const params = useSearchParams();
  const t = useTranslations("auth.login");
  const tErrors = useTranslations("errors");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const body = await res.json();
      if (!res.ok || !body.ok) {
        setError(apiErrorMessage(body) ?? tErrors("network"));
        return;
      }

      // §6 — restore the account's preferred interface language.
      const preferred: string | null = body?.data?.user?.preferredLanguage ?? null;
      const target: "ur" | "en" = preferred === "ur" || preferred === "en" ? preferred : locale;

      // Preserve ?next=: an explicit /ur|/en prefix is kept exactly as-is;
      // otherwise the path is rendered in the landing locale.
      const next = params.get("next") ?? "/dashboard";
      const explicit = /^\/(ur|en)(\/|$)/.exec(next);
      if (explicit) {
        router.push(explicit[0].length > 3 ? next.slice(3) : "/", { locale: explicit[1] as "ur" | "en" });
      } else {
        router.push(next.startsWith("/") ? next : `/${next}`, { locale: target });
      }
      router.refresh();
    } catch {
      setError(tErrors("network"));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="rounded-lg bg-surface-raised p-8 shadow-modal">
      <h1 className="text-2xl font-bold text-primary">{t("title")}</h1>
      <p className="mt-1 text-sm text-ink-muted">{t("description")}</p>
      <form onSubmit={submit} className="mt-6 space-y-4">
        <label className="block space-y-1.5">
          <span className="text-base font-bold">{t("email")}</span>
          <input
            type="email"
            required
            dir="ltr"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-md border border-line bg-surface-raised px-3 py-2 text-base focus:border-primary focus:outline-none"
          />
        </label>
        <label className="block space-y-1.5">
          <span className="text-base font-bold">{t("password")}</span>
          <input
            type="password"
            required
            dir="ltr"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full rounded-md border border-line bg-surface-raised px-3 py-2 text-base focus:border-primary focus:outline-none"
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
          className="w-full rounded-md bg-primary px-5 py-2.5 text-base font-bold text-on-primary transition-colors hover:bg-primary-soft disabled:opacity-50"
        >
          {busy ? t("busy") : t("submit")}
        </button>
      </form>
      <p className="mt-4 text-center text-sm text-ink-muted">
        {t("noAccount")}{" "}
        <Link href="/register" className="font-bold text-accent hover:underline">
          {t("registerLink")}
        </Link>
      </p>
    </div>
  );
}
