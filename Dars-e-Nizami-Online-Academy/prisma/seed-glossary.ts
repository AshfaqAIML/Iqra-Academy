/**
 * Prompt 10 — REAL glossary seed: Sarf terminology derived STRICTLY from the
 * PUBLISHED lesson "SARF-MZ-CH01-L01" (تعریفِ علمِ صرف اور تصریف کا تعارف —
 * میزان الصرف، باب اول، سبق اول).
 *
 * CONTENT RULE (project rules #10-11): every term below comes from the
 * lesson's OWN block content — the Arabic definition passage and its Urdu
 * translation, the تشریح section, the تصریف definition, the conjugation
 * table of مادہ ض-ر-ب, the example pairs for مادہ ف-ت-ح / ن-ص-ر, and the
 * lesson's own glossary block (definitions of فعل، فعل ماضی، فعل مضارع،
 * فعل امر، مصدر، حرف، بناؤ). Nothing is invented: no fabricated
 * quotations, no Quranic references, no authors/editions/page numbers.
 *
 * The seed HARD-FAILS if the lesson (or the block material each term quotes)
 * is missing from the database — the way prisma/seed-exams.ts does.
 *
 * HONEST SCOPE: the lesson contains NO تثلیث/رباعی/خماسی or مجرد/مزید
 * material, so no entries are invented for those topics; other glossary
 * categories (NAHW, FIQH, …) populate as their lessons are published.
 *
 * Idempotent: all rows carry sourceUr = SOURCE_UR and the whole set is
 * delete+recreated on rerun (references are stripped from remaining terms'
 * relatedTermIds first, mirroring the admin API's DELETE behaviour) so
 * relatedTermIds always stay in sync.
 *
 * Run: env DATABASE_URL=postgresql://z@127.0.0.1:5433/darsacademy npx tsx prisma/seed-glossary.ts
 */
import "dotenv/config";
import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { buildSearchText } from "../src/lib/arabic";

const prisma = new PrismaClient({
  adapter: new PrismaPg({
    connectionString:
      process.env.DATABASE_URL ?? "postgresql://z@127.0.0.1:5433/darsacademy",
  }),
});

const LESSON_CODE = "SARF-MZ-CH01-L01";
const SOURCE_UR = "میزان الصرف — سبق اول (SARF-MZ-CH01-L01)";

// ---------------------------------------------------------------------------
// Lesson material (every token below must be verifiable in the PUBLISHED blocks)
// ---------------------------------------------------------------------------
const LESSON_MATERIAL = {
  definitionAr:
    "عِلْمُ الصَّرْفِ عِلْمٌ يُتَعَرَّفُ بِهِ عَلَى أَحْوَالِ الكَلِمَةِ العَرَبِيَّةِ، مِنْ حَيْثُ تَغَيُّرِ بِنَائِهَا لِمَعَانٍ مُخْتَلِفَةٍ.",
  definitionUr:
    "علمِ صرف وہ علم ہے جس کے ذریعے عربی کلمے کی ان حالتوں کی پہچان ہوتی ہے جن میں اس کا بناؤ مختلف معانی کے لیے تبدیل ہوتا ہے۔",
  tashreehSarf:
    "یہی تبدیلیِ بناؤ «صرف» کہلاتی ہے اور جو علم اس کے قواعد بتاتا ہے وہ «علمُ الصرف» ہے۔ نحو کلمے کے آخر کے تغیرات بتاتا ہے جبکہ صرف کلمے کے اندرونی بناؤ کے تغیرات",
  tashreehWazan: "عربی زبان میں کلمے کے معنی اس کے بننے کے ڈھانچے (وزن) سے بدلتے ہیں",
  tashreehMadda: "جیسے ایک ہی مادہ (حروف) سے ماضی بناتے ہیں تو ایک مفہوم، مضارع بناتے ہیں تو دوسرا مفہوم، اور مصدر بناتے ہیں تو تیسرا مفہوم سامنے آتا ہے",
  tasreefDefinition:
    "کسی فعل کے مادے سے ماضی، مضارع، امر اور مصدر وغیرہ کے صیغے بنانے کا عمل تصریف کہلاتا ہے",
  tableDaraba: "ضَرَبَ", tableYadribu: "يَضْرِبُ", tableUdrib: "اُضْرِبْ", tableDarban: "ضَرْباً",
  tableDarabaUr: "اُس نے مارا", tableYadribuUr: "وہ مارتا ہے", tableUdribUr: "مارو / تم مارو", tableDarbanUr: "مارنا",
  tableCaption: "مادہ ض-ر-ب کی بنیادی تصریف",
  fatahaChain: "فَتَحَ — يَفْتَحُ — فَتْحاً",
  fatahaChainUr: "اُس نے کھولا — وہ کھولتا ہے — کھولنا",
  nasaraChain: "نَصَرَ — يَنْصُرُ — نَصْراً",
  nasaraChainUr: "اُس نے مدد کی — وہ مدد کرتا ہے — مدد کرنا",
  // the lesson's own glossary block (term → meaning pairs)
  kalima: "کلمہ — لفظ",
  fil: "فعل — کام کرنے کا نام",
  madi: "فعل ماضی — گزرا ہوا کام",
  mudari: "فعل مضارع — حال یا مستقبل کا کام",
  amr: "فعل امر — حکم",
  masdar: "مصدر — اسمِ کام",
  harf: "حرف — ربط",
  binaa: "بناؤ — وزن و صورت",
  // the lesson's own summary points (block: خلاصۂ سبق)
  pointsDalaalat: "ماضی گزرے کام پر، مضارع حال و مستقبل پر، امر حکم پر اور مصدر اسمِ کام پر دلالت کرتا ہے",
  pointsMithalain: "ض-ر-ب، ف-ت-ح اور ن-ص-ر تین حروفی افعال کی معیاری مثالیں ہیں",
};

