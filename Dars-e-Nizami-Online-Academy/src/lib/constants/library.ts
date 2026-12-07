/**
 * Prompt 10 — library & resource-centre constants.
 * The eight classical-science glossary categories from the spec (§4),
 * video resource languages (§3) and copyright/permission vocab (§6).
 */

export const GLOSSARY_CATEGORIES = [
  "SARF",
  "NAHW",
  "FIQH",
  "AQEEDAH",
  "HADITH",
  "TAFSIR",
  "MANTIQ",
  "BALAGHA",
  "GENERAL",
] as const;
export type GlossaryCategory = (typeof GLOSSARY_CATEGORIES)[number];

export const GLOSSARY_CATEGORY_LABELS_UR: Record<GlossaryCategory, string> = {
  SARF: "علمِ صرف",
  NAHW: "علمِ نحو",
  FIQH: "فقہ",
  AQEEDAH: "عقیدہ",
  HADITH: "حدیث",
  TAFSIR: "تفسیر",
  MANTIQ: "منطق",
  BALAGHA: "علمِ بلاغت",
  GENERAL: "عمومی",
};

export const GLOSSARY_CATEGORY_LABELS_EN: Record<GlossaryCategory, string> = {
  SARF: "Morphology (Sarf)",
  NAHW: "Grammar (Nahw)",
  FIQH: "Jurisprudence (Fiqh)",
  AQEEDAH: "Creed (Aqeedah)",
  HADITH: "Hadith",
  TAFSIR: "Quranic exegesis (Tafsir)",
  MANTIQ: "Logic (Mantiq)",
  BALAGHA: "Rhetoric (Balagha)",
  GENERAL: "General",
};

export const VIDEO_LANGUAGES = ["UR", "AR", "EN", "UR_AR"] as const;
export type VideoLanguage = (typeof VIDEO_LANGUAGES)[number];

export const VIDEO_LANGUAGE_LABELS_UR: Record<VideoLanguage, string> = {
  UR: "اردو",
  AR: "عربی",
  EN: "انگریزی",
  UR_AR: "اردو و عربی",
};

/** Resource copyright/permission vocabulary — mirrors Book fields (§6). */
export const COPYRIGHT_STATUSES = ["PUBLIC_DOMAIN", "LICENSED", "RESEARCHING"] as const;
export type CopyrightStatus = (typeof COPYRIGHT_STATUSES)[number];

export const COPYRIGHT_STATUS_LABELS_UR: Record<CopyrightStatus, string> = {
  PUBLIC_DOMAIN: "عام حقوق (پبلک ڈومین)",
  LICENSED: "اجازت شدہ (لائسنس)",
  RESEARCHING: "حقوق کی تحقیق جاری",
};

/** Video publication states — teacher additions go live only after publish. */
export const VIDEO_PUBLICATION_STATUSES = ["DRAFT", "PUBLISHED"] as const;
export type VideoPublicationStatus = (typeof VIDEO_PUBLICATION_STATUSES)[number];
