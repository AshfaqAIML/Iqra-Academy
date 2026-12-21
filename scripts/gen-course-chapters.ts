/**
 * gen-course-chapters.ts — regenerate the courses/ chapter navigation tree.
 *
 * Generates, from the platform's own typed content sources (nothing
 * invented, nothing edited), the GitHub-readable mirror of the reading
 * engine's content:
 *   1. CHAPTER-NN-<SLUG>.md chapter files for every book with produced
 *      lesson content (all published lessons rendered in full, in the
 *      same ordered sections the website reader uses).
 *   2. Book READMEs (chapter index, verification, coverage).
 *   3. YEAR-NN READMEs for every programme year (all 38 years).
 *   4. Appended navigation sections in courses/README.md and the 5
 *      programme READMEs (original text preserved; append is
 *      marker-guarded, so re-running is safe).
 *
 * Run from the repo root after new lesson content lands in
 * website/prisma/content/:
 *   npx tsx scripts/gen-course-chapters.ts
 *
 * Built-in verification: lesson counts, per-lesson presence, and
 * no-duplicate checks abort the run on any mismatch.
 *
 * Generates, from the repo's own typed content sources (nothing invented):
 *   1. Chapter markdown files (CHAPTER-NN-<SLUG>.md) for the four books with
 *      produced lesson content: بنیادی تعلیمِ عربی، میزان الصرف، نحوِ میر،
 *      الکافیہ — every published lesson rendered fully (Arabic passages with
 *      paired Urdu translations, explanations, tables, glossary, exercises
 *      with answers), grouped into the same ordered sections the website
 *      reader uses (ARABIC subject template).
 *   2. Book READMEs (chapter index, author/verification, coverage).
 *   3. Year READMEs for every programme year (all 38 years, 5 programmes).
 *   4. Appended navigation sections to the 5 programme READMEs and
 *      courses/README.md (existing text preserved verbatim).
 *
 * Canonical chapter-file locations: the 3-year programme (most condensed
 * pathway — the only one that contains all four books' primary teaching):
 *   YEAR-01: ARABIC-FOUNDATIONS, MIZAN-AS-SARF, NAHW-MIR
 *   YEAR-02: AL-KAFIYA
 * Other programmes link to these folders (no duplicated content).
 *
 * Run: node_modules/.bin/tsx gen.ts
 */
import * as fs from "node:fs";
import * as path from "node:path";

const ROOT = path.resolve(__dirname, ".."); // repo root (scripts/ lives at root)
const REPO = path.join(ROOT, "website");
const COURSES = path.join(ROOT, "courses");
const C = path.join(REPO, "prisma/content");

/* eslint-disable @typescript-eslint/no-var-requires */
const { CURRICULA } = require(path.join(REPO, "prisma/curriculum/index.ts"));
const { SUBJECTS } = require(path.join(REPO, "src/data/subjects.ts"));
const { BOOKS } = require(path.join(REPO, "src/data/books.ts"));
const af = require(path.join(C, "release1-arabic-foundations.ts"));
const mizan = require(path.join(C, "release1-mizan-syllabus.ts"));
const nahw = require(path.join(C, "release2-nahw-mir-syllabus.ts"));
const kafiya = require(path.join(C, "release3-kafiya-syllabus.ts"));

const lessonFiles = [
  "release1-af-lessons", "release1-af-lessons-ch2", "release1-af-lessons-ch3",
  "release1-af-lessons-ch4", "release1-af-lessons-ch5", "release1-af-lessons-ch6",
  "release1-af-lessons-ch7", "release1-af-lessons-ch8",
  "release1-mizan-lessons-ch1", "release1-mizan-lessons-ch3", "release1-mizan-lessons-ch4",
  "release1-mizan-lessons-ch5",
  "release2-nahw-lessons-ch1", "release2-nahw-lessons-ch2", "release2-nahw-lessons-ch3",
  "release2-nahw-lessons-ch4", "release2-nahw-lessons-ch5", "release2-nahw-lessons-ch6",
  "release2-nahw-lessons-ch7", "release2-nahw-lessons-ch8",
  "release3-kafiya-lessons-ch1", "release3-kafiya-lessons-ch2", "release3-kafiya-lessons-ch3",
  "release3-kafiya-lessons-ch4",
];

interface P12LessonDef {
  code: string;
  orderIndex: number;
  titleUr: string;
  chapter: number;
  estimatedDurationMinutes: number;
  learningObjectivesUr: string[];
  prerequisitesUr: string[];
  coveredTopicsUr: string[];
  blocks: any[];
}
interface P12Block {
  type: string;
  sectionKey: string;
  data: any;
}

// ---- collect every lesson, remembering its source file ----
const lessons: { lesson: P12LessonDef; srcFile: string }[] = [];
for (const f of lessonFiles) {
  const m = require(path.join(C, f + ".ts"));
  for (const v of Object.values(m) as any[]) {
    if (Array.isArray(v)) {
      for (const item of v)
        if (item && item.code && Array.isArray(item.blocks))
          lessons.push({ lesson: item as P12LessonDef, srcFile: `website/prisma/content/${f}.ts` });
    } else if (v && v.code && Array.isArray(v.blocks)) {
      lessons.push({ lesson: v as P12LessonDef, srcFile: `website/prisma/content/${f}.ts` });
    }
  }
}
const allLessons = lessons.map((l) => l.lesson);
const lessonSrcByCode = new Map(lessons.map((l) => [l.lesson.code, l.srcFile]));

/* ------------------------------------------------------------------ */
/* helpers                                                             */
/* ------------------------------------------------------------------ */

const URDU_DIGITS = ["۰", "۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹"];
const toUrduDigits = (n: number | string) =>
  String(n).replace(/[0-9]/g, (d) => URDU_DIGITS[Number(d)]);
const urduCount = (n: number, one: string, many: string) =>
  `${toUrduDigits(n)} ${n === 1 ? one : many}`;

const escCell = (s: string) => s.replace(/\|/g, "\\|");
const quoteLines = (s: string) =>
  s.split(/\n/).map((l) => (l.trim() === "" ? ">" : `> ${l}`)).join("\n");

const PROGRAMME_FOLDERS: Record<string, string> = {
  "three-year": "A-3-YEAR-DARS-E-NIZAMI",
  "five-year": "B-5-YEAR-DARS-E-NIZAMI",
  "seven-year": "C-7-YEAR-DARS-E-NIZAMI",
  "eight-year": "C-8-YEAR-DARS-E-NIZAMI",
  "fifteen-year": "D-15-YEAR-DARS-E-NIZAMI",
};
const PROGRAMME_NAMES_UR: Record<string, string> = {
  "three-year": "تین سالہ درسِ نظامی",
  "five-year": "پانچ سالہ درسِ نظامی",
  "seven-year": "سات سالہ درسِ نظامی",
  "eight-year": "آٹھ سالہ درسِ نظامی",
  "fifteen-year": "پندرہ سالہ درسِ نظامی",
};

