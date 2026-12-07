/**
 * Prompt 9 — REAL examination seed: the Mizan al-Sarf chapter-1 question bank
 * + chapter examination configuration.
 *
 * CONTENT RULE (project rules #10-11): every question below is derived
 * STRICTLY from the PUBLISHED lesson "SARF-MZ-CH01-L01" (تعریفِ علمِ صرف اور
 * تصریف کا تعارف). The seed loads the lesson + its content blocks from the
 * database and HARD-FAILS if the lesson material it tests (verb forms
 * ضَرَبَ/يَضْرِبُ/اُضْرِبْ/ضَرْباً, فَتَحَ/يَفْتَحُ/فَتْحاً, نَصَرَ/يَنْصُرُ/نَصْراً,
 * the Arabic definition passage and its Urdu translation) is not present.
 * Nothing is invented: no fabricated quotations, no Quranic references, no
 * authors/editions/page numbers.
 *
 * QURANIC_VOCABULARY is intentionally SKIPPED: the lesson glossary contains
 * general grammar vocabulary (کلمہ، فعل، ماضی…) and no Quranic-vocabulary
 * material — a Quran-referencing question would be fabricated content.
 * The type is substituted with a third FILL_BLANK from the lesson glossary.
 *
 * Idempotent: every question is tagged learningObjectiveUr = "ch1-sarf-exam-v1"
 * and the whole set is delete+recreated on rerun; the earlier "p9-smoke" rows
 * and "پرومٹ ۹ اسموک" exams are cleaned up too.
 *
 * Run: env DATABASE_URL=postgresql://z@127.0.0.1:5433/darsacademy npx tsx prisma/seed-exams.ts
 */
import "dotenv/config";
import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const prisma = new PrismaClient({
  adapter: new PrismaPg({
    connectionString:
      process.env.DATABASE_URL ?? "postgresql://z@127.0.0.1:5433/darsacademy",
  }),
});

const MARKER = "ch1-sarf-exam-v1";
const LESSON_CODE = "SARF-MZ-CH01-L01";
const EXAM_ID = "prompt8-chapter-exam";
const EXAM_SLUG = "mizan-as-sarf-01";
const REVIEWER_EMAIL = "dev-admin@dars-e-nizami.local";

// ---------------------------------------------------------------------------
// Lesson material (must all be verifiable in the PUBLISHED lesson blocks)
// ---------------------------------------------------------------------------
const LESSON_MATERIAL = {
  definitionAr:
    "عِلْمُ الصَّرْفِ عِلْمٌ يُتَعَرَّفُ بِهِ عَلَى أَحْوَالِ الكَلِمَةِ العَرَبِيَّةِ، مِنْ حَيْثُ تَغَيُّرِ بِنَائِهَا لِمَعَانٍ مُخْتَلِفَةٍ.",
  definitionUr:
    "علمِ صرف وہ علم ہے جس کے ذریعے عربی کلمے کی ان حالتوں کی پہچان ہوتی ہے جن میں اس کا بناؤ مختلف معانی کے لیے تبدیل ہوتا ہے۔",
  daraba: "ضَرَبَ", yadribu: "يَضْرِبُ", udrib: "اُضْرِبْ", darban: "ضَرْباً",
  fataha: "فَتَحَ", yaftahu: "يَفْتَحُ", fathan: "فَتْحاً",
  nasara: "نَصَرَ", yansuru: "يَنْصُرُ", nasran: "نَصْراً",
  fatahaUr: "اُس نے کھولا", yaftahuUr: "وہ کھولتا ہے", fathanUr: "کھولنا",
  darabaUr: "اُس نے مارا", yadribuUr: "وہ مارتا ہے", udribUr: "مارو", darbanUr: "مارنا",
  nasaraUr: "اُس نے مدد کی", yansuruUr: "وہ مدد کرتا ہے", nasranUr: "مدد کرنا",
};

