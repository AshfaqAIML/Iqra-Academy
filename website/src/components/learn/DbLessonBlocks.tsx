import type { LessonBlock } from "@/lib/types";
import { LessonBlockRenderer } from "./LessonBlockRenderer";

/** Prompt 12 exercise-block extras passed through from the DB row. */
type ExerciseExtras = Pick<
  Extract<LessonBlock, { kind: "exercise" }>,
  "exerciseType" | "options" | "answerIndex" | "explanationUr"
>;

/** DB block row as stored (type/data per constants/content). */
interface DbBlockRow {
  orderIndex: number;
  type: string;
  data: unknown;
}

function calloutVariant(db: string): "definition" | "important" | "revision" {
  if (db === "definition") return "definition";
  if (db === "tip") return "revision";
  return "important"; // note | warning
}

/**
 * Convert DB lesson blocks (typed rows) to the renderer's block shapes.
 * Arabic passages and their Urdu translations arrive pre-paired from the
 * database (ArabicPassage ↔ UrduTranslation); consecutive REFERENCE rows are
 * grouped into one references list.
 */
export function dbBlocksToRenderBlocks(
  rows: readonly DbBlockRow[],
  objectives: readonly string[] | null | undefined,
): LessonBlock[] {
  const out: LessonBlock[] = [];
  if (objectives && objectives.length > 0) {
    out.push({ kind: "objectives", items: [...objectives] });
  }
  const citations: string[] = [];
  for (const row of rows) {
    const d = (row.data ?? {}) as Record<string, never>;
    switch (row.type) {
      case "ARABIC_PASSAGE":
        out.push({ kind: "arabic", text: d.textAr as unknown as string, source: d.source as unknown as string | undefined });
        break;
      case "URDU_TRANSLATION":
        out.push({ kind: "translation", text: d.textUr as unknown as string });
        break;
      case "EXPLANATION_UR":
        out.push({ kind: "explanation", title: d.title as unknown as string | undefined, text: d.text as unknown as string });
        break;
      case "EXAMPLE":
        out.push({ kind: "examples", items: d.items as unknown as { ar: string; ur: string }[] });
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
      case "TABLE":
        out.push({
          kind: "table",
          caption: d.caption as unknown as string | undefined,
          headers: d.headers as unknown as string[],
          rows: d.rows as unknown as string[][],
          arabicColumn: d.arabicColumn as unknown as number | undefined,
        });
        break;
      case "GLOSSARY":
        out.push({ kind: "vocabulary", items: d.items as unknown as { ar: string; ur: string; note?: string }[] });
        break;
      case "EXERCISE":
        out.push({
          kind: "exercise",
          question: d.question as unknown as string,
          answer: d.answer as unknown as string,
          exerciseType: d.exerciseType as unknown as ExerciseExtras["exerciseType"],
          options: (d.options as unknown as string[] | undefined) ?? undefined,
          answerIndex: d.answerIndex as unknown as number | undefined,
          explanationUr: d.explanationUr as unknown as string | undefined,
        });
        break;
      case "DEFINITION":
        out.push({
          kind: "callout",
          variant: "definition",
          // No recorded term → the Callout renders its translated default title.
          title: d.termUr as unknown as string | undefined,
          text: d.text as unknown as string,
        });
        break;
      case "CALLOUT":
        out.push({
          kind: "callout",
          variant: calloutVariant(d.variant as unknown as string),
          title: d.title as unknown as string,
          text: d.text as unknown as string,
        });
        break;
      case "SUMMARY":
        out.push({ kind: "summary", points: d.points as unknown as string[] });
        break;
      case "REFERENCE":
        citations.push(d.citationUr as unknown as string);
        break;
      case "FOOTNOTE":
      case "EDITOR_NOTE":
        out.push({ kind: "note", text: d.text as unknown as string });
        break;
      case "VIDEO":
        // optional video blocks are rendered from lesson.videos below the content
        break;
      default:
        break;
    }
  }
  if (citations.length > 0) out.push({ kind: "references", items: citations });
  return out;
}

/** Server component: renders DB lesson blocks through the shared renderer. */
export function DbLessonBlocks({
  blocks,
  objectives,
}: {
  blocks: readonly DbBlockRow[];
  objectives: readonly string[] | null | undefined;
}) {
  return <LessonBlockRenderer blocks={dbBlocksToRenderBlocks(blocks, objectives)} />;
}