const subjectBySlug = (slug: string) => SUBJECTS.find((s: any) => s.slug === slug);
const bookBySlug = (slug: string) => BOOKS.find((b: any) => b.slug === slug);

/* ------------------------------------------------------------------ */
/* the four content books                                              */
/* ------------------------------------------------------------------ */

interface ContentBook {
  slug: string;                 // DB/library slug
  folder: string;               // GitHub folder name (canonical)
  subjectSlug: string;
  codeSegment: string;          // lesson code segment 2 (AF/MZ/NM/KF)
  titleUr: string; titleAr: string; titleEn?: string;
  authorUr: string;
  eraUr?: string; levelUr?: string;
  descriptionUr: string;
  verificationNoteUr: string;
  assessmentPlanUr?: string;
  chapters: any[];              // syllabus ChapterSpec[]
  modules: any[];              // syllabus ModuleSpec[]
  coverage: Record<string, { chapters: number[]; policyUr: string }>;
  mappingScopes?: Record<string, string>;
  canonicalProgramme: string; canonicalYear: number;
  syllabusFile: string;
  chapterSlugEn: Record<number, string>;
  matnSourceRepoPath?: string;
}

const chapterSlugs = {
  af: {
    1: "INTRODUCTION-TO-ARABIC-AND-THE-SCRIPT",
    2: "ALPHABET-AND-PRONUNCIATION",
    3: "ARABIC-READING-SKILLS",
    4: "BASIC-ARABIC-VOCABULARY",
    5: "BASIC-SENTENCE-FORMATION",
    6: "INTRODUCTION-TO-ARABIC-GRAMMAR",
    7: "INTRODUCTORY-ARABIC-URDU-TRANSLATION",
    8: "PRACTICE-AND-REVISION",
  },
  mizan: {
    1: "INTRODUCTION-TO-THE-SCIENCE-OF-SARF",
    2: "BEGINNING-OF-VERB-CONJUGATION",
    3: "CONJUGATION-RULES-PASSIVE-NEGATION-EMPHASIS-PROHIBITION",
    4: "DERIVED-NOUNS-ISM-E-FAIL-TO-ISM-E-TAFDIL",
    5: "TASHIB-AND-BRANCHING-CONJUGATION-TABLES",
  },
  nahw: {
    1: "FOUNDATIONS-OF-NAHW-WORD-AND-SENTENCE",
    2: "SIGNS-OF-WORDS-MURAB-AND-MABNI",
    3: "INITIAL-DIVISIONS-OF-ISM",
    4: "SIXTEEN-MUTAMAKKIN-ISM-KINDS-AND-IRAAB-OF-MUDARI",
    5: "OPERATIVE-PARTICLES-FIRST-BAAB-OF-THE-BOOK",
    6: "FIIL-AND-ITS-MAMULAT-SECOND-BAAB-OF-THE-BOOK",
    7: "OPERATIVE-NOUNS-AND-TAWABE-THIRD-BAAB-OF-THE-BOOK",
    8: "CLOSING-MUNSARIF-GHAIR-MUNSARIF-AND-NON-OPERATIVE-PARTICLES",
  },
  kafiya: {
    1: "INTRODUCTION-KALIMA-KALAAM-IRAAB-AND-MAMNOO-MIN-AS-SARF",
    2: "MARFOOAT-1-FAIL-TANAZU-AND-MAFUL-MA-LAM-YUSAM-FAILUH",
    3: "MARFOOAT-2-MUBTADA-AND-KHABAR",
    4: "MARFOOAT-3-HUROOF-E-DAKHILA-UPON-MUBTADA",
    5: "MANSUBAT-1-MAFUL-MUTLAQ-MAFUL-BIH-AND-MUNADA",
    6: "MANSUBAT-2-ISTIGHAL-TAHDEER-ZUROOF-HAAL-AND-TAMEEZ",
    7: "MANSUBAT-3-MUSTASNA-KHABAR-E-KAANA-ISM-E-INNA-MA-AND-LA",
    8: "MAJROORAT-TAWABE-E-KHAMSA",
    9: "MABNI-PRONOUNS-TO-ADVERBS",
    10: "DIVISIONS-AND-DERIVATIVES-OF-ISM",
    11: "FIIL-KINDS-AND-RULINGS",
    12: "HUROOF-OPERATIVE-AND-NON-OPERATIVE",
  },
};

const mizanBook = bookBySlug("mizan-as-sarf");
const nahwBook = bookBySlug("nahw-mir");
const kafiyaBook = bookBySlug("al-kafiya");

const CONTENT_BOOKS: ContentBook[] = [
  {
    slug: "arabic-foundations",
    folder: "ARABIC-FOUNDATIONS",
    subjectSlug: "arabic-language",
    codeSegment: "AF",
    titleUr: af.AF_BOOK.titleUr,
    titleAr: af.AF_BOOK.titleAr,
    titleEn: af.AF_BOOK.titleEn,
    authorUr: af.AF_AUTHOR.nameUr,
    eraUr: af.AF_BOOK.historicalPeriodUr,
    descriptionUr: af.AF_BOOK.descriptionUr,
    verificationNoteUr: af.AF_BOOK.verificationNoteUr,
    assessmentPlanUr: af.AF_ASSESSMENT_PLAN_UR,
    chapters: af.AF_CHAPTERS,
    modules: af.AF_MODULES,
    coverage: af.AF_COVERAGE,
    mappingScopes: af.AF_BOOK_MAPPING_SCOPES,
    canonicalProgramme: "three-year",
    canonicalYear: 1,
    syllabusFile: "website/prisma/content/release1-arabic-foundations.ts",
    chapterSlugEn: chapterSlugs.af,
  },
  {
    slug: "mizan-as-sarf",
    folder: "MIZAN-AS-SARF",
    subjectSlug: "ilm-us-sarf",
    codeSegment: "MZ",
    titleUr: mizanBook.titleUr,
    titleAr: mizanBook.titleAr,
    authorUr: mizanBook.authorUr,
    eraUr: mizanBook.eraUr,
    levelUr: mizanBook.levelUr,
    descriptionUr: mizanBook.descriptionUr,
    verificationNoteUr: mizan.MIZAN_VERIFICATION_NOTE_UR,
    assessmentPlanUr: mizan.MIZAN_ASSESSMENT_PLAN_UR,
    chapters: mizan.MIZAN_CHAPTERS,
    modules: mizan.MIZAN_MODULES,
    coverage: mizan.MIZAN_COVERAGE,
    canonicalProgramme: "three-year",
    canonicalYear: 1,
    syllabusFile: "website/prisma/content/release1-mizan-syllabus.ts",
    chapterSlugEn: chapterSlugs.mizan,
  },
  {
    slug: "nahw-mir",
    folder: "NAHW-MIR",
    subjectSlug: "ilm-un-nahw",
    codeSegment: "NM",
    titleUr: nahwBook.titleUr,
    titleAr: nahwBook.titleAr,
    authorUr: nahwBook.authorUr,
    eraUr: nahwBook.eraUr,
    levelUr: nahwBook.levelUr,
    descriptionUr: nahwBook.descriptionUr,
    verificationNoteUr: nahw.NAHW_MIR_VERIFICATION_NOTE_UR,
    assessmentPlanUr: nahw.NAHW_MIR_ASSESSMENT_PLAN_UR,
    chapters: nahw.NAHW_MIR_CHAPTERS,
    modules: nahw.NAHW_MIR_MODULES,
    coverage: nahw.NAHW_MIR_COVERAGE,
    canonicalProgramme: "three-year",
    canonicalYear: 1,
    syllabusFile: "website/prisma/content/release2-nahw-mir-syllabus.ts",
    chapterSlugEn: chapterSlugs.nahw,
    matnSourceRepoPath: "progress-status/03-scholarly-research-and-references/release2-matn-usul-full.txt",
  },
  {
    slug: "al-kafiya",
    folder: "AL-KAFIYA",
    subjectSlug: "ilm-un-nahw",
    codeSegment: "KF",
    titleUr: kafiyaBook.titleUr,
    titleAr: kafiyaBook.titleAr,
    authorUr: kafiyaBook.authorUr,
    eraUr: kafiyaBook.eraUr,
    levelUr: kafiyaBook.levelUr,
    descriptionUr: kafiyaBook.descriptionUr,
    verificationNoteUr: kafiya.KAFIYA_VERIFICATION_NOTE_UR,
    assessmentPlanUr: kafiya.KAFIYA_ASSESSMENT_PLAN_UR,
    chapters: kafiya.KAFIYA_CHAPTERS,
    modules: kafiya.KAFIYA_MODULES,
    coverage: kafiya.KAFIYA_COVERAGE,
    canonicalProgramme: "three-year",
    canonicalYear: 2,
    syllabusFile: "website/prisma/content/release3-kafiya-syllabus.ts",
    chapterSlugEn: chapterSlugs.kafiya,
    matnSourceRepoPath: "progress-status/03-scholarly-research-and-references/release3-matn-usul-kafiya.txt",
  },
];

