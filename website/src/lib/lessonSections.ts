/**
 * Lesson-section grouping (Prompt 7 §4/§6) — pure client-safe logic.
 *
 * DB rows (type + data + optional sectionKey) are converted to renderer
 * blocks, then grouped into the 19 ordered sections. Two invariants:
 *  - a URDU_TRANSLATION always stays in the same section as the
 *    ARABIC_PASSAGE it translates (so it renders immediately beneath it);
 *  - blocks without an explicit sectionKey fall back to the natural
 *    section of their block type (SECTION_BLOCK_TYPES), never dropped.
 */
import type { LessonBlock } from "@/lib/types";
import {
  LESSON_SECTION_KEYS,
  LESSON_SECTION_LABELS_UR,
  SECTION_BLOCK_TYPES,
  SUBJECT_SECTION_TEMPLATES,
  type LessonSectionKey,
} from "@/lib/constants/content";

export interface DbBlockRow {
  orderIndex: number;
  type: string;
  data: unknown;
  sectionKey?: string | null;
}

export interface SectionedLesson {
  sections: { key: LessonSectionKey; labelUr: string; blocks: { order: number; block: LessonBlock }[] }[];
  usedSectionKeys: LessonSectionKey[];
}

/** Block type → its natural section (reverse of SECTION_BLOCK_TYPES). */
const NATURAL_SECTION: Record<string, LessonSectionKey> = {};
for (const [section, types] of Object.entries(SECTION_BLOCK_TYPES)) {
  for (const t of types ?? []) NATURAL_SECTION[t] = section as LessonSectionKey;
}

/** DB block rows → renderer blocks (superset of dbBlocksToRenderBlocks). */
export function dbBlocksToLessonBlocks(
  rows: readonly DbBlockRow[],
  objectives: readonly string[] | null | undefined,
  prerequisitesUr: readonly string[] | null | undefined,
): LessonBlock[] {
  const out: LessonBlock[] = [];
  if (objectives && objectives.length > 0) out.push({ kind: "objectives", items: [...objectives] });
  if (prerequisitesUr && prerequisitesUr.length > 0) {
    out.push({
      kind: "callout",
      variant: "revision",
      title: "سابقہ معلومات",
      text: prerequisitesUr.join(" · "),
    });
  }
  const citations: string[] = [];
  for (const row of rows) {
    const d = (row.data ?? {}) as Record<string, never>;
    switch (row.type) {
      case "ARABIC_PASSAGE":
        out.push({
          kind: "arabic",
          text: d.textAr as unknown as string,
          source: d.source as unknown as string | undefined,
        });
        break;
      case "URDU_TRANSLATION":
        out.push({ kind: "translation", text: d.textUr as unknown as string });
        break;
      case "EXPLANATION_UR":
        out.push({
          kind: "explanation",
          title: d.title as unknown as string | undefined,
          text: d.text as unknown as string,
        });
        break;
      case "EXAMPLE":
        out.push({ kind: "examples", items: d.items as unknown as { ar: string; ur: string }[] });
        break;
      case "TABLE":
        out.push({
          kind: "table",
          caption: d.caption as unknown as string | undefined,
          headers: d.headers as unknown as string[],
          rows: d.rows as unknown as string[][],
          arabicColumn: d.arabicColumn as unknown as number | undefined,
        });
        break;
      case "DEFINITION":
        out.push({
          kind: "callout",
          variant: "definition",
          title: `${d.termUr as unknown as string}${d.termAr ? ` (${d.termAr as unknown as string})` : ""}`,
          text: d.text as unknown as string,
        });
        break;
      case "EXERCISE":
        out.push({
          kind: "exercise",
          question: d.question as unknown as string,
          answer: d.answer as unknown as string,
          // Prompt 12 — exercise taxonomy passthrough (badge, MCQ, answer key)
          exerciseType: d.exerciseType as unknown as
            | "BASIC_UNDERSTANDING"
            | "SHORT_ANSWER"
            | "DETAILED_QUESTION"
            | "ARABIC_TRANSLATION"
            | "TERMINOLOGY"
            | "APPLICATION"
            | "MULTIPLE_CHOICE"
            | "ANSWER_KEY"
            | undefined,
          options: (d.options as unknown as string[] | undefined) ?? undefined,
          answerIndex: d.answerIndex as unknown as number | undefined,
          explanationUr: d.explanationUr as unknown as string | undefined,
        });
        break;
      case "GLOSSARY":
        out.push({
          kind: "vocabulary",
          items: d.items as unknown as { ar: string; root?: string; ur: string; note?: string }[],
        });
        break;
      case "SUMMARY":
        out.push({ kind: "summary", points: d.points as unknown as string[] });
        break;
      case "CALLOUT":
        out.push({
          kind: "callout",
          variant:
            d.variant === "definition" ? "definition" : d.variant === "tip" ? "revision" : "important",
          title: d.title as unknown as string,
          text: d.text as unknown as string,
        });
        break;
      case "FOOTNOTE":
        out.push({ kind: "footnote", text: d.text as unknown as string });
        break;
      case "REFERENCE":
        out.push({
          kind: "reference",
          citationUr: d.citationUr as unknown as string,
          sourceUrl: d.sourceUrl as unknown as string | undefined,
        });
        break;
      case "EDITOR_NOTE":
        out.push({ kind: "note", text: d.text as unknown as string });
        break;
      case "VIDEO":
        out.push({ kind: "references", items: [] }); // videos render separately in OPTIONAL_VIDEO
        break;
      case "IMAGE":
        out.push({
          kind: "image",
          url: d.url as unknown as string,
          altUr: d.altUr as unknown as string,
          captionUr: d.captionUr as unknown as string | undefined,
          licenseUr: d.licenseUr as unknown as string | undefined,
        });
        break;
      case "ATTACHMENT":
        out.push({
          kind: "attachment",
          url: d.url as unknown as string,
          labelUr: d.labelUr as unknown as string,
          licenseStatus: d.licenseStatus as unknown as string,
        });
        break;
      case "MATH":
        out.push({
          kind: "math",
          notation: d.notation as unknown as string,
          noteUr: d.noteUr as unknown as string | undefined,
        });
        break;
      case "NARRATORS":
        out.push({
          kind: "narrators",
          items: d.items as unknown as { nameAr: string; nameUr: string; roleUr?: string }[],
          conclusionUr: d.conclusionUr as unknown as string | undefined,
        });
        break;
      default:
        break;
    }
  }
  if (citations.length > 0) out.push({ kind: "references", items: citations });
  return out;
}

