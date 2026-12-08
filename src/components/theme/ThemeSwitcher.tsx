"use client";

import { useTheme } from "./ThemeProvider";
import { THEMES } from "@/lib/themes";

/** Segmented three-way theme switcher — shown in the website navigation. */
export function ThemeSwitcher({ compact = false }: { compact?: boolean }) {
  const { theme, setTheme } = useTheme();

  return (
    <div
      role="radiogroup"
      aria-label="اندازِ نظر (تھیم)"
      className="flex items-center gap-1 rounded-full border border-line/60 bg-surface-alt/80 p-1"
    >
      {THEMES.map((t) => {
        const active = theme === t.id;
        return (
          <button
            key={t.id}
            type="button"
            role="radio"
            aria-checked={active}
            title={t.label}
            onClick={() => setTheme(t.id)}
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
                background: `linear-gradient(135deg, ${t.swatch.primary} 0 55%, ${t.swatch.surface} 55% 100%)`,
              }}
            />
            <span className={compact ? "hidden sm:inline" : ""}>{t.short}</span>
          </button>
        );
      })}
    </div>
  );
}

/** Day/night reading toggle (overlay available in all three themes). */
export function ReadingModeToggle({ className = "" }: { className?: string }) {
  const { reading, setReading } = useTheme();
  return (
    <button
      type="button"
      onClick={() => setReading(reading === "night" ? "day" : "night")}
      aria-pressed={reading === "night"}
      title={reading === "night" ? "روزانہ مطالعہ (دن)" : "شبانی مطالعہ (نائٹ موڈ)"}
      className={`inline-flex items-center gap-1.5 rounded-full border border-line px-3 py-1.5 text-sm text-ink-muted transition-colors hover:bg-surface-alt hover:text-ink ${className}`}
    >
      <span aria-hidden>{reading === "night" ? "☀" : "🌙"}</span>
      {reading === "night" ? "روز مطالعہ" : "شب مطالعہ"}
    </button>
  );
}