// lessons per book (by code segment), sorted chapter → orderIndex
for (const b of CONTENT_BOOKS) {
  (b as any).lessons = allLessons
    .filter((l) => l.code.split("-")[1] === b.codeSegment)
    .sort((x, y) => x.chapter - y.chapter || x.orderIndex - y.orderIndex);
}
const lessonsOf = (b: ContentBook) => (b as any).lessons as P12LessonDef[];
const lessonsOfChapter = (b: ContentBook, ch: number) =>
  lessonsOf(b).filter((l) => l.chapter === ch);

/* ------------------------------------------------------------------ */
/* section model — mirrors the website reader (ARABIC subject template)*/
/* ------------------------------------------------------------------ */

const SECTION_ORDER = [
  "INTRODUCTION", "OBJECTIVES", "PREREQUISITES", "ARABIC_TEXT", "TRANSLATION",
  "VOCABULARY", "EXPLANATION", "TERMS", "ANALYSIS", "EXAMPLES", "APPLICATIONS",
  "DISCUSSIONS", "SUMMARY", "QUESTIONS", "EXERCISES", "REFERENCES",
  "FURTHER_READING", "OPTIONAL_VIDEO",
];
const SECTION_LABELS_UR: Record<string, string> = {
  TITLE: "سبق کا عنوان",
  INTRODUCTION: "تمہید",
  OBJECTIVES: "مقاصدِ تعلیم",
  PREREQUISITES: "سابقہ معلومات",
  ARABIC_TEXT: "اصل عربی عبارت",
  TRANSLATION: "اردو ترجمہ",
  EXPLANATION: "تفصیلی اردو تشریح",
  TERMS: "اہم اصطلاحات",
  VOCABULARY: "لغوی وضاحت",
  ANALYSIS: "قواعد اور علمی تحلیل",
  EXAMPLES: "مثالیں",
  APPLICATIONS: "عملی تطبیقات",
  DISCUSSIONS: "اہم علمی مباحث",
  SUMMARY: "سبق کا خلاصہ",
  QUESTIONS: "سوالات",
  EXERCISES: "مشقیں",
  REFERENCES: "حوالہ جات",
  FURTHER_READING: "مزید مطالعہ",
  OPTIONAL_VIDEO: "اختیاری ویڈیو",
};
const NATURAL_SECTION: Record<string, string> = {
  ARABIC_PASSAGE: "ARABIC_TEXT", NARRATORS: "ARABIC_TEXT",
  URDU_TRANSLATION: "TRANSLATION",
  EXPLANATION_UR: "EXPLANATION", CALLOUT: "EXPLANATION", FOOTNOTE: "EXPLANATION",
  DEFINITION: "TERMS", GLOSSARY: "TERMS",
  TABLE: "ANALYSIS", MATH: "ANALYSIS", IMAGE: "ANALYSIS",
  EXAMPLE: "EXAMPLES",
  SUMMARY: "SUMMARY",
  EXERCISE: "EXERCISES",
  REFERENCE: "REFERENCES",
  EDITOR_NOTE: "INTRODUCTION", VIDEO: "OPTIONAL_VIDEO",
};

interface Sec { key: string; blocks: { idx: number; b: P12Block }[] }

/** Port of the reader's groupIntoSections (lesson-level). */
function sectionLesson(l: P12LessonDef): Sec[] {
  const buckets = new Map<string, Sec>();
  const secOf = (k: string) => {
    if (!buckets.has(k)) buckets.set(k, { key: k, blocks: [] });
    return buckets.get(k)!;
  };
  let lastArabicSection: string | null = null;
  l.blocks.forEach((b, i) => {
    let key = b.sectionKey ?? NATURAL_SECTION[b.type] ?? "EXPLANATION";
    if (b.type === "URDU_TRANSLATION" && lastArabicSection) key = lastArabicSection;
    if (b.type === "ARABIC_PASSAGE") lastArabicSection = key;
    secOf(key).blocks.push({ idx: i, b });
  });
  return SECTION_ORDER.filter((k) => buckets.has(k)).map((k) => buckets.get(k)!);
}

/* ------------------------------------------------------------------ */
/* block renderers                                                     */
/* ------------------------------------------------------------------ */

const EXERCISE_LABELS_UR: Record<string, string> = {
  BASIC_UNDERSTANDING: "بنیادی فہم",
  SHORT_ANSWER: "مختصر جواب",
  DETAILED_QUESTION: "تفصیلی سوال",
  ARABIC_TRANSLATION: "عربی ترجمہ کی مشق",
  TERMINOLOGY: "اصطلاحات کی مشق",
  APPLICATION: "عملی تطبیق",
  MULTIPLE_CHOICE: "کثیر الاختیاری",
  ANSWER_KEY: "جامع جوابات و تشریحات",
};
const CALLOUT_LABELS_UR: Record<string, string> = {
  definition: "تعریف", note: "نوٹ", warning: "تنبیہ", tip: "نکتہ",
};
const OPTION_LETTERS = ["الف", "ب", "ج", "د", "ہ", "و", "ز", "ح", "ط", "ی"];

