/**
 * Year 03 — detailed syllabus data for two third-year subjects:
 *  1. Mukhtasar al-Quduri (فقہِ حنفی) — selected kitab: البيوع + النكاح,
 *     grouped into 10 teaching chapters, 47 planned lessons.
 *  2. Usul al-Shashi (اصولِ فقہ) — full book grouped into 10 teaching
 *     chapters; typed lesson content exists for chapters 1–2 (10 lessons).
 *
 * Sources (nothing invented):
 *  - Chapter grouping and topic outlines: the Year-03 subject READMEs in
 *    courses/A-3-YEAR-DARS-E-NIZAMI/YEAR-03/01-HANAFI-FIQH-MUKHTASAR-AL-QUDURI/
 *    and .../02-USUL-UL-FIQH-USUL-AL-SHASHI/ (written in the Year-03 content
 *    line, commits eff0b10…849baf8), built from the verified Labbaik Library
 *    60-kitab listing and the themuhaqiq.com Usul al-Shashi abwab listing
 *    (132 titles grouped into 10 teaching chapters — never 132 new chapters).
 *  - Quduri placement: M11's CHAPTER_COVERAGE (three-year|3 = kitab 6 + 32).
 *  - Shashi placement: M11 mapping (three-year|3 usul-al-shashi, whole book).
 *  - Lesson titles/minutes/objectives: derived from the typed lesson sources
 *    (year03-*-lessons-chN.ts) so the DB rows match the produced content
 *    exactly.
 *
 * Academic integrity (permanent rules 10–13, 19):
 *  - Planned lessons are DRAFT rows only; the typed content carries its own
 *    source-attribution headers (digital pagination matched to print,
 *    commentary attributions, image-level collation pending) — that wording is
 *    preserved, never replaced by completeness claims.
 *  - Scholarly review stays pending; nothing here claims review completion.
 *  - Existing rows preserved (rule 15): the two book rows (from Prompt 10)
 *    are never re-created; Quduri's existing 60 kitab chapter rows are
 *    preserved untouched — the Year-03 teaching chapters live in their own
 *    TEACHING order space on the same book.
 */

export interface ChapterSpec {
  /** 1-based teaching-chapter position within this subject's course. */
  order: number;
  titleUr: string;
  titleAr: null;
  requiredTopicsUr: string[];
}

export interface PlannedLessonSpec {
  code: string;
  chapter: number;
  orderIndex: number;
  titleUr: string;
  minutes: number;
  objectivesUr: string[];
  prerequisitesUr: string[];
}

export interface ModuleSpec {
  order: number;
  titleUr: string;
  descriptionUr: string;
  chapters: number[];
}

// ---------------------------------------------------------------------------
// Mukhtasar al-Quduri — 10 teaching chapters (بیوع ۱–۵، نکاح ۶–۱۰)
// ---------------------------------------------------------------------------