/** Every Arabic/Urdu token a question depends on must exist in the lesson. */
const REQUIRED_TOKENS = [
  LESSON_MATERIAL.definitionAr, LESSON_MATERIAL.definitionUr,
  LESSON_MATERIAL.daraba, LESSON_MATERIAL.yadribu, LESSON_MATERIAL.udrib, LESSON_MATERIAL.darban,
  LESSON_MATERIAL.fataha, LESSON_MATERIAL.yaftahu, LESSON_MATERIAL.fathan,
  LESSON_MATERIAL.nasara, LESSON_MATERIAL.yansuru, LESSON_MATERIAL.nasran,
  LESSON_MATERIAL.darabaUr, LESSON_MATERIAL.yadribuUr, LESSON_MATERIAL.udribUr, LESSON_MATERIAL.darbanUr,
  LESSON_MATERIAL.fatahaUr, LESSON_MATERIAL.yaftahuUr, LESSON_MATERIAL.fathanUr,
  LESSON_MATERIAL.nasaraUr, LESSON_MATERIAL.yansuruUr, LESSON_MATERIAL.nasranUr,
  "اسمِ کام", // glossary: المَصْدَر — مصدر — اسمِ کام
  "الحَرْف", "الفِعْل", // glossary entries analysed in the grammatical-analysis question
];

// The lesson's own learning objectives (learningObjectivesUr) — the real
// objective text is appended to every question body as context.
const OBJECTIVES = {
  defineSarf: "علمِ صرف کی تعریف بتا سکیں",
  understandTasreef: "تصریف سے مراد سمجھیں اور اس کی مثال دیں",
  identifyForms: "ماضی، مضارع، امر اور مصدر کی امتیازی پہچان حاصل کریں",
  conjugate: "تین حروفی فعل کی بنیادی تصریف پر عمل کریں",
} as const;

type Objective = (typeof OBJECTIVES)[keyof typeof OBJECTIVES];

type OptionSpec = {
  optionTextUr: string;
  optionTextAr?: string;
  isCorrect?: boolean;
  matchingKey?: "L" | "R";
};

type QuestionSpec = {
  no: number;
  type: string;
  bodyUr: string;
  bodyAr?: string;
  difficultyLevel: number;
  gradingMode: "AUTO" | "RUBRIC";
  objective: Objective;
  marks: number;
  options?: OptionSpec[];
  correctAnswer?: unknown;
  /** MATCHING only: left option text → right option text (ids resolved after create). */
  matchingPairs?: [string, string][];
  rubricUr?: string;
  explanationUr: string;
};