function renderBlock(b: P12Block, passageNo: number, exNo: { n: number }, sectionLabel?: string): string[] {
  const out: string[] = [];
  const d = b.data ?? {};
  switch (b.type) {
    case "EDITOR_NOTE":
      out.push(`> **نوٹِ ادارہ:** ${d.text}`);
      break;
    case "EXPLANATION_UR":
      // block title that merely repeats its section heading is redundant
      if (d.title && d.title !== sectionLabel) out.push(`**${d.title}**`);
      out.push(d.text);
      break;
    case "ARABIC_PASSAGE":
      out.push(`**عربی عبارت ${toUrduDigits(passageNo)}:**`);
      out.push("");
      out.push(quoteLines(d.textAr));
      if (d.source) out.push(`> — ${d.source}`);
      break;
    case "URDU_TRANSLATION":
      // rendered beneath its passage by the caller; nothing to do here
      break;
    case "CALLOUT": {
      const label = CALLOUT_LABELS_UR[d.variant] ?? "نوٹ";
      out.push(`> **${d.title}** (${label})`);
      out.push(">");
      out.push(quoteLines(d.text));
      break;
    }
    case "TABLE": {
      if (d.caption) out.push(`**${d.caption}**`);
      const header = (d.headers as string[]).map((h) => escCell(h)).join(" | ");
      out.push(`| ${header} |`);
      out.push(`|${(d.headers as string[]).map(() => "---").join("|")}|`);
      for (const row of d.rows as string[][]) {
        out.push(`| ${row.map((c) => escCell(c ?? "")).join(" | ")} |`);
      }
      break;
    }
    case "GLOSSARY":
      out.push("| عربی | اردو | نوٹ |");
      out.push("|---|---|---|");
      for (const it of d.items as { ar: string; ur: string; note?: string }[]) {
        out.push(`| ${escCell(it.ar)} | ${escCell(it.ur)} | ${escCell(it.note ?? "—")} |`);
      }
      break;
    case "EXAMPLE":
      for (const it of d.items as { ar: string; ur: string }[]) {
        out.push(`- **${it.ar}** — ${it.ur}`);
      }
      break;
    case "SUMMARY":
      for (const p of d.points as string[]) out.push(`- ${p}`);
      break;
    case "EXERCISE": {
      const n = ++exNo.n;
      const label = d.exerciseType ? EXERCISE_LABELS_UR[d.exerciseType] : null;
      out.push(`**سوال ${toUrduDigits(n)}${label ? ` (${label})` : ""}:** ${d.question}`);
      if (Array.isArray(d.options) && d.options.length > 0) {
        (d.options as string[]).forEach((opt, i) => {
          const mark =
            d.answerIndex != null && d.answerIndex === i + 1 ? " ✔" : "";
          out.push(`   ${OPTION_LETTERS[i] ?? i + 1}) ${opt}${mark}`);
        });
      }
      out.push(`> **جواب:** ${d.answer}`);
      if (d.explanationUr) out.push(`> **وضاحت:** ${d.explanationUr}`);
      break;
    }
    case "REFERENCE":
      out.push(`- ${d.citationUr}`);
      break;
    default:
      // unknown block type — never silently drop content
      out.push(`> [${b.type}] ${JSON.stringify(d)}`);
      break;
  }
  return out;
}

function renderLesson(l: P12LessonDef, bookTitleUr: string): string {
  const L: string[] = [];
  L.push(`## سبق ${toUrduDigits(l.orderIndex)} — ${l.titleUr}`);
  L.push("");
  const web = `/ur/read/${l.code}`;
  L.push(
    `\`${l.code}\` · ${toUrduDigits(l.estimatedDurationMinutes)} منٹ · ویب ایپ راستہ: \`${web}\`` +
      (lessonSrcByCode.has(l.code)
        ? ` · ماخذ فائل: [\`${lessonSrcByCode.get(l.code)}\`](../../../../${lessonSrcByCode.get(l.code)})`
        : "")
  );
  L.push("");

  const secs = sectionLesson(l);
  // the website reader always renders lesson objectives + prerequisites at the
  // head of a lesson (dbBlocksToLessonBlocks prepends them) — do the same even
  // when no explicit block carries those section keys
  const obj = l.learningObjectivesUr ?? [];
  const pre = l.prerequisitesUr ?? [];
  const posOf = (k: string) => SECTION_ORDER.indexOf(k);
  if (obj.length && !secs.some((s) => s.key === "OBJECTIVES")) {
    const at = secs.findIndex((s) => posOf(s.key) > posOf("OBJECTIVES"));
    secs.splice(at === -1 ? 0 : at, 0, { key: "OBJECTIVES", blocks: [] });
  }
  if (pre.length && !secs.some((s) => s.key === "PREREQUISITES")) {
    const at = secs.findIndex((s) => posOf(s.key) > posOf("PREREQUISITES"));
    secs.splice(at === -1 ? 0 : at, 0, { key: "PREREQUISITES", blocks: [] });
  }
  // translations paired by global 1-based block index of their passage
  const translationByPassageIdx = new Map<number, string>();
  l.blocks.forEach((b, i) => {
    if (b.type === "URDU_TRANSLATION")
      translationByPassageIdx.set(b.data.arabicBlockOrder, b.data.textUr);
  });

  for (const sec of secs) {
    // OBJECTIVES / PREREQUISITES synthetic lead-ins (reader model)
    if (sec.key === "OBJECTIVES" && l.learningObjectivesUr?.length) {
      L.push(`### ${SECTION_LABELS_UR.OBJECTIVES}`);
      for (const o of l.learningObjectivesUr) L.push(`- ${o}`);
      L.push("");
    }
    if (sec.key === "PREREQUISITES" && l.prerequisitesUr?.length) {
      L.push(`### ${SECTION_LABELS_UR.PREREQUISITES}`);
      for (const p of l.prerequisitesUr) L.push(`- ${p}`);
      L.push("");
    }
    L.push(`### ${SECTION_LABELS_UR[sec.key] ?? sec.key}`);
    L.push("");
    let passageNo = 0;
    const exNo = { n: 0 };
    for (const { idx, b } of sec.blocks) {
      if (b.type === "URDU_TRANSLATION") continue; // rendered under its passage
      if (b.type === "ARABIC_PASSAGE") passageNo++;
      L.push(...renderBlock(b, passageNo, exNo, SECTION_LABELS_UR[sec.key]));
      if (b.type === "ARABIC_PASSAGE") {
        const t = translationByPassageIdx.get(idx + 1);
        if (t != null) {
          L.push("");
          L.push("**اردو ترجمہ:**");
          L.push("");
          L.push(quoteLines(t));
        }
      }
      L.push("");
    }
  }
  return L.join("\n").replace(/\n{3,}/g, "\n\n").trimEnd() + "\n";
}