export const QUDURI_CHAPTERS: ChapterSpec[] = [
  {
    order: 1,
    titleUr: "باب ۰۱: بیع کا تعارف، عقد اور ایجاب و قبول",
    titleAr: null,
    requiredTopicsUr: [
      "بیع کا تعلیمی مفہوم اور کتاب البیوع کا آغاز",
      "ایجاب و قبول: صیغے اور باہمی تعلق",
      "ایجاب کا باقی رہنا اور مجلسِ عقد",
      "بیع کا لزوم اور عیب و عدمِ رؤیت کا ذکر",
    ],
  },
  {
    order: 2,
    titleUr: "باب ۰۲: مبیع، ثمن اور معلومیت کی شرائط",
    titleAr: null,
    requiredTopicsUr: [
      "مبیع اور ثمن کی معلومیت",
      "نقد و مؤجل ثمن اور مدت کی تعیین",
      "کیل، وزن اور اندازہ کی مثالیں",
      "فی قفیز، فی بکری اور فی ذراع فروخت",
      "مقدار سے کم یا زیادہ نکلنے کے احکام",
    ],
  },
  {
    order: 3,
    titleUr: "باب ۰۳: مبیع کے توابع، پھل کی فروخت اور تسلیم",
    titleAr: null,
    requiredTopicsUr: [
      "مکان و زمین کی فروخت میں شامل اشیاء",
      "پھل دار درخت اور پھل کی ملکیت",
      "پھل کی مستقل فروخت: صلاح کا ظہور و فوری قطع",
      "معلوم مقدار کا استثناء اور محفوظ پیداوار",
      "فروخت کے اخراجات اور ادائیگی کی ترتیب",
    ],
  },
  {
    order: 4,
    titleUr: "باب ۰۴: خیار، عیب اور فسخِ بیع",
    titleAr: null,
    requiredTopicsUr: [
      "خیارِ شرط: مدت اور فریقین کے حقوق",
      "خیارِ رؤیت کے احکام",
      "خیارِ عیب: تعریف، معیار اور تاریخی مثالیں",
      "عیب ظاہر ہونے کے بعد تبدیلی اور تلافی",
      "عیب کے دعوے کی آخری صورتیں",
    ],
  },
  {
    order: 5,
    titleUr: "باب ۰۵: بیعِ فاسد، باطل اور ممنوع صورتیں",
    titleAr: null,
    requiredTopicsUr: [
      "صحیح، فاسد اور باطل بیع کا فرق",
      "غرر اور نامعلوم مبیع کی صورتیں",
      "شرطِ فاسد کی اقسام",
      "موسمی مدت کی جہالت اور قبض کے اثرات",
      "باطل و جزوی بیع اور مکروہ معاملات",
    ],
  },
  {
    order: 6,
    titleUr: "باب ۰۶: نکاح کا عقد، صیغہ اور گواہی",
    titleAr: null,
    requiredTopicsUr: [
      "نکاح کا عقد: ایجاب و قبول",
      "صیغۂ نکاح: ماضی اور ترکیبی صیغے",
      "گواہوں کی شرط: تعداد اور اہلیت",
      "ذمی گواہوں کا اختلافی مسئلہ",
    ],
  },
  {
    order: 7,
    titleUr: "باب ۰۷: محرماتِ نکاح اور جمع بین النساء",
    titleAr: null,
    requiredTopicsUr: [
      "حرمتِ نسب کی رعائیں",
      "حرمتِ مصاہرت",
      "رضاعت کی حرمت",
      "جمع بین النساء اور قرابت کا اصول",
      "زنا اور طلاقِ بائن کے بعد کی ممانعتیں",
    ],
  },
  {
    order: 8,
    titleUr: "باب ۰۸: ولایت، رضامندی اور کفائت",
    titleAr: null,
    requiredTopicsUr: [
      "بالغہ عاقلہ کی رضامندی اور ولی کی حیثیت",
      "کنواری و ثیبہ کی اجازت اور سکوت",
      "نابالغ کا نکاح اور خیارِ بلوغ",
      "ولایت کی ترتیب اور نیابت",
      "کفاءت: نسب، دین، مال اور پیشہ",
    ],
  },
  {
    order: 9,
    titleUr: "باب ۰۹: مہر، مہرِ مثل اور عقد کی مالی شرائط",
    titleAr: null,
    requiredTopicsUr: [
      "مہر کی حقیقت اور کم از کم مقدار",
      "مہرِ مسمیٰ اور دخول، موت، طلاق کے نتائج",
      "عدمِ تسمیہ اور مہرِ مثل",
      "مہر میں اضافہ، معافی اور خلوۂ صحیحہ",
      "مہر کی شرائط اور تبادلۂ نکاح",
    ],
  },
  {
    order: 10,
    titleUr: "باب ۱۰: کتاب النکاح کے متفرق مسائل اور جامع مراجعہ",
    titleAr: null,
    requiredTopicsUr: [
      "تعددِ ازواج اور حقِ قسم میں عدل",
      "زوجین کے عیوب اور حقِ فسخ",
      "عقد کی شرطیں اور نکاحِ موقوف/فاسد",
      "تاریخی فقہی سیاق کی تدریسی وضاحت",
      "کتاب النکاح کا جامع مراجعہ",
    ],
  },
];

export const QUDURI_MODULES: ModuleSpec[] = [
  {
    order: 1,
    titleUr: "ماڈیول ۱: بیع کی بنیادیں — عقد و معلومیت (ابواب ۱–۲)",
    descriptionUr:
      "بیع کا تصور، ایجاب و قبول، مبیع و ثمن کی معلومیت اور کیل و وزن کے احکام (ابواب ۱–۲)۔",
    chapters: [1, 2],
  },
  {
    order: 2,
    titleUr: "ماڈیول ۲: بیع کی تکمیل — توابع، خیارات اور فساد (ابواب ۳–۵)",
    descriptionUr:
      "مبیع کے توابع، خیاراتِ شرط/رؤیت/عیب اور بیعِ فاسد و باطل کی صورتیں (ابواب ۳–۵)۔",
    chapters: [3, 4, 5],
  },
  {
    order: 3,
    titleUr: "ماڈیول ۳: نکاح — عقد، محرمات اور ولایت (ابواب ۶–۸)",
    descriptionUr:
      "نکاح کا صیغہ و گواہی، محرماتِ نکاح، جمع بین النساء، رضامندی اور کفاءت (ابواب ۶–۸)۔",
    chapters: [6, 7, 8],
  },
  {
    order: 4,
    titleUr: "ماڈیول ۴: نکاح کی مالیات و جامع مراجعہ (ابواب ۹–۱۰)",
    descriptionUr:
      "مہر کے احکام، عقد کی شرطیں، متفرق مسائل اور کتاب النکاح کا جامع مراجعہ (ابواب ۹–۱۰)۔",
    chapters: [9, 10],
  },
];

