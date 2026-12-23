/** Curriculum constants — programme families, variants, classifications. */
export const PROGRAM_FAMILIES = {
  A: "تین سالہ",
  B: "پانچ سالہ",
  C: "سات / آٹھ سالہ",
  D: "پندرہ سالہ",
} as const;

export const VARIANT_KEYS = ["STANDARD", "SEVEN_YEAR", "EIGHT_YEAR"] as const;

export const PROGRAM_CLASSIFICATIONS = [
  "INSTITUTIONAL_VERIFIED",
  "BOARD_PRESCRIBED",
  "ACADEMY_DESIGNED",
] as const;

/** Independence rule: family C has TWO independent variants — never merged. */
export const INDEPENDENT_VARIANTS: Record<string, { variantKey: string; labelUr: string }> = {
  "C:SEVEN_YEAR": { variantKey: "SEVEN_YEAR", labelUr: "سات سالہ (مستقل Variant 1)" },
  "C:EIGHT_YEAR": { variantKey: "EIGHT_YEAR", labelUr: "آٹھ سالہ (مستقل Variant 2)" },
};

export const STAGE_KEYS = [
  "PREPARATORY",
  "PRIMARY",
  "SECONDARY",
  "ALIMIYYAH",
  "FAZILAT",
] as const;

export const INSTITUTION_TYPES = ["UNIVERSITY", "BOARD", "MADRASA"] as const;
export const AUTHORITY_TYPES = ["INSTITUTIONAL", "ACADEMY_DESIGNED"] as const;
export const CURRICULUM_VERSION_STATUSES = ["DRAFT", "ACTIVE", "ARCHIVED"] as const;
export const CLASS_STATUSES = ["ACTIVE", "ARCHIVED"] as const;
export const SUBJECT_GROUPS = [
  "QURAN",
  "ARABIC",
  "AQEEDAH",
  "FIQH",
  "HADITH",
  "LOGIC",
  "HISTORY",
  "ETHICS",
  "PRIMARY",
] as const;

/** Urdu labels for subject groups (taxonomy labels, not curriculum data). */
export const SUBJECT_GROUP_LABELS_UR: Record<(typeof SUBJECT_GROUPS)[number], string> = {
  QURAN: "قرآن و علومِ قرآن",
  ARABIC: "علومِ عربیہ",
  AQEEDAH: "عقائد و کلام",
  FIQH: "فقہ و اصول",
  HADITH: "حدیث و اصول",
  LOGIC: "منطق و فکر",
  HISTORY: "تاریخ و سیرت",
  ETHICS: "تصوف و اخلاق",
  PRIMARY: "ابتدائی و عمومی تعلیم",
};
export const PREREQUISITE_TYPES = ["SUBJECT", "LESSON"] as const;