/* ------------------------------------------------------------------ */
/* chapter files                                                       */
/* ------------------------------------------------------------------ */

const chapterFileName = (b: ContentBook, order: number) =>
  `CHAPTER-${String(order).padStart(2, "0")}-${b.chapterSlugEn[order]}.md`;

function canonicalDir(b: ContentBook) {
  return path.join(
    COURSES,
    PROGRAMME_FOLDERS[b.canonicalProgramme],
    `YEAR-${String(b.canonicalYear).padStart(2, "0")}`,
    b.folder
  );
}

function chapterHeaderTable(b: ContentBook, ch: any, order: number, totalChapters: number) {
  const rows: string[][] = [];
  rows.push(["باب", `${toUrduDigits(order)} از ${toUrduDigits(totalChapters)}`]);
  rows.push(["عنوانِ باب", ch.titleUr]);
  if ((ch as any).titleAr) rows.push(["عنوانِ عربی", (ch as any).titleAr]);
  rows.push(["کتاب", b.titleUr]);
  rows.push(["مصنف", b.authorUr]);
  rows.push(["مضمون", subjectBySlug(b.subjectSlug)?.nameUr ?? b.subjectSlug]);
  const pub = lessonsOfChapter(b, order);
  rows.push([
    "اسباق",
    pub.length > 0
      ? `${urduCount(pub.length, "مطبوعہ سبق", "مطبوعہ اسباق")} — انہی اسباق کی فائل ذیل میں مکمل درج ہے`
      : "اسباق زیرِ تولید ہیں (ابھی مطبوعہ درسی مواد شامل نہیں)",
  ]);
  if (ch.requiredTopicsUr?.length)
    rows.push(["مطلوبہ موضوعات", ch.requiredTopicsUr.join(" · ")]);
  if (ch.anchorUr) rows.push(["حوالۂ نصاب", ch.anchorUr]);
  return rows;
}

function renderChapterFile(b: ContentBook, order: number): string {
  const ch = b.chapters.find((c: any) => c.order === order);
  if (!ch) throw new Error(`chapter ${order} missing for ${b.slug}`);
  const total = b.chapters.length;
  const pub = lessonsOfChapter(b, order);
  const L: string[] = [];
  // chapter titles already begin with «باب …» — never duplicate the prefix
  const chapterHeading = ch.titleUr.startsWith("باب")
    ? ch.titleUr
    : `باب ${toUrduDigits(order)}: ${ch.titleUr}`;
  L.push(`# ${b.titleUr} — ${chapterHeading}`);
  L.push("");
  L.push(
    `> کتاب: **${b.titleUr}** (${b.titleAr}) · مصنف: ${b.authorUr} · مضمون: ${
      subjectBySlug(b.subjectSlug)?.nameUr
    } — [کتاب کے ابواب کا صفحہ](./README.md)`
  );
  const prev = order > 1 ? chapterFileName(b, order - 1) : null;
  const next = order < total ? chapterFileName(b, order + 1) : null;
  const nav: string[] = [];
  if (prev) nav.push(`[← پچھلا باب](./${prev})`);
  nav.push(`[کتاب کا صفحہ](./README.md)`);
  if (next) nav.push(`[اگلا باب →](./${next})`);
  L.push(`> ${nav.join(" · ")}`);
  L.push("");
  L.push("| | |");
  L.push("|---|---|");
  for (const r of chapterHeaderTable(b, ch, order, total)) L.push(`| ${escCell(r[0])} | ${escCell(r[1])} |`);
  L.push("");
  L.push(
    `> ویب ایپلیکیشن میں کتاب کا صفحہ \`/ur/library/${b.slug}\`، ابواب \`/ur/library/${b.slug}/chapters\` — اور ہر سبق اپنے کوڈ پر: \`/ur/read/<سبق کا کوڈ>\`۔`
  );
  L.push("");
  if (pub.length === 0) {
    L.push("---");
    L.push("");
    L.push("## اس باب کے اسباق ابھی زیرِ تولید ہیں");
    L.push("");
    L.push(
      "یہ باب نصابی ڈھانچے میں تصدیق شدہ ہے (عنوان، مطلوبہ موضوعات اور حوالۂ نصاب اوپر درج ہیں)، مگر اس کے اسباق ابھی تیار نہیں ہوئے۔ " +
        "نا مکمل مواد کو مکمل کہلا کر پیش نہیں کیا جاتا — اسباق سلسلۂ ریلیز کی اگلی بیچوں میں اسی فائل میں شامل ہوں گے۔ " +
        `نصابی خاکہ ماخذ فائل میں دستیاب ہے: [\`${b.syllabusFile}\`](../../../../${b.syllabusFile})۔`
    );
    L.push("");
  } else {
    L.push("---");
    L.push("");
    // lessons in order
    for (const l of pub) {
      L.push(renderLesson(l, b.titleUr));
      L.push("");
      L.push("---");
      L.push("");
    }
  }
  return L.join("\n").replace(/\n{3,}/g, "\n\n").trimEnd() + "\n";
}

/* ------------------------------------------------------------------ */
/* book README                                                        */
/* ------------------------------------------------------------------ */