// ---------------------------------------------------------------------------
// Usul al-Shashi — 10 teaching chapters over the full book; typed lesson
// content exists for chapters 1–2 (the remaining chapters stay planned
// DRAFT rows exactly like the Kafiya batch structure was before production).
// ---------------------------------------------------------------------------

export const SHASHI_CHAPTERS: ChapterSpec[] = [
  {
    order: 1,
    titleUr: "باب ۰۱: اصولِ فقہ کا تعارف اور مصادرِ اربعہ",
    titleAr: null,
    requiredTopicsUr: [
      "الأصل والأصول: لغوی و اصطلاحی مفہوم",
      "اصولِ فقہ کی تعلیمی تعریف اور فقہ سے تعلق",
      "اصولِ فقہ، فقہ اور قواعدِ فقہیہ میں امتیاز",
      "مصادرِ اربعہ: کتاب، سنت، اجماع، قیاس",
    ],
  },
  {
    order: 2,
    titleUr: "باب ۰۲: کتاب اللہ — عام، خاص، مطلق اور مقید",
    titleAr: null,
    requiredTopicsUr: [
      "عام و خاص: تعریف، حد اور مثالیں",
      "عام کی اقسام اور تخصیص",
      "لفظِ ما کا عموم",
      "عام مخصوص منہ البعض",
      "مطلق و مقید اور زیادت کی ممانعت",
    ],
  },
  {
    order: 3,
    titleUr: "باب ۰۳: مشترک، مؤول، حقیقت اور مجاز",
    titleAr: null,
    requiredTopicsUr: [
      "مشترک لفظ اور مؤول",
      "حقیقت اور مجاز کا تعلق",
      "منتقل و غیر منتقل مجاز",
    ],
  },
  {
    order: 4,
    titleUr: "باب ۰۴: مراتبِ الفاظ — ظاہر، نص، مفسر اور محکم",
    titleAr: null,
    requiredTopicsUr: [
      "ظاہر، نص، مفسر، محکم",
      "خفی، مجمل، متشابہ، مفسر مراتب",
    ],
  },
  {
    order: 5,
    titleUr: "باب ۰۵: دلالاتِ نصوص، اقتضاء اور امر و نہی",
    titleAr: null,
    requiredTopicsUr: [
      "دلالتِ نصوص کی اقسام",
      "اقتضاء، اشتراط و تقریر",
      "امر و نہی کے دلالی احکام",
    ],
  },
  {
    order: 6,
    titleUr: "باب ۰۶: واجب، اداء، قضاء اور بیانِ حکم",
    titleAr: null,
    requiredTopicsUr: [
      "واجب کی اقسام اور اداء و قضاء",
      "بیانِ حکم: امر، تعدی اور وقف",
    ],
  },
  {
    order: 7,
    titleUr: "باب ۰۷: سنت، خبر اور روایت کی حجیت",
    titleAr: null,
    requiredTopicsUr: [
      "سنت بطورِ مصدر",
      "خبرِ متواتر و آحاد",
      "روایت کی حجیت اور شرائط",
    ],
  },
  {
    order: 8,
    titleUr: "باب ۰۸: اجماع اور مجتہد کا عمل",
    titleAr: null,
    requiredTopicsUr: [
      "اجماع کی حجیت اور شرائط",
      "مجتہد کا عمل اور رجوع",
    ],
  },
  {
    order: 9,
    titleUr: "باب ۰۹: قیاس، علت اور اعتراضات",
    titleAr: null,
    requiredTopicsUr: [
      "قیاس کے ارکان",
      "علت کی تحقیق و تنقیح",
      "قیاس پر وارد اعتراضات",
    ],
  },
  {
    order: 10,
    titleUr: "باب ۱۰: حکمِ شرعی، سبب، مانع، عزیمت و رخصت — جامع مراجعہ",
    titleAr: null,
    requiredTopicsUr: [
      "حکمِ شرعی کی تعریف اور اقسام",
      "سبب، مانع، عزیمت و رخصت",
      "کتاب کا جامع مراجعہ",
    ],
  },
];

