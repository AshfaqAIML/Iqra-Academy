"use client";

import { useTranslations } from "next-intl";

/** Bilingual progress indicators — the percent sign follows the locale. */
export function ProgressBar({
  value,
  label,
  showValue = true,
}: {
  value: number;
  label?: string;
  showValue?: boolean;
}) {
  const t = useTranslations("common");
  const clamped = Math.max(0, Math.min(100, Math.round(value)));
  return (
    <div>
      {(label || showValue) && (
        <div className="mb-1 flex items-center justify-between text-sm text-ink-muted">
          {label && <span>{label}</span>}
          {showValue && <span className="font-latin tabular-nums">{clamped}{t("percentSign")}</span>}
        </div>
      )}
      <div
        role="progressbar"
        aria-valuenow={clamped}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={label ?? t("progress")}
        className="h-2 w-full overflow-hidden rounded-full bg-surface-alt"
      >
        <div
          className="h-full rounded-full bg-primary transition-[width] duration-300"
          style={{ width: `${clamped}%` }}
        />
      </div>
    </div>
  );
}

export function ProgressRing({ value, label }: { value: number; label: string }) {
  const t = useTranslations("common");
  const clamped = Math.max(0, Math.min(100, Math.round(value)));
  return (
    <div className="flex flex-col items-center gap-1">
      <div
        role="progressbar"
        aria-valuenow={clamped}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={label}
        className="grid size-20 place-items-center rounded-full"
        style={{
          background: `conic-gradient(var(--pk-primary) ${clamped}%, var(--pk-surface-alt) 0)`,
        }}
      >
        <div className="grid size-16 place-items-center rounded-full bg-surface-raised text-sm tabular-nums font-latin">
          {clamped}{t("percentSign")}
        </div>
      </div>
      <p className="text-sm text-ink-muted">{label}</p>
    </div>
  );
}