function renderBookREADME(b: ContentBook): string {
  const L: string[] = [];
  const total = b.chapters.length;
  const pubAll = lessonsOf(b);
  L.push(`# ${b.titleUr} — ${b.titleAr}`);
  L.push("");
  if (b.titleEn) L.push(`**${b.titleEn}**`);
  L.push("");
  L.push("| | |");
  L.push("|---|---|");
  const meta: [string, string][] = [
    ["مصنف", b.authorUr],
    ["مضمون", subjectBySlug(b.subjectSlug)?.nameUr ?? b.subjectSlug],
    ["دور", b.eraUr ?? "—"],
    ["درجہ", b.levelUr ?? "—"],
    ["کل ابواب", toUrduDigits(total)],
    ["مطبوعہ اسباق", `${toUrduDigits(pubAll.length)} (نصابی سلسلوں کی تکمیل جاری ہے)`],
    ["ویب ایپ راستہ", `/ur/library/${b.slug} · ابواب: /ur/library/${b.slug}/chapters`],
  ];
  for (const [k, v] of meta) L.push(`| ${escCell(k)} | ${escCell(v)} |`);
  L.push("");
  L.push(`## تعارف`);
  L.push("");
  L.push(b.descriptionUr);
  L.push("");
  L.push(`## تصدیقی نوٹ`);
  L.push("");
  L.push(b.verificationNoteUr);
  if (b.matnSourceRepoPath) {
    L.push("");
    L.push(
      `متنِ مصدر کا محفوظ شدہ کارپس: [\`${b.matnSourceRepoPath}\`](../../../../${b.matnSourceRepoPath})۔`
    );
  }
  L.push("");
  if (b.assessmentPlanUr) {
    L.push(`## نصابی جانچ کا ڈھانچہ`);
    L.push("");
    L.push(b.assessmentPlanUr);
    L.push("");
  }
  L.push(`## ماڈیولز`);
  L.push("");
  L.push("| ماڈیول | تفصیل | ابواب |");
  L.push("|---|---|---|");
  for (const m of b.modules) {
    L.push(
      `| ${escCell(m.titleUr)} | ${escCell(m.descriptionUr ?? "—")} | ${escCell(
        (m.chapters as number[]).map((c) => toUrduDigits(c)).join("، ")
      )} |`
    );
  }
  L.push("");
  L.push(`## ابواب — فہرستِ مطالعہ`);
  L.push("");
  L.push("| باب | عنوان | مطلوبہ موضوعات | اسباق | فائل |");
  L.push("|---|---|---|---|---|");
  for (const ch of b.chapters) {
    const pub = lessonsOfChapter(b, ch.order);
    L.push(
      `| ${toUrduDigits(ch.order)} | ${escCell(ch.titleUr)} | ${toUrduDigits(
        ch.requiredTopicsUr?.length ?? 0
      )} | ${pub.length > 0 ? toUrduDigits(pub.length) : "زیرِ تولید"} | [` +
        `${chapterFileName(b, ch.order).replace(/\.md$/, "")}](./${chapterFileName(b, ch.order)}) |`
    );
  }
  L.push("");
  L.push(`## پروگرام وار احاطۂ نصاب (coverage)`);
  L.push("");
  L.push("| پروگرام · سال | ابواب | پالیسی |");
  L.push("|---|---|---|");
  for (const key of Object.keys(b.coverage)) {
    const [prog, yr] = key.split("|");
    const cov = b.coverage[key];
    const progFolder = PROGRAMME_FOLDERS[prog];
    const yr2 = String(Number(yr)).padStart(2, "0");
    let href: string;
    if (prog === b.canonicalProgramme) {
      href =
        Number(yr) === b.canonicalYear
          ? `../README.md`
          : `../../YEAR-${yr2}/README.md`;
    } else {
      href = `../../../${progFolder}/YEAR-${yr2}/README.md`;
    }
    const link = `[\`${progFolder}/YEAR-${yr2}\`](${href})`;
    L.push(
      `| ${link} | ${escCell(cov.chapters.map((c) => toUrduDigits(c)).join("، "))} | ${escCell(cov.policyUr)} |`
    );
  }
  L.push("");
  L.push(`## مآخذ فائلیں`);
  L.push("");
  L.push(`- نصابی خاکہ (ابواب، موضوعات، حوالے): [\`${b.syllabusFile}\`](../../../../${b.syllabusFile})`);
  const srcFiles = [...new Set(lessonsOf(b).map((l) => lessonSrcByCode.get(l.code)!))].sort();
  for (const f of srcFiles) L.push(`- اسباقِ مطبوعہ: [\`${f}\`](../../../../${f})`);
  L.push("");
  L.push(
    `> اصل درسی مواد انہی ماخذ فائلوں سے پیدا ہوتا ہے — یہ فولڈر اس کا قابلِ مطالعہ عکس ہے۔ مواد میں کوئی تبدیلی ماخذ فائلوں میں ہوتی ہے، پھر یہاں تازہ کیا جاتا ہے۔`
  );
  L.push("");
  return L.join("\n");
}

/* ------------------------------------------------------------------ */
/* year READMEs (all programmes)                                        */
/* ------------------------------------------------------------------ */

interface AvailRow {
  book: ContentBook;
  chapters: number[];
  policyUr: string;
}

function yearAvailability(programmeSlug: string, year: number): AvailRow[] {
  const rows: AvailRow[] = [];
  const key = `${programmeSlug}|${year}`;
  for (const b of CONTENT_BOOKS) {
    const cov = b.coverage[key];
    if (cov) rows.push({ book: b, chapters: cov.chapters, policyUr: cov.policyUr });
  }
  return rows;
}

/** relative link from a programme-year README to a book folder (canonical under A) */
function bookLinkFromYearREADME(fromProgramme: string, fromYear: number, b: ContentBook): string {
  const targetDir = path.join(
    PROGRAMME_FOLDERS[b.canonicalProgramme],
    `YEAR-${String(b.canonicalYear).padStart(2, "0")}`,
    b.folder
  );
  if (fromProgramme === b.canonicalProgramme && fromYear === b.canonicalYear) {
    return `./${b.folder}/README.md`;
  }
  // courses/<prog>/YEAR-NN → courses/ → target
  return `../../${targetDir}/README.md`;
}