export const SHASHI_MODULES: ModuleSpec[] = [
  {
    order: 1,
    titleUr: "ماڈیول ۱: مقدمات و مصادر (ابواب ۱–۲)",
    descriptionUr:
      "اصولِ فقہ کا تعارف، مصادرِ اربعہ اور کتاب اللہ کے عموم و خصوص و مطلق و مقید (ابواب ۱–۲)۔",
    chapters: [1, 2],
  },
  {
    order: 2,
    titleUr: "ماڈیول ۲: دلالاتِ الفاظ (ابواب ۳–۵)",
    descriptionUr:
      "مشترک، مؤول، حقیقت، مجاز اور مراتبِ الفاظ اور دلالاتِ نصوص (ابواب ۳–۵)۔",
    chapters: [3, 4, 5],
  },
  {
    order: 3,
    titleUr: "ماڈیول ۳: احکام و ادلہ (ابواب ۶–۸)",
    descriptionUr:
      "واجب و اداء و قضاء، سنت و خبر کی حجیت اور اجماع و مجتہد کا عمل (ابواب ۶–۸)۔",
    chapters: [6, 7, 8],
  },
  {
    order: 4,
    titleUr: "ماڈیول ۴: قیاس و حکمِ شرعی — جامع مراجعہ (ابواب ۹–۱۰)",
    descriptionUr:
      "قیاس، علت اور اعتراضات، حکمِ شرعی کے مباحث اور کتاب کا جامع مراجعہ (ابواب ۹–۱۰)۔",
    chapters: [9, 10],
  },
];

// ---------------------------------------------------------------------------
// Assessment + verification notes (honest, source-labelled)
// ---------------------------------------------------------------------------

export const QUDURI_ASSESSMENT_PLAN_UR =
  "سالِ ۳ (فقہِ حنفی — مختصر القدوری منتخب ابواب): ہر باب کے اختتام پر باب وار داخلی جانچ (فہمِ عبارت + اصطلاحات + اطلاقی مشقیں)، ہر ماڈیول کے بعد جامع مراجعہ، اور سال کے آخر میں دو داخلی امتحان + سالانہ کاغذِ فقہ (۲۳۰ کل نمبروں کی تقسیم: فہم ۶۰، اصطلاحات ۴۰، تطبیق ۶۰، تحریری تحلیل ۷۰ — اکیڈمی کا تجزیاتی انداز)۔";

export const QUDURI_VERIFICATION_NOTE_UR =
  "مختصر القدوری — ابوالحسین القدوری (متوفی ۴۲۸ھ)۔ سالِ سوم کا منتخب نصاب (کتاب البیوع و کتاب النکاح کے ۱۰ تدریسی ابواب، ۴۷ اسباق) مآخذ: لائبریری لبیک کی مکمل ۶۰ کتابی فہرست (تحقیق شدہ) + مطبوعہ صفحات کے ڈیجیٹل markers (مکتبۃ الریان تلاش‌توانا ایڈیشن) + شرحی حوالے (فتح القدیر، بدائع الصنائع — شرحی سطر سے منسوب، تصدیق کے ساتھ)۔ مطبوعہ صفحات کا بالمشافہ/امَیج لیول مقابلہ اور اہلِ تخصص حنفی عالم کی نظرِ ثانی ابھی باقی ہے — اسی لیے یہ نسخہ DRAFT ہے اور کسی حصے کو مکمل نہیں سمجھا جائے گا جب تک جائزہ مکمل نہ ہو۔";

export const SHASHI_ASSESSMENT_PLAN_UR =
  "سالِ ۳ (اصولِ فقہ — اصول الشاشی): ہر باب کے بعد باب وار داخلی جانچ (اصطلاحات + تعریف کا اطلاق)، ہر ماڈیول کے بعد جامع مراجعہ، اور سالانہ کاغذِ اصول (تعریفات، مصادر و دلالات پر تحلیلی سوالات)۔";

export const SHASHI_VERIFICATION_NOTE_UR =
  "اصول الشاشی — ابو علی الشاشی (متوفی ۳۶۵ھ تقریباً)۔ باب بندی themuhaqiq.com کی دستیاب فہرستِ ابواب (۱۳۲ عنوانات کو ۱۰ تدریسی ابواب میں گروہ بند — اصل متن کے اندرونی عنوانات اور تدریسی ابواب الگ) کی بنیاد پر۔ مکتبۃ البشرٰی کراچی کے ۱۴۲۸ھ/۲۰۰۷ء اور ۱۴۲۹ھ/۲۰۰۸ء طبعات کے عنوانی/ابتدائی صفحات ڈیجیٹل نسخے میں موجود ہیں؛ PDF متن میں مطبوعہ ص ۹–۱۰ کے markers موجود ہیں۔ صفحہ تصاویر کا بصری مقابلہ، بالمشافہ نسخہ اور حرف بہ حرف collation باقی ہے — نسخہ DRAFT ہے۔";
