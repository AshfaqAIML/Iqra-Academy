"use client";

import { useTranslations } from "next-intl";

/** Print button for the certificate view (client-side window.print). */
export function PrintButton({ label }: { label: string }) {
  const t = useTranslations("certificates");
  return (
    <div className="mb-6 flex flex-wrap items-center justify-between gap-3 print:hidden">
      <p className="text-sm text-ink-muted">{t("view.printNote")}</p>
      <button
        type="button"
        onClick={() => window.print()}
        className="rounded-md bg-primary px-5 py-2 text-base font-bold text-on-primary hover:bg-primary-soft"
      >
        {label}
      </button>
    </div>
  );
}