const QUESTIONS: QuestionSpec[] = [
  // ── MCQ ×3 ──────────────────────────────────────────────────────────────
  {
    no: 1,
    type: "MCQ",
    bodyUr: "«ضَرَبَ» کس قسم کا فعل ہے؟",
    bodyAr: "ضَرَبَ — أَيُّ نَوْعٍ مِنَ الْأَفْعَالِ هُوَ؟",
    difficultyLevel: 1,
    gradingMode: "AUTO",
    objective: OBJECTIVES.identifyForms,
    marks: 1,
    options: [
      { optionTextUr: "فعل ماضی", optionTextAr: "فِعْلٌ مَاضٍ", isCorrect: true },
      { optionTextUr: "فعل مضارع", optionTextAr: "فِعْلٌ مُضَارِعٌ" },
      { optionTextUr: "فعل امر", optionTextAr: "فِعْلُ أَمْرٍ" },
      { optionTextUr: "مصدر", optionTextAr: "مَصْدَرٌ" },
    ],
    correctAnswer: { index: 0 },
    explanationUr:
      "«ضَرَبَ» گزرا ہوا کام ظاہر کرتا ہے، اسی لیے یہ فعل ماضی ہے — سبق کے جدولِ تصریف میں ماضی کے خانے میں «ضَرَبَ» (اُس نے مارا) درج ہے۔",
  },
  {
    no: 2,
    type: "MCQ",
    bodyUr: "مادہ ف-ت-ح سے بننے والا فعل مضارع کون سا ہے؟",
    bodyAr: "مِنْ مَادَّةِ ف-ت-ح — أَيُّ صِيغَةٍ هِيَ الْمُضَارِعُ؟",
    difficultyLevel: 2,
    gradingMode: "AUTO",
    objective: OBJECTIVES.conjugate,
    marks: 1,
    options: [
      { optionTextUr: "فَتَحَ" },
      { optionTextUr: "فَتْحاً" },
      { optionTextUr: "يَفْتَحُ", isCorrect: true },
      { optionTextUr: "يَنْصُرُ" },
    ],
    correctAnswer: { index: 2 },
    explanationUr:
      "سبق کی مثالوں میں مادہ ف-ت-ح کی تصریف «فَتَحَ — يَفْتَحُ — فَتْحاً» دی گئی ہے؛ اس میں فعل مضارع «يَفْتَحُ» (وہ کھولتا ہے) ہے۔",
  },
  {
    no: 3,
    type: "MCQ",
    bodyUr: "مادہ ض-ر-ب کے مصدر «ضَرْباً» کا اردو مفہوم کیا ہے؟",
    bodyAr: "مَا مَعْنَى «ضَرْباً» فِي الْأُرْدُو؟",
    difficultyLevel: 2,
    gradingMode: "AUTO",
    objective: OBJECTIVES.identifyForms,
    marks: 1,
    options: [
      { optionTextUr: "اُس نے مارا" },
      { optionTextUr: "مارنا", isCorrect: true },
      { optionTextUr: "وہ مارتا ہے" },
      { optionTextUr: "مارو" },
    ],
    correctAnswer: { index: 1 },
    explanationUr:
      "سبق کے جدولِ تصریف کے مطابق مادہ ض-ر-ب کا مصدر «ضَرْباً» ہے اور اس کا اردو مفہوم «مارنا» ہے — سبق کی لغت میں مصدر کو «اسمِ کام» کہا گیا ہے۔",
  },

  // ── TRUE_FALSE ×2 ────────────────────────────────────────────────────────
  {
    no: 4,
    type: "TRUE_FALSE",
    bodyUr:
      "درست یا غلط: «علمُ الصرف» صرف کلمے کے آخری حروف کے تغیرات بتاتا ہے۔",
    difficultyLevel: 1,
    gradingMode: "AUTO",
    objective: OBJECTIVES.defineSarf,
    marks: 1,
    options: [
      { optionTextUr: "درست", isCorrect: false },
      { optionTextUr: "غلط", isCorrect: true },
    ],
    correctAnswer: { index: 1 },
    explanationUr:
      "غلط — سبق کی تشریح کے مطابق کلمے کے آخری حروف کے تغیرات علمِ نحو کا موضوع ہیں؛ علمُ الصرف کلمے کے اندرونی بناؤ (اوزان) کے تغیرات کا علم ہے۔",
  },
  {
    no: 5,
    type: "TRUE_FALSE",
    bodyUr:
      "درست یا غلط: کسی فعل کے مادے سے ماضی، مضارع، امر اور مصدر وغیرہ کے صیغے بنانے کا عمل «تصریف» کہلاتا ہے۔",
    difficultyLevel: 1,
    gradingMode: "AUTO",
    objective: OBJECTIVES.understandTasreef,
    marks: 1,
    options: [
      { optionTextUr: "درست", isCorrect: true },
      { optionTextUr: "غلط", isCorrect: false },
    ],
    correctAnswer: { index: 0 },
    explanationUr:
      "درست — سبق کی تعریف کے مطابق تصریف کسی فعل کے مادے سے ماضی، مضارع، امر اور مصدر وغیرہ کے صیغے بنانے کا عمل ہے، جیسے مادہ ض-ر-ب سے ضَرَبَ، يَضْرِبُ، اُضْرِبْ، ضَرْباً۔",
  },

  // ── MULTI_SELECT ×1 ──────────────────────────────────────────────────────
  {
    no: 6,
    type: "MULTI_SELECT",
    bodyUr: "سبق کے مواد کے مطابق مندرجہ ذیل میں سے افعالِ ماضی کون سے ہیں؟",
    bodyAr: "أَيٌّ مِنْ هَذِهِ فِعْلٌ مَاضٍ؟",
    difficultyLevel: 2,
    gradingMode: "AUTO",
    objective: OBJECTIVES.identifyForms,
    marks: 2,
    options: [
      { optionTextUr: "ضَرَبَ", isCorrect: true },
      { optionTextUr: "يَضْرِبُ", isCorrect: false },
      { optionTextUr: "نَصَرَ", isCorrect: true },
      { optionTextUr: "فَتَحَ", isCorrect: true },
    ],
    correctAnswer: { indexes: [0, 2, 3] },
    explanationUr:
      "«ضَرَبَ» (اُس نے مارا)، «نَصَرَ» (اُس نے مدد کی) اور «فَتَحَ» (اُس نے کھولا) گزرے ہوئے کام پر دلالت کرتے ہیں — یہی افعالِ ماضی ہیں؛ جبکہ «يَضْرِبُ» فعل مضارع ہے (وہ مارتا ہے)۔",
  },

  // ── FILL_BLANK ×3 (×2 + QURANIC_VOCABULARY substitute — see header) ──────
  {
    no: 7,
    type: "FILL_BLANK",
    bodyUr:
      "مادہ ض-ر-ب کی تصریف مکمل کیجیے — خالی خانے میں مصدر لکھیے: ضَرَبَ ← يَضْرِبُ ← اُضْرِبْ ← ______",
    bodyAr: "أَتْمِمِ التَّصْرِيفَ: ضَرَبَ ← يَضْرِبُ ← اُضْرِبْ ← ______",
    difficultyLevel: 1,
    gradingMode: "AUTO",
    objective: OBJECTIVES.conjugate,
    marks: 1,
    correctAnswer: { text: LESSON_MATERIAL.darban },
    explanationUr:
      "سبق کے جدولِ تصریف کے مطابق مادہ ض-ر-ب کا مصدر «ضَرْباً» (مارنا) ہے۔",
  },
  {
    no: 8,
    type: "FILL_BLANK",
    bodyUr:
      "مادہ ن-ص-ر کا فعل مضارع لکھ کر تصریف مکمل کیجیے: نَصَرَ ← ______ ← نَصْراً",
    bodyAr: "نَصَرَ ← ______ ← نَصْراً",
    difficultyLevel: 2,
    gradingMode: "AUTO",
    objective: OBJECTIVES.conjugate,
    marks: 1,
    correctAnswer: { text: LESSON_MATERIAL.yansuru },
    explanationUr:
      "سبق کی مثالوں میں مادہ ن-ص-ر کی تصریف «نَصَرَ — يَنْصُرُ — نَصْراً» درج ہے؛ فعل مضارع «يَنْصُرُ» (وہ مدد کرتا ہے) ہے۔",
  },
  {
    no: 9,
    type: "FILL_BLANK",
    bodyUr:
      "سبق کی لغت کے مطابق مصدر کو ______ بھی کہا جاتا ہے۔",
    difficultyLevel: 2,
    gradingMode: "AUTO",
    objective: OBJECTIVES.identifyForms,
    marks: 1,
    correctAnswer: { text: "اسمِ کام" },
    explanationUr:
      "سبق کی لغت میں «المَصْدَر» کا مطلب «مصدر — اسمِ کام» درج ہے، یعنی مصدر کام کا نام ہے۔",
  },

  // ── MATCHING ×1 (verb ↔ مصدر; ids resolved from created options) ─────────
  {
    no: 10,
    type: "MATCHING",
    bodyUr: "ہر فعل کو اُس کی مادہ سے بنا ہوا درست مصدر سے جوڑیے:",
    bodyAr: "صِلْ كُلَّ فِعْلٍ بِمَصْدَرِهِ.",
    difficultyLevel: 3,
    gradingMode: "AUTO",
    objective: OBJECTIVES.conjugate,
    marks: 2,
    options: [
      { optionTextUr: "ضَرَبَ", matchingKey: "L" },
      { optionTextUr: "فَتَحَ", matchingKey: "L" },
      { optionTextUr: "نَصَرَ", matchingKey: "L" },
      { optionTextUr: "ضَرْباً", matchingKey: "R" },
      { optionTextUr: "فَتْحاً", matchingKey: "R" },
      { optionTextUr: "نَصْراً", matchingKey: "R" },
    ],
    matchingPairs: [
      [LESSON_MATERIAL.daraba, LESSON_MATERIAL.darban],
      [LESSON_MATERIAL.fataha, LESSON_MATERIAL.fathan],
      [LESSON_MATERIAL.nasara, LESSON_MATERIAL.nasran],
    ],
    explanationUr:
      "مادہ ض-ر-ب کا مصدر «ضَرْباً» (مارنا)، مادہ ف-ت-ح کا مصدر «فَتْحاً» (کھولنا) اور مادہ ن-ص-ر کا مصدر «نَصْراً» (مدد کرنا) ہے — یہی جوڑے سبق کے جدول اور مثالوں میں مذکور ہیں۔",
  },

  // ── TRANSLATION_AR_UR ×2 (short AUTO phrase + passage RUBRIC) ─────────────
  {
    no: 11,
    type: "TRANSLATION_AR_UR",
    bodyUr: "درجِ ذیل فعل کا اردو ترجمہ لکھیے: «يَضْرِبُ»",
    bodyAr: "تَرْجِمْ: «يَضْرِبُ»",
    difficultyLevel: 2,
    gradingMode: "AUTO",
    objective: OBJECTIVES.identifyForms,
    marks: 2,
    correctAnswer: { text: LESSON_MATERIAL.yadribuUr },
    explanationUr:
      "سبق کے جدولِ تصریف میں فعل مضارع «يَضْرِبُ» کا مفہوم «وہ مارتا ہے» دیا گیا ہے۔",
  },
  {
    no: 12,
    type: "TRANSLATION_AR_UR",
    bodyUr: `درجِ ذیل عربی عبارت کا اردو ترجمہ کیجیے:\n«${LESSON_MATERIAL.definitionAr}»`,
    bodyAr: LESSON_MATERIAL.definitionAr,
    difficultyLevel: 4,
    gradingMode: "RUBRIC",
    objective: OBJECTIVES.defineSarf,
    marks: 4,
    rubricUr:
      "کل ۴ نمبر: عبارت کا مرکزی مفہوم (علمِ صرف کی تعریف — عربی کلمے کی حالتوں کی پہچان) درست ہونے پر ۲ نمبر؛ «تَغَيُّرِ بِنَائِهَا» یعنی کلمے کے بناؤ کی تبدیلی کی صحیح ادائیگی پر ۱ نمبر؛ ترجمے کی روانی اور جملے کی سلامت پر ۱ نمبر۔ لفظ بہ لفظ نقل ضروری نہیں، مفہومی درستگی معیار ہے۔",
    explanationUr:
      `نموذج جواب (سبق میں دیا گیا ترجمہ): «${LESSON_MATERIAL.definitionUr}»`,
  },

  // ── TRANSLATION_UR_AR ×1 (RUBRIC — lesson Urdu rendered back to Arabic) ──
  {
    no: 13,
    type: "TRANSLATION_UR_AR",
    bodyUr:
      "سبق کی مثالوں میں مادہ ف-ت-ح کی تصریف کا اردو مفہوم «اُس نے کھولا — وہ کھولتا ہے — کھولنا» دیا گیا ہے۔ اس تصریف کو دوبارہ عربی میں لکھیے۔",
    difficultyLevel: 4,
    gradingMode: "RUBRIC",
    objective: OBJECTIVES.conjugate,
    marks: 4,
    rubricUr:
      "کل ۴ نمبر: ہر صیغہ (ماضی، مضارع، مصدر) مکمل اور درست ہونے پر ۱ نمبر (مجموعی ۳)؛ صیغوں کی ترتیب اور اعراب کی درستگی پر ۱ نمبر۔ ناقص اعراب پر ہر صیغے کا نمبر ادھا کیا جا سکتا ہے۔",
    explanationUr:
      "نموذج جواب (سبق کی مثال): «فَتَحَ — يَفْتَحُ — فَتْحاً» یعنی ماضی فَتَحَ، مضارع يَفْتَحُ اور مصدر فَتْحاً۔",
  },

  // ── SARF_CONJUGATION ×1 (RUBRIC — تصریف table of a lesson verb) ──────────
  {
    no: 14,
    type: "SARF_CONJUGATION",
    bodyUr:
      "مادہ ض-ر-ب کی تصریف مکمل کیجیے — جدول کے خالی خانوں میں درست صیغے لکھیے:\nماضی: ضَرَبَ | مضارع: ؟ | امر: ؟ | مصدر: ضَرْباً",
    bodyAr: "أَتْمِمْ تَصْرِيفَ مَادَّةِ ض-ر-ب: الْمَاضِي ضَرَبَ | الْمُضَارِعُ؟ | الْأَمْرُ؟ | الْمَصْدَرُ ضَرْباً",
    difficultyLevel: 3,
    gradingMode: "RUBRIC",
    objective: OBJECTIVES.conjugate,
    marks: 4,
    rubricUr:
      "کل ۴ نمبر: فعل مضارع «يَضْرِبُ» درست ہونے پر ۲ نمبر اور فعل امر «اُضْرِبْ» درست ہونے پر ۲ نمبر؛ اعراب کی نمایاں کمی پر ہر صیغے میں سے ۱ نمبر کم کیا جا سکتا ہے۔",
    explanationUr:
      "نموذج جواب: مضارع «يَضْرِبُ» (وہ مارتا ہے) اور امر «اُضْرِبْ» (مارو) — سبق کے جدولِ تصریف میں مادہ ض-ر-ب کی چار صورتیں ضَرَبَ، يَضْرِبُ، اُضْرِبْ، ضَرْباً درج ہیں۔",
  },

  // ── ARABIC_GRAMMATICAL_ANALYSIS ×1 (RUBRIC — analyse lesson words) ───────
  {
    no: 15,
    type: "ARABIC_GRAMMATICAL_ANALYSIS",
    bodyUr:
      "سبق کی لغت کے درجِ ذیل الفاظ — «الفِعْل»، «المَصْدَر»، «الحَرْف» — کا تجزیہ کیجیے: ہر لفظ کی قسم (فعل / اسم / حرف) اور اس کا اردو مفہوم لکھیے۔",
    bodyAr: "حَلِّلِ الْكَلِمَاتِ: «الْفِعْلُ»، «الْمَصْدَرُ»، «الْحَرْفُ».",
    difficultyLevel: 3,
    gradingMode: "RUBRIC",
    objective: OBJECTIVES.identifyForms,
    marks: 4,
    rubricUr:
      "کل ۴ نمبر: ہر لفظ کے لیے درست قسم اور درست اردو مفہوم ملنے پر ۱ نمبر (مجموعی ۳)؛ چوتھا نمبر بیان کی روانی اور تینوں الفاظ کی مکمل پھرپر پر۔ صرف قسم درست ہو مگر مفہوم غلط ہو تو ادھا نمبر دیا جائے۔",
    explanationUr:
      "نموذج جواب: «الفِعْل» کی قسم فعل ہے — کام کرنے کا نام؛ «المَصْدَر» کی قسم اسم ہے — سبق کے مطابق مصدر «اسمِ کام» ہے؛ «الحَرْف» کی قسم حرف ہے — ربط کا معنی رکھتا ہے۔ (یہ تینوں الفاظ سبق کی لغت میں انہی مفاہیم کے ساتھ درج ہیں۔)",
  },

  // ── SHORT_ANSWER ×1 (RUBRIC — مصدر کی تعریف) ─────────────────────────────
  {
    no: 16,
    type: "SHORT_ANSWER",
    bodyUr: "مصدر کی تعریف اپنے الفاظ میں لکھیے اور مادہ ض-ر-ب سے ایک مثال دیجیے۔",
    bodyAr: "عَرِّفِ الْمَصْدَرَ مَعَ مِثَالٍ مِنْ مَادَّةِ ض-ر-ب.",
    difficultyLevel: 3,
    gradingMode: "RUBRIC",
    objective: OBJECTIVES.identifyForms,
    marks: 3,
    rubricUr:
      "کل ۳ نمبر: تعریف کا مرکزی عنصر (مصدر اسم ہے / کام کا نام) ۱ نمبر؛ فعل سے اس کے تعلق کا بیان ۱ نمبر؛ درست مثال (ضَرْباً — مارنا) ۱ نمبر۔ محض مثال لکھنے سے تعریف کے نمبر نہیں ملتے۔",
    explanationUr:
      "نموذج جواب: مصدر کسی کام کا اسم ہے — سبق کی لغت میں اسے «اسمِ کام» کہا گیا ہے؛ جیسے مادہ ض-ر-ب کا مصدر «ضَرْباً» یعنی «مارنا»۔",
  },
];

