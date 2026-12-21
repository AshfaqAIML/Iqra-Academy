"use client";

import { useTheme } from "./ThemeProvider";
import { useTranslations } from "next-intl";
import { THEMES, type ThemeId } from "@/lib/themes";

/** Segmented three-way theme switcher — shown in the website navigation.
 *  Labels come from the dictionaries (themes module); the active theme is
 *  highlighted (clear current-state indication). */
export function ThemeSwitcher({ compact = false }: { compact?: boolean }) {
  const { theme, setTheme } = useTheme();
  const t = useTranslations("themes");
  const a = useTranslations("accessibility");

  const label: Record<ThemeId, string> = {
    navy: t("navy.label"),
    parchment: t("parchment.label"),
    emerald: t("emerald.label"),
  };
  const short: Record<ThemeId, string> = {
    navy: t("navy.short"),
    parchment: t("parchment.short"),
    emerald: t("emerald.short"),
  };

  return (
    <div
      role="radiogroup"
      aria-label={a("themeSwitcherLabel")}
      className="flex items-center gap-1 rounded-full border border-line/60 bg-surface-alt/80 p-1"
    >
      {THEMES.map((meta) => {
        const active = theme === meta.id;
        return (
          <button
            key={meta.id}
            type="button"
            role="radio"
            aria-checked={active}
            title={label[meta.id]}
            onClick={() => setTheme(meta.id)}
            className={`flex items-center gap-1.5 rounded-full px-2.5 py-1 text-sm transition-colors ${
              active
                ? "bg-primary text-on-primary"
                : "text-ink-muted hover:bg-surface-raised hover:text-ink"
            }`}
          >
            <span
              aria-hidden
              className="inline-block size-3 rounded-full border border-black/10"
              style={{
                background: `linear-gradient(135deg, ${meta.swatch.primary} 0 55%, ${meta.swatch.surface} 55% 100%)`,
              }}
            />
            <span className={compact ? "hidden sm:inline" : ""}>{short[meta.id]}</span>
          </button>
        );
      })}
    </div>
  );
}

/** Day/night reading toggle (overlay available in all three themes). */
export function ReadingModeToggle({ className = "" }: { className?: string }) {
  const { reading, setReading } = useTheme();
  const t = useTranslations("common");
  const a = useTranslations("accessibility");
  return (
    <button
      type="button"
      onClick={() => setReading(reading === "night" ? "day" : "night")}
      aria-pressed={reading === "night"}
      title={reading === "night" ? a("dayMode") : a("nightMode")}
      className={`inline-flex items-center gap-1.5 rounded-full border border-line px-3 py-1.5 text-sm text-ink-muted transition-colors hover:bg-surface-alt hover:text-ink ${className}`}
    >
      <span aria-hidden>{reading === "night" ? "☀" : "🌙"}</span>
      {reading === "night" ? t("dayReading") : t("nightReading")}
    </button>
  );
}
