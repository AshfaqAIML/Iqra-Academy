import { useTranslations } from "next-intl";
import type { ReactNode } from "react";

type CalloutVariant = "definition" | "important" | "revision";

const STYLES: Record<CalloutVariant, { wrap: string; title: string; mark: string }> = {
  definition: {
    wrap: "border-primary/40 bg-primary/5",
    title: "text-primary",
    mark: "❖",
  },
  important: {
    wrap: "border-warning/50 bg-warning/5",
    title: "text-warning",
    mark: "!",
  },
  revision: {
    wrap: "border-accent/50 bg-accent/5",
    title: "text-accent",
    mark: "↺",
  },
};

/** Scholarly callout — definition, important note or revision reminder. */
export function Callout({
  variant = "definition",
  title,
  children,
}: {
  variant?: CalloutVariant;
  title?: string;
  children: ReactNode;
}) {
  const t = useTranslations("common.callout");
  const s = STYLES[variant];
  const defaultTitle =
    variant === "definition" ? t("definition") : variant === "important" ? t("important") : t("revision");
  return (
    <aside className={`rounded-md border-s-4 border ${s.wrap} px-4 py-3`}>
      <p className={`mb-1 flex items-center gap-2 text-base font-bold ${s.title}`}>
        <span aria-hidden>{s.mark}</span>
        {title ?? defaultTitle}
      </p>
      <div className="text-base leading-8">{children}</div>
    </aside>
  );
}