/** Every token a seeded term quotes must exist in the published lesson blocks. */
const REQUIRED_TOKENS = [
  LESSON_MATERIAL.definitionAr, LESSON_MATERIAL.definitionUr,
  LESSON_MATERIAL.tashreehSarf, LESSON_MATERIAL.tashreehWazan, LESSON_MATERIAL.tashreehMadda,
  LESSON_MATERIAL.tasreefDefinition,
  LESSON_MATERIAL.tableDaraba, LESSON_MATERIAL.tableYadribu, LESSON_MATERIAL.tableUdrib, LESSON_MATERIAL.tableDarban,
  LESSON_MATERIAL.tableDarabaUr, LESSON_MATERIAL.tableYadribuUr, LESSON_MATERIAL.tableUdribUr, LESSON_MATERIAL.tableDarbanUr,
  LESSON_MATERIAL.tableCaption,
  LESSON_MATERIAL.fatahaChain, LESSON_MATERIAL.fatahaChainUr,
  LESSON_MATERIAL.nasaraChain, LESSON_MATERIAL.nasaraChainUr,
  LESSON_MATERIAL.kalima, LESSON_MATERIAL.fil, LESSON_MATERIAL.madi, LESSON_MATERIAL.mudari,
  LESSON_MATERIAL.amr, LESSON_MATERIAL.masdar, LESSON_MATERIAL.harf, LESSON_MATERIAL.binaa,
  LESSON_MATERIAL.pointsDalaalat, LESSON_MATERIAL.pointsMithalain,
];

// ---------------------------------------------------------------------------
// Term specifications — termAr/meanings/definitions/examples quoted from the
// lesson; related[] cross-links are resolved to real ids after creation.
// ---------------------------------------------------------------------------
type TermSpec = {
  key: string;
  termAr: string;
  urduMeaning: string;
  urduDefinition: string;
  englishEquivalent?: string;
  rootLetters?: string;
  grammaticalCategory?: string;
  exampleAr?: string;
  exampleUr?: string;
  related?: string[];
};

