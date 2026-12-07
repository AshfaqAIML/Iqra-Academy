"use client";

import { useEffect, type ReactNode } from "react";
import { useTranslations } from "next-intl";

/** Accessible modal dialog — direction follows the interface locale (§3). */
export function Modal({
  open,
  onClose,
  title,
  children,
  footer,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  footer?: ReactNode;
}) {
  const t = useTranslations("common");
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center bg-black/40 p-4"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="w-full max-w-lg rounded-lg bg-surface-raised shadow-modal"
      >
        <div className="flex items-center justify-between border-b border-line px-5 py-3">
          <h2 className="text-lg font-bold">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={t("close")}
            className="grid size-9 place-items-center rounded-md text-ink-muted hover:bg-surface-alt"
          >
            <span aria-hidden>✕</span>
          </button>
        </div>
        <div className="max-h-[70vh] overflow-y-auto px-5 py-4 text-base leading-8">{children}</div>
        {footer && <div className="flex justify-start gap-2 border-t border-line px-5 py-3">{footer}</div>}
      </div>
    </div>
  );
}