function renderYearREADME(programmeSlug: string, yearIdx: number): string {
  const prog = CURRICULA[programmeSlug];
  const year = prog.years[yearIdx];
  const yearNum = yearIdx + 1;
  const folder = PROGRAMME_FOLDERS[programmeSlug];
  const L: string[] = [];
  L.push(`# سالِ ${toUrduDigits(yearNum)} — ${PROGRAMME_NAMES_UR[programmeSlug]}`);
  L.push("");
  const nav: string[] = [];
  if (yearNum > 1)
    nav.push(`[← سالِ ${toUrduDigits(yearNum - 1)}](../YEAR-${String(yearNum - 1).padStart(2, "0")}/README.md)`);
  nav.push(`[پروگرام کا صفحہ](../README.md)`);
  if (yearNum < prog.years.length)
    nav.push(`[سالِ ${toUrduDigits(yearNum + 1)} →](../YEAR-${String(yearNum + 1).padStart(2, "0")}/README.md)`);
  L.push(`> ${nav.join(" · ")}`);
  L.push("");
  L.push(
    `> ویب ایپ راستہ: \`/ur/programmes/${programmeSlug}/years/${yearNum}\``
  );
  L.push("");
  L.push("| | |");
  L.push("|---|---|");
  const meta: [string, string][] = [
    ["مجموعی ساعاتِ تعلیم", toUrduDigits(year.totalLearningHours)],
    ["سالانہ مقاصد", year.objectivesUr],
    ["مراجعہ", year.revisionUnitsUr],
    ["امتحانات", year.examinationsUr],
    ["معیاراتِ تکمیل", year.completionCriteriaUr],
  ];
  for (const [k, v] of meta) L.push(`| ${escCell(k)} | ${escCell(v)} |`);
  L.push("");
  L.push(`## مضامین`);
  L.push("");
  let sNo = 0;
  const avail = yearAvailability(programmeSlug, yearNum);
  const hasContentBooksInBooks =
    new Set(avail.map((a) => a.book.slug));
  for (const s of year.subjects) {
    sNo++;
    const sub = subjectBySlug(s.slug);
    L.push(
      `### ${toUrduDigits(sNo)}. ${sub?.nameUr ?? s.slug}${sub ? ` (${sub.nameEn})` : ""} — ${toUrduDigits(s.hours)} گھنٹے`
    );
    L.push("");
    L.push(`- **مقاصد:** ${s.objectivesUr}`);
    L.push(`- **جانچ:** ${s.assessmentUr}`);
    const bookLines: string[] = [];
    for (const bk of s.books ?? []) {
      const cat = bookBySlug(bk.slug);
      const title = cat ? cat.titleUr : bk.slug;
      const cBook = CONTENT_BOOKS.find((x) => x.slug === bk.slug);
      if (cBook) {
        bookLines.push(
          `  - [**${title}** (${bk.scopeUr}) — ابواب کی فائلیں](${bookLinkFromYearREADME(programmeSlug, yearNum, cBook)})`
        );
      } else {
        bookLines.push(`  - ${title} (${bk.scopeUr})`);
      }
    }
    // Academy Arabic Foundations attaches to زبانِ عربی via coverage mapping
    const afAvail = avail.find((a) => a.book.slug === "arabic-foundations");
    if (s.slug === "arabic-language" && afAvail) {
      const scope =
        afAvail.book.mappingScopes?.[`${programmeSlug}|${yearNum}`] ?? "";
      bookLines.push(
        `  - [**${afAvail.book.titleUr}**${scope ? ` (${scope})` : ""} — ابواب کی فائلیں](${bookLinkFromYearREADME(programmeSlug, yearNum, afAvail.book)})`
      );
    }
    L.push(`- **کتب:**`);
    L.push(...bookLines.length ? bookLines : ["  —"]);
    if (s.prereqs?.length) {
      const names = s.prereqs.map((p: string) => subjectBySlug(p)?.nameUr ?? p);
      L.push(`- **پیشگی مضامین:** ${names.join("، ")}`);
    }
    L.push("");
  }
  if (avail.length > 0) {
    L.push(`## دستیاب باب فائلیں — اصل مطالعہ`);
    L.push("");
    L.push(
      "نیچے کی کتب کے اصل باب فائلیں تیار ہیں — ہر باب کی فائل میں مکمل مطبوعہ اسباق (عربی متن، اردو ترجمہ، تشریح، مشقیں و جوابات) درج ہیں:"
    );
    L.push("");
    for (const a of avail) {
      const b = a.book;
      const pubAll = lessonsOf(b);
      const pubInYear = a.chapters.reduce(
        (n, c) => n + lessonsOfChapter(b, c).length, 0
      );
      L.push(
        `- [**${b.titleUr}**](${bookLinkFromYearREADME(programmeSlug, yearNum, b)}) — باب ${a.chapters
          .map((c) => toUrduDigits(c))
          .join("، ")} · ${urduCount(pubInYear, "مطبوعہ سبق", "مطبوعہ اسباق")} اس سال کے احاطہ میں (کتاب میں کل ${toUrduDigits(pubAll.length)})`
      );
      L.push(`  - پالیسی: ${a.policyUr}`);
    }
    L.push("");
  }
  const plainBooks = (year.subjects as any[]).some((s) =>
    (s.books ?? []).some((bk: any) => !CONTENT_BOOKS.some((x) => x.slug === bk.slug))
  );
  if (plainBooks) {
    L.push(
      "> باقی کتب کے باب فائلیں جیسے جیسے ان کا درسی مواد سلسلۂ ریلیز میں تیار ہوگا شامل کیا جائے گا — نا مکمل مواد کبھی مکمل کہلا کر پیش نہیں کیا جاتا۔"
    );
    L.push("");
  }
  return L.join("\n");
}

/* ------------------------------------------------------------------ */
/* programme README append + courses README append                      */
/* ------------------------------------------------------------------ */

function programmeAppendSection(programmeSlug: string): string {
  const prog = CURRICULA[programmeSlug];
  const folder = PROGRAMME_FOLDERS[programmeSlug];
  const L: string[] = [];
  L.push("");
  L.push("---");
  L.push("");
  L.push(`## سالانہ صفحات — GitHub پر نیویگیشن`);
  L.push("");
  L.push(
    `ہر سال کا صفحہ اس سال کے مضامین، کتب، مقاصد، امتحانات اور دستیاب باب فائلوں کے روابط رکھتا ہے:`
  );
  L.push("");
  L.push("| سال | ساعات | مضامین | دستیاب باب فائلیں |");
  L.push("|---|---|---|---|");
  for (let i = 0; i < prog.years.length; i++) {
    const y = prog.years[i];
    const yearNum = i + 1;
    const avail = yearAvailability(programmeSlug, yearNum);
    const availTxt =
      avail.length > 0 ? avail.map((a) => a.book.titleUr).join(" · ") : "—";
    L.push(
      `| [سالِ ${toUrduDigits(yearNum)}](./YEAR-${String(yearNum).padStart(2, "0")}/README.md) | ${toUrduDigits(
        y.totalLearningHours
      )} | ${toUrduDigits(y.subjects.length)} | ${escCell(availTxt)} |`
    );
  }
  L.push("");
  const allAvail: { key: string; book: ContentBook }[] = [];
  for (let i = 0; i < prog.years.length; i++)
    for (const a of yearAvailability(programmeSlug, i + 1))
      if (!allAvail.some((x) => x.book.slug === a.book.slug))
        allAvail.push({ key: `${programmeSlug}|${i + 1}`, book: a.book });
  if (allAvail.length > 0) {
    if (programmeSlug === "three-year") {
      L.push(
        `اس راہِ تعلیم میں چار کتب کے اصل باب فائلیں اسی فولڈر میں مرتب ہیں — سالِ اول میں [ARABIC-FOUNDATIONS](./YEAR-01/ARABIC-FOUNDATIONS/README.md) · [MIZAN-AS-SARF](./YEAR-01/MIZAN-AS-SARF/README.md) · [NAHW-MIR](./YEAR-01/NAHW-MIR/README.md) اور سالِ دوم میں [AL-KAFIYA](./YEAR-02/AL-KAFIYA/README.md)۔ ہر باب کی فائل میں مکمل مطبوعہ اسباق موجود ہیں۔`
      );
    } else {
      L.push(
        `اس راہِ تعلیم کے شامل کردہ بنیادی کتب (بنیادی تعلیمِ عربی، میزان الصرف، نحوِ میر، الکافیہ) کی اصل باب فائلیں مشترکہ واحدیں ہیں — انہیں [تین سالہ راہِ تعلیم](../A-3-YEAR-DARS-E-NIZAMI/README.md) کے سال اول و دوم کے فولڈرز میں ایک ہی جگہ رکھا گیا ہے تاکہ مواد کی ایک ہی مصدقہ نقل رہے۔ اوپر ہر سال کے صفحے سے ان فائلوں کے براہِ راست روابط موجود ہیں۔`
      );
    }
    L.push("");
  }
  return L.join("\n");
}