const TERMS: TermSpec[] = [
  // ── علمِ صرف اور تصریف (lesson blocks 2-5) ────────────────────────────────
  {
    key: "ilmSarf",
    termAr: "عِلْمُ الصَّرْفِ",
    urduMeaning: "کلمے کے اندرونی بناؤ کے تغیرات کا علم",
    urduDefinition: `علمِ صرف وہ علم ہے جس کے ذریعے عربی کلمے کی ان حالتوں کی پہچان ہوتی ہے جن میں اس کا بناؤ مختلف معانی کے لیے تبدیل ہوتا ہے۔ ${LESSON_MATERIAL.tashreehSarf}۔`,
    englishEquivalent: "Sarf (morphology)",
    grammaticalCategory: "علم",
    exampleAr: LESSON_MATERIAL.definitionAr,
    exampleUr: LESSON_MATERIAL.definitionUr,
    related: ["tasreef", "madda", "binaa", "kalima"],
  },
  {
    key: "tasreef",
    termAr: "اَلتَّصْرِیف",
    urduMeaning: "مادے سے صیغے بنانے کا عمل",
    urduDefinition: `${LESSON_MATERIAL.tasreefDefinition} — جیسے ${LESSON_MATERIAL.tableCaption} میں: ${LESSON_MATERIAL.tableDaraba}، ${LESSON_MATERIAL.tableYadribu}، ${LESSON_MATERIAL.tableUdrib}، ${LESSON_MATERIAL.tableDarban}۔`,
    englishEquivalent: "Tasreef (conjugation)",
    grammaticalCategory: "عمل",
    exampleAr: `${LESSON_MATERIAL.tableDaraba} — ${LESSON_MATERIAL.tableYadribu} — ${LESSON_MATERIAL.tableUdrib} — ${LESSON_MATERIAL.tableDarban}`,
    exampleUr: `${LESSON_MATERIAL.tableDarabaUr} — ${LESSON_MATERIAL.tableYadribuUr} — ${LESSON_MATERIAL.tableUdribUr} — ${LESSON_MATERIAL.tableDarbanUr}`,
    related: ["ilmSarf", "madda", "fil", "madi", "mudari", "amr", "masdar"],
  },
  {
    key: "madda",
    termAr: "مادہ",
    urduMeaning: "وہ حروف جن سے فعل کے صیغے بنائے جاتے ہیں",
    urduDefinition: `${LESSON_MATERIAL.tashreehMadda}۔ ${LESSON_MATERIAL.tableCaption}: ${LESSON_MATERIAL.tableDaraba} (${LESSON_MATERIAL.tableDarabaUr})، ${LESSON_MATERIAL.tableYadribu} (${LESSON_MATERIAL.tableYadribuUr})، ${LESSON_MATERIAL.tableUdrib} (${LESSON_MATERIAL.tableUdribUr})، ${LESSON_MATERIAL.tableDarban} (${LESSON_MATERIAL.tableDarbanUr})۔`,
    englishEquivalent: "Root letters",
    grammaticalCategory: "حروف",
    exampleAr: "ض-ر-ب",
    exampleUr: LESSON_MATERIAL.tableCaption,
    related: ["tasreef", "ilmSarf", "daraba", "fataha", "nasara"],
  },
  // ── سبق کی لغت (lesson glossary block) ────────────────────────────────────
  {
    key: "kalima",
    termAr: "الكَلِمَة",
    urduMeaning: LESSON_MATERIAL.kalima,
    urduDefinition: `علمِ صرف عربی کلمے کی ان حالتوں کی پہچان کا علم ہے جن میں اس کا بناؤ مختلف معانی کے لیے تبدیل ہوتا ہے۔`,
    englishEquivalent: "Word",
    related: ["ilmSarf", "binaa", "fil", "masdar", "harf"],
  },
  {
    key: "fil",
    termAr: "الفِعْل",
    urduMeaning: LESSON_MATERIAL.fil,
    urduDefinition: `فعل کے مادے سے ماضی، مضارع، امر اور مصدر وغیرہ کے صیغے بنائے جاتے ہیں — جیسے ${LESSON_MATERIAL.tableCaption} میں: ${LESSON_MATERIAL.tableDaraba}، ${LESSON_MATERIAL.tableYadribu}، ${LESSON_MATERIAL.tableUdrib}، ${LESSON_MATERIAL.tableDarban}۔`,
    englishEquivalent: "Verb",
    grammaticalCategory: "فعل",
    exampleAr: LESSON_MATERIAL.tableDaraba,
    exampleUr: LESSON_MATERIAL.tableDarabaUr,
    related: ["madi", "mudari", "amr", "masdar", "madda"],
  },
  {
    key: "madi",
    termAr: "المَاضِي",
    urduMeaning: LESSON_MATERIAL.madi,
    urduDefinition: `فعل ماضی گزرے کام پر دلالت کرتا ہے — جیسے ${LESSON_MATERIAL.tableCaption} میں «${LESSON_MATERIAL.tableDaraba}» (${LESSON_MATERIAL.tableDarabaUr}) فعل ماضی ہے۔`,
    englishEquivalent: "Past tense",
    grammaticalCategory: "فعل",
    exampleAr: LESSON_MATERIAL.tableDaraba,
    exampleUr: LESSON_MATERIAL.tableDarabaUr,
    related: ["mudari", "amr", "masdar", "fil", "daraba", "fataha", "nasara"],
  },
  {
    key: "mudari",
    termAr: "المُضَارِع",
    urduMeaning: LESSON_MATERIAL.mudari,
    urduDefinition: `فعل مضارع حال یا مستقبل کے کام پر دلالت کرتا ہے — جیسے سبق کے جدول میں «${LESSON_MATERIAL.tableYadribu}» (${LESSON_MATERIAL.tableYadribuUr}) فعل مضارع ہے۔`,
    englishEquivalent: "Present tense",
    grammaticalCategory: "فعل",
    exampleAr: LESSON_MATERIAL.tableYadribu,
    exampleUr: LESSON_MATERIAL.tableYadribuUr,
    related: ["madi", "amr", "masdar", "fil", "yadribu", "yaftahu", "yansuru"],
  },
  {
    key: "amr",
    termAr: "الأَمْر",
    urduMeaning: LESSON_MATERIAL.amr,
    urduDefinition: `فعل امر حکم پر دلالت کرتا ہے — جیسے ${LESSON_MATERIAL.tableCaption} میں «${LESSON_MATERIAL.tableUdrib}» (${LESSON_MATERIAL.tableUdribUr}) فعل امر ہے۔`,
    englishEquivalent: "Imperative",
    grammaticalCategory: "فعل",
    exampleAr: LESSON_MATERIAL.tableUdrib,
    exampleUr: LESSON_MATERIAL.tableUdribUr,
    related: ["madi", "mudari", "masdar", "fil", "udrib"],
  },
  {
    key: "masdar",
    termAr: "المَصْدَر",
    urduMeaning: LESSON_MATERIAL.masdar,
    urduDefinition: `مصدر اسمِ کام ہے — ${LESSON_MATERIAL.pointsDalaalat}۔ مثالیں: «${LESSON_MATERIAL.tableDarban}» (${LESSON_MATERIAL.tableDarbanUr})، «فَتْحاً» (کھولنا)، «نَصْراً» (مدد کرنا)۔`,
    englishEquivalent: "Masdar (infinitive)",
    grammaticalCategory: "مصدر",
    exampleAr: `${LESSON_MATERIAL.tableDarban} — فَتْحاً — نَصْراً`,
    exampleUr: "مارنا — کھولنا — مدد کرنا",
    related: ["madi", "mudari", "amr", "fil", "darban", "fathan", "nasran"],
  },
  {
    key: "harf",
    termAr: "الحَرْف",
    urduMeaning: LESSON_MATERIAL.harf,
    urduDefinition: "سبق کی لغت کے مطابق حرف ربط کا معنی رکھتا ہے۔",
    englishEquivalent: "Particle",
    grammaticalCategory: "حرف",
    related: ["kalima", "fil", "masdar"],
  },
  {
    key: "binaa",
    termAr: "البِنَاء",
    urduMeaning: LESSON_MATERIAL.binaa,
    urduDefinition: `${LESSON_MATERIAL.tashreehWazan}۔ ${LESSON_MATERIAL.tashreehSarf}۔`,
    englishEquivalent: "Word structure",
    related: ["ilmSarf", "kalima", "madda", "tasreef"],
  },
  // ── مادہ ض-ر-ب کی بنیادی تصریف (lesson conjugation table) ─────────────────
  {
    key: "daraba",
    termAr: LESSON_MATERIAL.tableDaraba,
    urduMeaning: LESSON_MATERIAL.tableDarabaUr,
    urduDefinition: `${LESSON_MATERIAL.tableCaption} کا صیغہ — فعل ماضی (گزرا ہوا کام): «${LESSON_MATERIAL.tableDarabaUr}»۔`,
    rootLetters: "ض-ر-ب",
    grammaticalCategory: "فعل ماضی",
    exampleAr: `${LESSON_MATERIAL.tableDaraba} — ${LESSON_MATERIAL.tableYadribu} — ${LESSON_MATERIAL.tableUdrib} — ${LESSON_MATERIAL.tableDarban}`,
    exampleUr: `${LESSON_MATERIAL.tableDarabaUr} — ${LESSON_MATERIAL.tableYadribuUr} — ${LESSON_MATERIAL.tableUdribUr} — ${LESSON_MATERIAL.tableDarbanUr}`,
    related: ["madi", "yadribu", "udrib", "darban", "madda", "tasreef"],
  },
  {
    key: "yadribu",
    termAr: LESSON_MATERIAL.tableYadribu,
    urduMeaning: LESSON_MATERIAL.tableYadribuUr,
    urduDefinition: `${LESSON_MATERIAL.tableCaption} کا صیغہ — فعل مضارع (حال یا مستقبل کا کام): «${LESSON_MATERIAL.tableYadribuUr}»۔`,
    rootLetters: "ض-ر-ب",
    grammaticalCategory: "فعل مضارع",
    exampleAr: `${LESSON_MATERIAL.tableDaraba} — ${LESSON_MATERIAL.tableYadribu} — ${LESSON_MATERIAL.tableUdrib} — ${LESSON_MATERIAL.tableDarban}`,
    exampleUr: `${LESSON_MATERIAL.tableDarabaUr} — ${LESSON_MATERIAL.tableYadribuUr} — ${LESSON_MATERIAL.tableUdribUr} — ${LESSON_MATERIAL.tableDarbanUr}`,
    related: ["mudari", "daraba", "udrib", "darban", "madda"],
  },
  {
    key: "udrib",
    termAr: LESSON_MATERIAL.tableUdrib,
    urduMeaning: LESSON_MATERIAL.tableUdribUr,
    urduDefinition: `${LESSON_MATERIAL.tableCaption} کا صیغہ — فعل امر (حکم): «${LESSON_MATERIAL.tableUdribUr}»۔`,
    rootLetters: "ض-ر-ب",
    grammaticalCategory: "فعل امر",
    exampleAr: `${LESSON_MATERIAL.tableDaraba} — ${LESSON_MATERIAL.tableYadribu} — ${LESSON_MATERIAL.tableUdrib} — ${LESSON_MATERIAL.tableDarban}`,
    exampleUr: `${LESSON_MATERIAL.tableDarabaUr} — ${LESSON_MATERIAL.tableYadribuUr} — ${LESSON_MATERIAL.tableUdribUr} — ${LESSON_MATERIAL.tableDarbanUr}`,
    related: ["amr", "daraba", "yadribu", "darban", "madda"],
  },
  {
    key: "darban",
    termAr: LESSON_MATERIAL.tableDarban,
    urduMeaning: LESSON_MATERIAL.tableDarbanUr,
    urduDefinition: `مادہ ض-ر-ب کا مصدر — مصدر اسمِ کام ہے: «${LESSON_MATERIAL.tableDarbanUr}»۔`,
    rootLetters: "ض-ر-ب",
    grammaticalCategory: "مصدر",
    exampleAr: `${LESSON_MATERIAL.tableDaraba} — ${LESSON_MATERIAL.tableYadribu} — ${LESSON_MATERIAL.tableUdrib} — ${LESSON_MATERIAL.tableDarban}`,
    exampleUr: `${LESSON_MATERIAL.tableDarabaUr} — ${LESSON_MATERIAL.tableYadribuUr} — ${LESSON_MATERIAL.tableUdribUr} — ${LESSON_MATERIAL.tableDarbanUr}`,
    related: ["masdar", "daraba", "fathan", "nasran", "madda"],
  },
  // ── مثالیں: مادہ ف-ت-ح (lesson example pairs) ─────────────────────────────
  {
    key: "fataha",
    termAr: "فَتَحَ",
    urduMeaning: "اُس نے کھولا",
    urduDefinition: `سبق کی مثالوں میں مادہ ف-ت-ح کی تصریف «${LESSON_MATERIAL.fatahaChain}» دی گئی ہے؛ «فَتَحَ» فعل ماضی (گزرا ہوا کام) ہے: «اُس نے کھولا»۔`,
    rootLetters: "ف-ت-ح",
    grammaticalCategory: "فعل ماضی",
    exampleAr: LESSON_MATERIAL.fatahaChain,
    exampleUr: LESSON_MATERIAL.fatahaChainUr,
    related: ["madi", "yaftahu", "fathan", "madda", "tasreef"],
  },
  {
    key: "yaftahu",
    termAr: "يَفْتَحُ",
    urduMeaning: "وہ کھولتا ہے",
    urduDefinition: `سبق کی مثالوں میں مادہ ف-ت-ح کی تصریف «${LESSON_MATERIAL.fatahaChain}» دی گئی ہے؛ «يَفْتَحُ» فعل مضارع (حال یا مستقبل کا کام) ہے: «وہ کھولتا ہے»۔`,
    rootLetters: "ف-ت-ح",
    grammaticalCategory: "فعل مضارع",
    exampleAr: LESSON_MATERIAL.fatahaChain,
    exampleUr: LESSON_MATERIAL.fatahaChainUr,
    related: ["mudari", "fataha", "fathan", "madda"],
  },
  {
    key: "fathan",
    termAr: "فَتْحاً",
    urduMeaning: "کھولنا",
    urduDefinition: `مادہ ف-ت-ح کا مصدر — مصدر اسمِ کام ہے: «کھولنا»۔`,
    rootLetters: "ف-ت-ح",
    grammaticalCategory: "مصدر",
    exampleAr: LESSON_MATERIAL.fatahaChain,
    exampleUr: LESSON_MATERIAL.fatahaChainUr,
    related: ["masdar", "fataha", "yaftahu", "darban", "nasran"],
  },
  // ── مثالیں: مادہ ن-ص-ر (lesson example pairs) ─────────────────────────────
  {
    key: "nasara",
    termAr: "نَصَرَ",
    urduMeaning: "اُس نے مدد کی",
    urduDefinition: `سبق کی مثالوں میں مادہ ن-ص-ر کی تصریف «${LESSON_MATERIAL.nasaraChain}» دی گئی ہے؛ «نَصَرَ» فعل ماضی (گزرا ہوا کام) ہے: «اُس نے مدد کی»۔`,
    rootLetters: "ن-ص-ر",
    grammaticalCategory: "فعل ماضی",
    exampleAr: LESSON_MATERIAL.nasaraChain,
    exampleUr: LESSON_MATERIAL.nasaraChainUr,
    related: ["madi", "yansuru", "nasran", "madda", "tasreef"],
  },
  {
    key: "yansuru",
    termAr: "يَنْصُرُ",
    urduMeaning: "وہ مدد کرتا ہے",
    urduDefinition: `سبق کی مثالوں میں مادہ ن-ص-ر کی تصریف «${LESSON_MATERIAL.nasaraChain}» دی گئی ہے؛ «يَنْصُرُ» فعل مضارع (حال یا مستقبل کا کام) ہے: «وہ مدد کرتا ہے»۔`,
    rootLetters: "ن-ص-ر",
    grammaticalCategory: "فعل مضارع",
    exampleAr: LESSON_MATERIAL.nasaraChain,
    exampleUr: LESSON_MATERIAL.nasaraChainUr,
    related: ["mudari", "nasara", "nasran", "madda"],
  },
  {
    key: "nasran",
    termAr: "نَصْراً",
    urduMeaning: "مدد کرنا",
    urduDefinition: `مادہ ن-ص-ر کا مصدر — مصدر اسمِ کام ہے: «مدد کرنا»۔`,
    rootLetters: "ن-ص-ر",
    grammaticalCategory: "مصدر",
    exampleAr: LESSON_MATERIAL.nasaraChain,
    exampleUr: LESSON_MATERIAL.nasaraChainUr,
    related: ["masdar", "nasara", "yansuru", "darban", "fathan"],
  },
];