// ---------------------------------------------------------------------------
async function main() {
  console.log("=== Prompt 9 examination seed — میزان الصرف باب اول ===\n");

  // 1. Load the PUBLISHED lesson and verify its material (content rules #10-11)
  const lesson = await prisma.lesson.findUnique({
    where: { uniqueLessonCode: LESSON_CODE },
    include: { chapter: { select: { id: true, orderIndex: true, titleUr: true } }, subject: { select: { id: true, nameUr: true } } },
  });
  if (!lesson) throw new Error(`Lesson ${LESSON_CODE} not found — run the curriculum seed first`);
  if (lesson.publicationStatus !== "PUBLISHED") {
    throw new Error(`Lesson ${LESSON_CODE} is ${lesson.publicationStatus}, not PUBLISHED`);
  }
  if (!lesson.chapter) throw new Error(`Lesson ${LESSON_CODE} has no chapter`);
  const chapter = lesson.chapter;
  console.log(`Lesson: ${lesson.titleUr} (${lesson.uniqueLessonCode})`);
  console.log(`Chapter: ${chapter.titleUr} (order ${chapter.orderIndex}) | Subject: ${lesson.subject?.nameUr}\n`);

  const blocks = await prisma.lessonBlock.findMany({
    where: { lessonId: lesson.id },
    orderBy: { orderIndex: "asc" },
  });
  const blockJson = JSON.stringify(blocks);
  const missing = REQUIRED_TOKENS.filter((t) => !blockJson.includes(t));
  if (missing.length > 0) {
    throw new Error(`Lesson material missing from ${LESSON_CODE} — refusing to seed: ${missing.join(" | ")}`);
  }
  console.log(`Verified ${REQUIRED_TOKENS.length} lesson tokens present in ${blocks.length} published blocks.\n`);

  // 2. Reviewer = the dev super-admin
  const reviewer = await prisma.user.findUnique({ where: { email: REVIEWER_EMAIL } });
  if (!reviewer) throw new Error(`Reviewer ${REVIEWER_EMAIL} not found — seed the dev super admin first`);

  // 3. The programme/year that verifiably maps this book (5-year programme, year 1)
  const mappings = await prisma.$queryRaw<
    { programId: string; academicYearId: string; yearNumber: number; familyKey: string; variantKey: string; programTitleUr: string }[]
  >`
    SELECT p."id" AS "programId", y."id" AS "academicYearId", y."yearNumber",
           p."familyKey", p."variantKey", p."titleUr" AS "programTitleUr"
    FROM "ProgramBookMapping" pbm
    JOIN "ProgramSubjectMapping" psm ON psm."id" = pbm."subjectMappingId"
    JOIN "AcademicYear" y ON y."id" = psm."academicYearId"
    JOIN "CurriculumProgram" p ON p."id" = y."programId"
    WHERE pbm."bookId" = ${lesson.bookId} AND p."deletedAt" IS NULL
    ORDER BY p."familyKey", y."yearNumber"
  `;
  const mapping =
    mappings.find((m) => m.familyKey === "B" && m.yearNumber === 1) ?? // B = the 5-year programme
    mappings.find((m) => m.yearNumber === 1) ??
    null;
  if (mapping) {
    console.log(`Programme/year mapping: ${mapping.programTitleUr} (family ${mapping.familyKey}/${mapping.variantKey}) — year ${mapping.yearNumber}`);
  } else {
    console.log("Programme/year mapping: NOT FOUND for this book — leaving curriculumProgramId/academicYearId null.");
  }
  console.log("");

  // 4. Idempotent cleanup — this seed's marker rows + earlier smoke-test leftovers
  await prisma.studentAnswer.deleteMany({
    where: { question: { learningObjectiveUr: { in: [MARKER, "p9-smoke"] } } },
  });
  const smokeExams = await prisma.examination.findMany({
    where: { titleUr: { startsWith: "پرومٹ ۹ اسموک" } },
    select: { id: true },
  });
  if (smokeExams.length > 0) {
    await prisma.certificate.deleteMany({ where: { examinationId: { in: smokeExams.map((e) => e.id) } } });
    await prisma.examination.deleteMany({ where: { id: { in: smokeExams.map((e) => e.id) } } });
  }
  const removedQuestions = await prisma.question.deleteMany({
    where: { learningObjectiveUr: { in: [MARKER, "p9-smoke"] } },
  });
  await prisma.user.deleteMany({ where: { email: { startsWith: "p9smoke." } } });
  if (removedQuestions.count > 0 || smokeExams.length > 0) {
    console.log(`Cleanup: removed ${removedQuestions.count} old marker question(s), ${smokeExams.length} smoke exam(s).\n`);
  }

  // 5. Create the question bank
  const createdIds: string[] = [];
  const marksById: Record<string, number> = {};
  for (const spec of QUESTIONS) {
    const q = await prisma.question.create({
      data: {
        type: spec.type,
        bodyUr: `${spec.bodyUr}\n\n(تعلیمی ہدف: ${spec.objective})`,
        bodyAr: spec.bodyAr ?? null,
        subjectId: lesson.subjectId,
        bookId: lesson.bookId,
        chapterId: lesson.chapterId,
        lessonId: lesson.id,
        curriculumProgramId: mapping?.programId ?? null,
        academicYearId: mapping?.academicYearId ?? null,
        learningObjectiveUr: MARKER,
        difficultyLevel: spec.difficultyLevel,
        gradingMode: spec.gradingMode,
        reviewerId: reviewer.id,
        reviewStatus: "APPROVED",
        options: {
          create: (spec.options ?? []).map((o, i) => ({
            orderIndex: i + 1,
            optionTextUr: o.optionTextUr,
            optionTextAr: o.optionTextAr ?? null,
            isCorrect: o.isCorrect ?? false,
            matchingKey: o.matchingKey ?? null,
          })),
        },
      },
      include: { options: { orderBy: { orderIndex: "asc" } } },
    });

    // MATCHING: resolve the pairing to the REAL option ids just created
    let correctAnswer = spec.correctAnswer ?? null;
    if (spec.type === "MATCHING" && spec.matchingPairs) {
      const pairs: Record<string, string> = {};
      for (const [leftText, rightText] of spec.matchingPairs) {
        const l = q.options.find((o) => o.optionTextUr === leftText && o.matchingKey === "L");
        const r = q.options.find((o) => o.optionTextUr === rightText && o.matchingKey === "R");
        if (!l || !r) throw new Error(`MATCHING option not found for pair ${leftText} → ${rightText}`);
        pairs[l.id] = r.id;
      }
      correctAnswer = { pairs };
    }

    await prisma.answerKey.create({
      data: {
        questionId: q.id,
        correctAnswer: correctAnswer as never,
        rubricUr: spec.rubricUr ?? null,
        explanationUr: spec.explanationUr,
      },
    });

    createdIds.push(q.id);
    marksById[q.id] = spec.marks;
  }
  console.log(`Seeded ${createdIds.length} APPROVED questions (marker: ${MARKER}).\n`);

  // 6. Configure the chapter examination
  const totalMarks = QUESTIONS.reduce((t, s) => t + s.marks, 0);
  const passingScore = Math.round(totalMarks * 0.55); // ≈ 55 % within the 50-60 % band
  const exam = await prisma.examination.update({
    where: { id: EXAM_ID },
    data: {
      scope: "CHAPTER",
      slug: EXAM_SLUG,
      titleUr: "باب اول کا امتحان — میزان الصرف",
      chapterId: lesson.chapterId,
      bookId: lesson.bookId,
      subjectId: lesson.subjectId,
      lessonId: null, // chapter-scope exam: it covers the chapter, not one lesson
      curriculumProgramId: mapping?.programId ?? null,
      academicYearId: mapping?.academicYearId ?? null,
      timeLimitMinutes: 20,
      totalMarks,
      passingScore,
      maxAttempts: 3,
      shuffleQuestions: true,
      shuffleOptions: true,
      retakePolicyUr: "ہر طالبِ علم تین کوششیں کر سکتا ہے۔",
      questionSelection: { questionIds: createdIds, marks: marksById } as never,
      status: "ACTIVE",
    },
  });
  if (totalMarks !== Object.values(marksById).reduce((a, b) => a + b, 0)) {
    throw new Error("marks breakdown does not sum to totalMarks");
  }

  // 7. Summary
  console.log("=== SUMMARY ===");
  const byType = new Map<string, { n: number; marks: number; auto: number; rubric: number }>();
  const byDifficulty = new Map<number, number>();
  for (const s of QUESTIONS) {
    const t = byType.get(s.type) ?? { n: 0, marks: 0, auto: 0, rubric: 0 };
    t.n += 1; t.marks += s.marks;
    if (s.gradingMode === "AUTO") t.auto += 1; else t.rubric += 1;
    byType.set(s.type, t);
    byDifficulty.set(s.difficultyLevel, (byDifficulty.get(s.difficultyLevel) ?? 0) + 1);
  }
  console.log("Questions by type:");
  for (const [type, t] of byType) console.log(`  ${type.padEnd(28)} ${String(t.n).padStart(2)} q  ${String(t.marks).padStart(2)} marks  (AUTO ${t.auto} / RUBRIC ${t.rubric})`);
  console.log("Questions by difficulty:");
  for (let d = 1; d <= 5; d++) console.log(`  level ${d}: ${byDifficulty.get(d) ?? 0}`);
  console.log(`\nExamination "${exam.titleUr}" (${exam.id})`);
  console.log(`  slug=${exam.slug} scope=${exam.scope} status=${exam.status}`);
  console.log(`  chapter=${exam.chapterId} book=${exam.bookId} subject=${exam.subjectId}`);
  console.log(`  questions=${createdIds.length} totalMarks=${exam.totalMarks} passingScore=${exam.passingScore} (${Math.round((passingScore / totalMarks) * 100)}%)`);
  console.log(`  timeLimitMinutes=${exam.timeLimitMinutes} maxAttempts=${exam.maxAttempts} shuffleQ=${exam.shuffleQuestions} shuffleO=${exam.shuffleOptions}`);
  console.log(`  programme=${mapping?.programTitleUr ?? "-"} year=${mapping?.yearNumber ?? "-"} reviewer=${reviewer.email}`);
  console.log("  Marks breakdown:");
  for (let i = 0; i < QUESTIONS.length; i++) {
    const s = QUESTIONS[i];
    console.log(`    Q${String(s.no).padStart(2, "0")} ${s.type.padEnd(28)} d${s.difficultyLevel}  ${s.marks} mk  ${s.gradingMode}`);
  }
  console.log(`\nPublic URL: /exam/${exam.slug}`);
  console.log("\nSeed complete.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
