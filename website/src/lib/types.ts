/** Domain types — mirrors the database-architecture entity groups. */

export type ProgrammeFamilyId = "three-year" | "five-year" | "seven-eight-year" | "fifteen-year";

export type CurriculumClassification =
  | "traditional-structure" // روایتی ڈارسِ نظامی ڈھانچے پر مبنی
  | "academy-designed"; // اکیڈمی کا مرتب کردہ

export interface ProgrammeYear {
  order: number;
  titleUr: string;
  stageUr?: string; // Family D stages only
  focusUr: string;
  subjectSlugs: string[];
}

export interface Programme {
  slug: string;
  family: ProgrammeFamilyId;
  nameUr: string;
  nameEn: string;
  durationYears: number;
  classification: CurriculumClassification;
  classificationLabelUr: string;
  descriptionUr: string;
  targetLearnerUr: string;
  years: ProgrammeYear[];
  /** M1 draft flag — final verified mappings arrive in the curriculum phase. */
  structureStatusUr: string;
}

export type SubjectGroupId =
  | "quran"
  | "arabic"
  | "aqeedah"
  | "fiqh"
  | "hadith"
  | "logic"
  | "history"
  | "ethics"
  | "primary";

export interface Subject {
  slug: string;
  nameUr: string;
  nameEn: string;
  group: SubjectGroupId;
  descriptionUr: string;
}

export type BookVerification = "verified" | "researching";

export interface Book {
  slug: string;
  titleAr: string;
  titleUr: string;
  authorUr: string;
  subjectSlug: string;
  languageUr: string;
  eraUr: string;
  levelUr: string;
  descriptionUr: string;
  verification: BookVerification;
  verificationNoteUr?: string;
}

export interface Chapter {
  order: number;
  titleUr: string;
  /** Proposed chapter division for the demo book — final TOC in curriculum phase. */
  proposed: boolean;
  plannedLessons: number;
  implementedLessonSlugs: string[];
}

export type LessonBlock =
  | { kind: "objectives"; items: string[] }
  | { kind: "arabic"; text: string; source?: string }
  | { kind: "translation"; text: string }
  | { kind: "explanation"; title?: string; text: string }
  | { kind: "note"; text: string }
  | { kind: "examples"; items: { ar: string; ur: string }[] }
  | { kind: "table"; caption?: string; headers: string[]; rows: string[][]; arabicColumn?: number }
  | { kind: "vocabulary"; items: { ar: string; root?: string; ur: string; note?: string }[] }
  | {
      kind: "exercise";
      question: string;
      answer: string;
      /** Prompt 12 Part 4 — exercise category (production engine). */
      exerciseType?:
        | "BASIC_UNDERSTANDING"
        | "SHORT_ANSWER"
        | "DETAILED_QUESTION"
        | "ARABIC_TRANSLATION"
        | "TERMINOLOGY"
        | "APPLICATION"
        | "MULTIPLE_CHOICE"
        | "ANSWER_KEY";
      options?: string[];
      answerIndex?: number;
      explanationUr?: string;
    }
  | { kind: "callout"; variant: "definition" | "important" | "revision"; title?: string; text: string }
  | { kind: "summary"; points: string[] }
  | { kind: "references"; items: string[] }
  // Prompt 7 additions — images/diagrams, downloadable attachments, math
  // notation, Hadith narrator chains and single scholarly references.
  | { kind: "image"; url: string; altUr: string; captionUr?: string; licenseUr?: string }
  | { kind: "attachment"; url: string; labelUr: string; licenseStatus: string }
  | { kind: "math"; notation: string; noteUr?: string }
  | { kind: "narrators"; items: { nameAr: string; nameUr: string; roleUr?: string }[]; conclusionUr?: string }
  | { kind: "reference"; citationUr: string; sourceUrl?: string }
  | { kind: "footnote"; text: string };

export type LessonStatus = "demo" | "draft" | "in-review" | "published";

export interface Lesson {
  slug: string;
  titleUr: string;
  bookSlug: string;
  chapterOrder: number;
  orderInBook: number;
  readMinutes: number;
  status: LessonStatus;
  statusLabelUr: string;
  blocks: LessonBlock[];
}

export type QuestionType = "mcq" | "truefalse" | "fill" | "translate";

export interface ExamQuestion {
  id: string;
  type: QuestionType;
  promptUr: string;
  arabic?: string;
  options?: string[];
  /** MCQ: index of the correct option; others: the expected answer text. */
  answerIndex?: number;
  answerUr: string;
  explanationUr: string;
}

export interface Exam {
  slug: string;
  titleUr: string;
  lessonSlug: string;
  subjectSlug: string;
  durationMinutes: number;
  questions: ExamQuestion[];
}

export interface SearchDoc {
  type: "programme" | "subject" | "book" | "lesson";
  titleUr: string;
  titleAlt?: string; // Arabic title or secondary text
  href: string;
  excerptUr: string;
}