// ---------------------------------------------------------------------------
async function main() {
  console.log("=== Prompt 10 glossary seed — میزان الصرف، سبق اول ===\n");

  // 1. Load the PUBLISHED lesson and verify its material (content rules #10-11)
  const lesson = await prisma.lesson.findUnique({
    where: { uniqueLessonCode: LESSON_CODE },
    include: { subject: { select: { id: true, nameUr: true } } },
  });
  if (!lesson) throw new Error(`Lesson ${LESSON_CODE} not found — run the curriculum seed first`);
  if (lesson.publicationStatus !== "PUBLISHED") {
    throw new Error(`Lesson ${LESSON_CODE} is ${lesson.publicationStatus}, not PUBLISHED`);
  }
  if (!lesson.subjectId) throw new Error(`Lesson ${LESSON_CODE} has no subject`);
  console.log(`Lesson: ${lesson.titleUr} (${lesson.uniqueLessonCode}) — subject: ${lesson.subject?.nameUr}`);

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

  // 2. Idempotent cleanup — delete this source's rows (strip dangling
  //    relatedTermIds references first, like the admin API's DELETE does)
  const stale = await prisma.glossaryEntry.findMany({
    where: { sourceUr: SOURCE_UR },
    select: { id: true },
  });
  for (const row of stale) {
    await prisma.$executeRaw`UPDATE "GlossaryEntry" SET "relatedTermIds" = array_remove("relatedTermIds", ${row.id}) WHERE ${row.id} = ANY("relatedTermIds")`;
  }
  if (stale.length > 0) {
    await prisma.glossaryEntry.deleteMany({ where: { sourceUr: SOURCE_UR } });
    console.log(`Cleanup: removed ${stale.length} previous ${SOURCE_UR} row(s).\n`);
  }

  // 3. Create the terms (category SARF, subject = the lesson's subject)
  const idByKey = new Map<string, string>();
  for (const spec of TERMS) {
    const entry = await prisma.glossaryEntry.create({
      data: {
        termAr: spec.termAr,
        urduMeaning: spec.urduMeaning,
        urduDefinition: spec.urduDefinition,
        englishEquivalent: spec.englishEquivalent ?? null,
        rootLetters: spec.rootLetters ?? null,
        grammaticalCategory: spec.grammaticalCategory ?? null,
        exampleAr: spec.exampleAr ?? null,
        exampleUr: spec.exampleUr ?? null,
        sourceUr: SOURCE_UR,
        category: "SARF",
        subjectId: lesson.subjectId,
        relatedTermIds: [],
        searchTextNormalized: buildSearchText(
          spec.termAr, spec.urduMeaning, spec.urduDefinition, spec.englishEquivalent, spec.rootLetters,
        ),
      },
    });
    idByKey.set(spec.key, entry.id);
  }
  console.log(`Seeded ${TERMS.length} glossary terms (category SARF, subject ${lesson.subject?.nameUr}).`);

  // 4. Resolve cross-links (فعل ماضی ↔ فعل مضارع ↔ فعل امر ↔ مصدر, …)
  let linkCount = 0;
  for (const spec of TERMS) {
    const ids = (spec.related ?? [])
      .map((k) => idByKey.get(k))
      .filter((id): id is string => Boolean(id))
      .slice(0, 12); // the API caps relatedTermIds at 12
    if (ids.length === 0) continue;
    await prisma.glossaryEntry.update({
      where: { id: idByKey.get(spec.key) },
      data: { relatedTermIds: ids },
    });
    linkCount += ids.length;
  }
  console.log(`Resolved ${linkCount} cross-links between the terms.\n`);

  // 5. Summary + verification
  const byCategory = await prisma.glossaryEntry.groupBy({
    by: ["category"],
    _count: { _all: true },
  });
  console.log("=== SUMMARY ===");
  console.log("Terms by category:");
  for (const row of byCategory) console.log(`  ${row.category}: ${row._count._all}`);
  const [total, seeded, withRoots, withLinks] = await Promise.all([
    prisma.glossaryEntry.count(),
    prisma.glossaryEntry.count({ where: { sourceUr: SOURCE_UR } }),
    prisma.glossaryEntry.count({ where: { sourceUr: SOURCE_UR, rootLetters: { not: null } } }),
    prisma.glossaryEntry.count({ where: { sourceUr: SOURCE_UR, relatedTermIds: { isEmpty: false } } }),
  ]);
  console.log(`\nVerification: ${seeded}/${TERMS.length} seeded rows present (source: ${SOURCE_UR}).`);
  console.log(`  with rootLetters: ${withRoots} | with related terms: ${withLinks}`);
  console.log(`Total glossary entries in the database: ${total}`);
  if (seeded !== TERMS.length) throw new Error("Seeded count mismatch — refusing to finish");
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
