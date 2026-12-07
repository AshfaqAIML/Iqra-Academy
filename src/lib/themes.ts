export type ThemeId = "navy" | "parchment" | "emerald";
export type ReadingMode = "day" | "night";

export interface ThemeMeta {
  id: ThemeId;
  short: string;
  label: string;
  description: string;
  swatch: { primary: string; surface: string; accent: string };
}

/** The three selectable themes — ONE shared design system, never three websites. */
export const THEMES: readonly ThemeMeta[] = [
  {
    id: "navy",
    short: "نیوی",
    label: "نیوی و کریم — جدید علمی",
    description: "بحیرہ نیوی سرفسیس، کریم و سفید مطالعہ، نیلگوں نمایاں رنگ",
    swatch: { primary: "#1f3a5f", surface: "#fafaf7", accent: "#147d74" },
  },
  {
    id: "parchment",
    short: "پارچمنٹ",
    label: "پارچمنٹ و بھورا — علمی ورثہ",
    description: "قدیم مخطوطات کی طرح گرم پارچمنٹ، گہرا بھورا، سنہری تفصیل",
    swatch: { primary: "#5c3a1e", surface: "#f5e9d0", accent: "#c9a227" },
  },
  {
    id: "emerald",
    short: "زمردی",
    label: "زمرد و سنہری — روایتی اسلامی",
    description: "گہرا زمردی، سنہری حاشیہ، کریم سرفسیس، اسلامی ہندسی نقش",
    swatch: { primary: "#0b5345", surface: "#f7f4e9", accent: "#b8860b" },
  },
] as const;

export const DEFAULT_THEME: ThemeId = "emerald";

export function isThemeId(value: string): value is ThemeId {
  return value === "navy" || value === "parchment" || value === "emerald";
}