function coursesAppendSection(): string {
  const L: string[] = [];
  L.push("");
  L.push("---");
  L.push("");
  L.push("## نیویگیشن — کورس سے باب کی اصل فائل تک");
  L.push("");
  L.push(
    "ہر پروگرام فولڈر اب سال وار صفحات رکھتا ہے، اور ہر کتاب جس کا درسی مواد تیار ہو چکا ہے اس کے اصل باب فائلیں (`CHAPTER-NN-….md`) موجود ہیں۔ مسلسل سلسلہ یہ ہے:"
  );
  L.push("");
  L.push("```text");
  L.push("courses/ → پروگرام (مثلاً A-3-YEAR-DARS-E-NIZAMI)");
  L.push("        → YEAR-01/README.md          (سال کے مضامین و کتب)");
  L.push("        → MIZAN-AS-SARF/README.md    (کتاب کے ابواب کا صفحہ)");
  L.push("        → CHAPTER-01-….md            (اصل باب — مکمل اسباق)");
  L.push("```");
  L.push("");
  L.push(
    "چار کتب کے اصل باب فائلیں حاضر ہیں — ہر باب کی فائل میں مکمل مطبوعہ اسباق شامل ہیں (اصل عربی عبارت، ساتھ ہی اردو ترجمہ، تفصیلی تشریح، جداول، اصطلاحات، مشقیں و جوابات، حوالہ جات):"
  );
  L.push("");
  L.push("| کتاب | مصنف | ابواب | مطبوعہ اسباق | مقام |");
  L.push("|---|---|---|---|---|");
  for (const b of CONTENT_BOOKS) {
    const loc =
      b.canonicalProgramme === "three-year"
        ? `A-3-YEAR…/YEAR-${String(b.canonicalYear).padStart(2, "0")}`
        : "";
    L.push(
      `| [${b.titleUr}](./A-3-YEAR-DARS-E-NIZAMI/YEAR-${String(b.canonicalYear).padStart(2, "0")}/${b.folder}/README.md) | ${escCell(b.authorUr)} | ${toUrduDigits(b.chapters.length)} | ${toUrduDigits(lessonsOf(b).length)} | ${loc} |`
    );
  }
  L.push("");
  L.push(
    "یہ فائلیں اکیڈمی کے typed content sources (`website/prisma/content/`) سے پیدا ہوئی ہیں — مواد میں کوئی تخلیق نہیں ہوئی، صرف قابلِ مطالعہ عکس بنتا ہے۔ ویب ایپلیکیشن میں یہی مواد قاری کے انجن میں موجود ہے (`/ur/library/<کتاب>` · `/ur/read/<سبق کا کوڈ>`)۔"
  );
  L.push("");
  return L.join("\n");
}

/* ------------------------------------------------------------------ */
/* main                                                                */
/* ------------------------------------------------------------------ */

function main() {
  const written: { p: string; kind: string }[] = [];
  const mk = (p: string, content: string, kind: string) => {
    fs.mkdirSync(path.dirname(p), { recursive: true });
    fs.writeFileSync(p, content, "utf8");
    written.push({ p: path.relative("/tmp/iqra_repo", p), kind });
  };

  /* 1. book folders + chapter files + book READMEs (canonical: 3-year) */
  let chaptersWritten = 0, lessonsWritten = 0, blocksWritten = 0;
  for (const b of CONTENT_BOOKS) {
    const dir = canonicalDir(b);
    for (const ch of b.chapters) {
      const file = path.join(dir, chapterFileName(b, ch.order));
      const content = renderChapterFile(b, ch.order);
      mk(file, content, "chapter");
      chaptersWritten++;
      const nl = lessonsOfChapter(b, ch.order);
      lessonsWritten += nl.length;
      blocksWritten += nl.reduce((n, l) => n + l.blocks.length, 0);
      // lesson content present in file?
      for (const l of nl) {
        if (!content.includes(l.code))
          throw new Error(`lesson code missing in rendered chapter: ${l.code}`);
        if (!content.includes(l.titleUr))
          throw new Error(`lesson title missing: ${l.code}`);
      }
    }
    mk(path.join(dir, "README.md"), renderBookREADME(b), "book");
  }

  /* 2. year READMEs for every programme year */
  for (const slug of Object.keys(CURRICULA)) {
    const prog = CURRICULA[slug];
    for (let i = 0; i < prog.years.length; i++) {
      const p = path.join(
        COURSES, PROGRAMME_FOLDERS[slug], `YEAR-${String(i + 1).padStart(2, "0")}`, "README.md"
      );
      mk(p, renderYearREADME(slug, i), "year");
    }
  }

  /* 3. programme READMEs — append navigation (original preserved verbatim,
     except repairing the pre-existing broken ../../../website/prisma/content
     link, which was one directory too deep for this file's location) */
  for (const slug of Object.keys(CURRICULA)) {
    const p = path.join(COURSES, PROGRAMME_FOLDERS[slug], "README.md");
    let orig = fs.readFileSync(p, "utf8");
    orig = orig.replaceAll(
      "(../../../website/prisma/content)",
      "(../../website/prisma/content)"
    );
    if (!orig.includes("سالانہ صفحات")) {
      mk(p, orig.trimEnd() + "\n" + programmeAppendSection(slug), "programme-readme");
    }
  }

  /* 4. courses/README.md — append navigation section */
  {
    const p = path.join(COURSES, "README.md");
    const orig = fs.readFileSync(p, "utf8");
    if (!orig.includes("کورس سے باب کی اصل فائل تک")) {
      mk(p, orig.trimEnd() + "\n" + coursesAppendSection(), "courses-readme");
    }
  }

  /* ---- verification report ---- */
  const byKind: Record<string, number> = {};
  for (const w of written) byKind[w.kind] = (byKind[w.kind] ?? 0) + 1;
  console.log("=== generation summary ===");
  console.log("written files by kind:", byKind);
  console.log("chapters written:", chaptersWritten);
  console.log("lessons rendered:", lessonsWritten, "(expected", allLessons.length + ")");
  console.log("blocks rendered:", blocksWritten);
  if (lessonsWritten !== allLessons.length)
    throw new Error("LESSON COUNT MISMATCH");
  // every lesson rendered exactly once across chapter files
  const chapterFiles = written.filter((w) => w.kind === "chapter");
  const allChapterText = chapterFiles
    .map((w) => fs.readFileSync(path.join(ROOT, w.p), "utf8"))
    .join("\n");
  const codeCounts = new Map<string, number>();
  for (const m of allChapterText.matchAll(/`([A-Z]{2,4}-[A-Z]{2}-CH\d{2}-L\d{2})`/g)) {
    const c = m[1];
    codeCounts.set(c, (codeCounts.get(c) ?? 0) + 1);
  }
  const missing = allLessons.filter((l) => !codeCounts.has(l.code));
  const doubled = [...codeCounts.entries()].filter(([, n]) => n > 1);
  if (missing.length) throw new Error("missing lessons in output: " + missing.map((l) => l.code).join(","));
  if (doubled.length) throw new Error("duplicated lessons: " + JSON.stringify(doubled));
  console.log("all", allLessons.length, "lesson codes present exactly once across", chapterFiles.length, "chapter files — OK");
  console.log("per book:", CONTENT_BOOKS.map((b) => `${b.slug}: ${b.chapters.length} chapters, ${lessonsOf(b).length} lessons`).join(" · "));
}

main();