/**
 * Group converted blocks into ordered sections. `rows` and `blocks` are
 * index-aligned (row i ↔ blocks[i + objectivesOffset]); the objectives/
 * prerequisites callouts always lead the OBJECTIVES / PREREQUISITES sections.
 */
export function groupIntoSections(
  rows: readonly DbBlockRow[],
  blocks: readonly LessonBlock[],
  subjectGroupKey: string,
): SectionedLesson {
  // objectives callout offset: how many synthetic blocks lead the array
  const objectivesOffset = blocks.findIndex((b) => b.kind !== "objectives" && !(b.kind === "callout" && b.title === "سابقہ معلومات"));

  const template = SUBJECT_SECTION_TEMPLATES[subjectGroupKey] ?? LESSON_SECTION_KEYS;
  const order = new Map<LessonSectionKey, number>();
  LESSON_SECTION_KEYS.forEach((k, i) => order.set(k, i)); // canonical fallback
  template.forEach((k, i) => order.set(k, i)); // template order wins

  const buckets = new Map<LessonSectionKey, { order: number; labelUr: string; blocks: { order: number; block: LessonBlock }[] }>();
  const sectionOf = (key: LessonSectionKey) => {
    if (!buckets.has(key)) {
      buckets.set(key, {
        order: order.get(key) ?? 999,
        labelUr: LESSON_SECTION_LABELS_UR[key],
        blocks: [],
      });
    }
    return buckets.get(key)!;
  };

  let lastArabicSection: LessonSectionKey | null = null;
  for (let i = 0; i < rows.length; i++) {
    const row = rows[i];
    const block = blocks[i + objectivesOffset];
    if (!block) continue;

    let key = (row.sectionKey as LessonSectionKey | null) ?? NATURAL_SECTION[row.type] ?? null;
    if (row.type === "URDU_TRANSLATION" && lastArabicSection) {
      // invariant: a translation stays in its Arabic passage's section
      key = lastArabicSection;
    }
    if (row.type === "ARABIC_PASSAGE") lastArabicSection = key;
    if (!key) key = "EXPLANATION";
    if (row.type === "VIDEO") key = "OPTIONAL_VIDEO";

    sectionOf(key).blocks.push({ order: row.orderIndex, block });
  }

  // synthetic leading blocks (objectives / prerequisites)
  for (let i = 0; i < objectivesOffset && i < blocks.length; i++) {
    const b = blocks[i];
    if (b.kind === "objectives") sectionOf("OBJECTIVES").blocks.push({ order: 0, block: b });
    else if (b.kind === "callout") sectionOf("PREREQUISITES").blocks.push({ order: 0, block: b });
  }

  const sections: SectionedLesson["sections"] = [...buckets.entries()]
    .filter(([, s]) => s.blocks.length > 0)
    .sort(([, a], [, b]) => a.order - b.order)
    .map(([key, s]) => ({ key, labelUr: s.labelUr, blocks: s.blocks }));

  return { sections, usedSectionKeys: sections.map((s) => s.key) };
}
