export type ThemeId = "navy" | "parchment" | "emerald";
export type ReadingMode = "day" | "night";

export interface ThemeMeta {
  id: ThemeId;
  /** Swatch colours — structural data only; ALL display labels live in the
   *  dictionaries (messages/src/{en,ur}/themes.json, §5). */
  swatch: { primary: string; surface: string; accent: string };
}

/** The three selectable themes — ONE shared design system, never three
 *  websites. Labels: messages/src/{en,ur}/themes.json. */
export const THEMES: readonly ThemeMeta[] = [
  {
    id: "navy",
    swatch: { primary: "#1f3a5f", surface: "#fafaf7", accent: "#147d74" },
  },
  {
    id: "parchment",
    swatch: { primary: "#5c3a1e", surface: "#f5e9d0", accent: "#c9a227" },
  },
  {
    id: "emerald",
    swatch: { primary: "#0b5345", surface: "#f7f4e9", accent: "#b8860b" },
  },
] as const;

export const DEFAULT_THEME: ThemeId = "emerald";

export function isThemeId(value: string): value is ThemeId {
  return value === "navy" || value === "parchment" || value === "emerald";
}
