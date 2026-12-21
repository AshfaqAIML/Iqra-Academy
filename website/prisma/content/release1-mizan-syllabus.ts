/**
 * Release 1 — Mizan al-Sarf detailed syllabus data (course B).
 *
 * Structure verified from OPENED sources (nothing invented):
 *  1. Mufti Imranul Haque — "MIZANUS-SARF" 18-lesson page-anchored series of
 *     the printed edition (pp. 2–28: تعارف → اقسام افعال متصرفہ → مجہول →
 *     ماضی منفی → اقسامِ ماضی → مضارع → مضارع مجہول → لن → نفی تاکید → لم
 *     → لام تاکید → امر → نہی → اسم فاعل → اسم مفعول → اسم ظرف →
 *     اسم آلہ → اسم تفضیل):
 *     https://www.youtube.com/playlist?list=PLb5l0vYcMmCIh7mS_hcwOx39Kwvixypyg
 *  2. Tafheem ul Islam Foundation — "میزان الصرف و منشعب" 13-part series
 *     confirming the macro sequence (مقدمہ → بحثِ ماضی → نون تاکید →
 *     امر و نہی → اسم فاعل تا آخر کتاب → منشعب جداول):
 *     https://www.youtube.com/playlist?list=PLrr2IREedZr1g8DGQ4b5eJwaajESo1evr
 *  3. alhamdolillah.com — Mizaan o-Munshaib listing (authorship distinction:
 *     متن میزان الصرف ← علامہ سراج الدین ابن عثمان اودی، منشعب ← ملا حمزہ
 *     بدایونی؛ روایتی مدرساتی نسبت ملا نظام الدین سہالوی سے بھی چلتی ہے):
 *     https://alhamdolillah.com/book/mizaan-o-munshaib-%D9%85%DB%8C%D8%B2%D8%A7%D9%86-%D9%88-%D9%85%D9%86%D8%B4%D8%B9%D8%A8
 *
 * Existing rows preserved: chapters 1–2 keep their IDs, titles, published
 * lessons and required-topic lists; old chapter 3 keeps its ID and is
 * repositioned (3→4) with an accurate title (مشتقات) — its existing required
 * topics are all retained and only extended.
 */

export interface ChapterSpec {
  /** 1-based position in the book's verified sequence. */
  order: number;
  titleUr: string;
  /** null = the book itself carries no formal Arabic chapter titles we could
   *  verify — never invent. */
  titleAr: null;
  requiredTopicsUr: string[];
  /** Urdu note on the verified page anchor / source status. */
  anchorUr: string;
  /** true = the chapter row already exists (preserve); position may move. */
  existingRow: boolean;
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

/** key = "<programme-slug>|<yearNumber>" — mirrors the spec files' slugs. */
export interface CoverageSpec {
  chapters: number[];
  policyUr: string;
}

export const MIZAN_CHAPTERS: ChapterSpec[] = [
  {
    order: 1,
    titleUr: "باب اول: تعارفِ علمِ صرف",
    titleAr: null,
    requiredTopicsUr: [
      "علمِ صرف کی تعریف",
      "تصریف کا تصور",
      "علمِ صرف اور علمِ نحو کا فرق",
      "کلمے کی اقسام: اسم، فعل، حرف",
      "فعل کی اقسام: ماضی، مضارع، امر",
      "اقسامِ افعال: متصرف اور جامد (صفحہ ۵ کے مطابق)",
    ],
    anchorUr: "تصدیق شدہ صفحات ۲ تا ۵ — تعارفِ کتاب، تعریفِ علمِ صرف اور اقسامِ افعال متصرفہ (مصدر ۱، سبق ۱–۲)۔",
    existingRow: true,
  },
  {
    order: 2,
    titleUr: "باب دوم: تصریفِ افعال کا آغاز",
    titleAr: null,
    // unchanged from the published Prompt-12 inventory — only documented here
    requiredTopicsUr: [
      "تصریف کا عملی آغاز اور صیغے کا تصور",
      "فاعل کے لحاظ سے صیغے: غائب، مخاطب، متکلم",
      "عدد کے لحاظ سے صیغے: واحد، مثنیٰ، جمع",
      "جنس کے لحاظ سے صیغے: مذکر اور مؤنث",
      "فعل ماضی کی چودہ صورتیں — باب النصر",
      "ماضی میں مؤنث کی علامت: زائد تاء",
      "مثنیٰ کی علامت: الف یا واو کا اضافہ",
      "جمع مذکر کی علامت: واو کا اضافہ",
      "جمع مؤنث کی علامت: نون ساکن کا اضافہ",
      "فعل مضارع کی چودہ صورتیں — باب النصر",
      "حروفِ مضارعہ: ن، ی، ت، ا",
      "مضارع مؤنث کی علامت میں الفِ تانیث کا حذف",
      "فعل امر کی چھ صورتیں",
      "امر کی بنیاد: مضارع مجزوم سے",
      "چھ ابواب کا تمہیدی تعارف",
    ],
    anchorUr: "صیغوں اور بنیادی گردان کا حصہ — مطبوعہ اسباق کے ساتھ مکمل مطابقت (مصدر ۱)۔",
    existingRow: true,
  },
  {
    order: 3,
    titleUr: "باب سوم: تصریف کے قاعدے — مجہول، نفیات، تاکید اور نہی",
    titleAr: null,
    requiredTopicsUr: [
      "فعلِ ماضی کا مجہول بنانے کا قاعدہ",
      "فعلِ مضارع کا مجہول بنانے کا قاعدہ",
      "فعلِ ماضی کی نفی بنانے کا قاعدہ",
      "اقسامِ ماضی: قریب، بعید، استمراری، احتمالی اور تمنائی",
      "نفی بلا در — مستقبل کی نفی (لن)",
      "نفیِ تاکید بلن",
      "نفی جحد بلم",
      "لامِ تاکید",
      "نونِ تاکید",
      "فعلِ نہی (حرام / نہ کرو) بنانے کا قاعدہ",
    ],
    anchorUr: "تصدیق شدہ صفحات ۷ تا ۱۷ اور ۲۲ تا ۲۳ (مصدر ۱: سبق ۳–۱۱ اور ۱۳؛ مصدر ۲: بحثِ نونِ تاکید و امر و نہی)۔",
    existingRow: false,
  },
  {
    order: 4,
    titleUr: "باب رابع: مشتقات — اسمِ فاعل تا اسمِ تفضیل",
    titleAr: null,
    requiredTopicsUr: [
      "اسمِ فاعل کی صرفی ساخت",
      "اسمِ مفعول کی صرفی ساخت",
      "مصدر کا صرفی تصور",
      "مجرد اور مزید افعال کا فرق",
      "اسمِ ظرف کی صرفی ساخت",
      "اسمِ آلہ کی صرفی ساخت",
      "اسمِ تفضیل کی صرفی ساخت",
    ],
    anchorUr: "تصدیق شدہ صفحات ۲۵ تا ۲۸ (مصدر ۱: سبق ۱۴–۱۸؛ مصدر ۲: اسمِ فاعل تا آخرِ کتاب)۔",
    existingRow: true, // old chapter 3 — same row, corrected title + position
  },
  {
    order: 5,
    titleUr: "باب پنجم: تشعیب و منشعب — گردانِ افعال کے جداول",
    titleAr: null,
    requiredTopicsUr: [
      "تشعیب کا طریقہ اور جداول کا استعمال",
      "منتخب افعال کی مکمل گردان کی مشق",
      "نفی اور تاکید کی گردانوں کی مشق",
      "جداول پر جامع مراجعہ",
    ],
    anchorUr:
      "منشعب — معیاری مشترکہ اشاعت (میزان الصرف مع منشعب) کا جداولی حصہ؛ تصدیق: مصدر ۲ (منشعب ۱–۶) اور مصدر ۳۔ مخصوص جدولوں کی فہرست کی مصدقیت زیرِ کار — اسی لیے عنوانات عمومی رکھے گئے۔",
    existingRow: false,
  },
];

export const MIZAN_MODULES: ModuleSpec[] = [
  {
    order: 1,
    titleUr: "ماڈیول ۱: نظری تعارف — علمِ صرف اور کلمہ",
    descriptionUr:
      "علمِ صرف کی تعریف، اس کا نحو سے فرق، کلمے کی اقسام اور افعال کی اقسام — کتاب کا ابتدائی نظری حصہ (باب اول)۔",
    chapters: [1],
  },
  {
    order: 2,
    titleUr: "ماڈیول ۲: تصریفِ افعال — صیغے، گردان اور قاعدے",
    descriptionUr:
      "صیغوں کا تصور، باب النصر کی بنیادی گردانیں (ماضی، مضارع، امر) اور کتاب کے تمام تصریفی قاعدے: مجہول، نفیات، تاکیدات اور نہی (باب دوم و سوم)۔",
    chapters: [2, 3],
  },
  {
    order: 3,
    titleUr: "ماڈیول ۳: مشتقاتِ اسماء",
    descriptionUr:
      "اسمِ فاعل، اسمِ مفعول، مصدر، اسمِ ظرف، اسمِ آلہ اور اسمِ تفضیل کی صرفی ساخت (باب رابع)۔",
    chapters: [4],
  },
  {
    order: 4,
    titleUr: "ماڈیول ۴: تشعیب و منشعب — عملی جداول",
    descriptionUr:
      "کتاب کے جداولی حصے (منشعب) پر مکمل گردان کی مشق — نظری قاعدوں کو عملی مہارت میں بدلنے کا مرحلہ (باب پنجم)۔",
    chapters: [5],
  },
];

/** 16 planned lessons (DRAFT) — the 5 published lessons already exist. */
export const MIZAN_PLANNED_LESSONS: PlannedLessonSpec[] = [
  {
    code: "SARF-MZ-CH01-L03",
    chapter: 1,
    orderIndex: 6,
    titleUr: "اقسامِ افعال: متصرف اور جامد",
    minutes: 25,
    objectivesUr: [
      "متصرف اور جامد افعال کی تعریف اپنے الفاظ میں بتا سکیں",
      "دیے گئے فعل کی متصرف یا جامد حیثیت مثال سے پہچان سکیں",
      "متصرف فعل کی گردان کیوں ممکن ہوتی ہے یہ واضح کر سکیں",
    ],
    prerequisitesUr: ["SARF-MZ-CH01-L02 (کلمے کی اقسام)"],
  },
  {
    code: "SARF-MZ-CH03-L01",
    chapter: 3,
    orderIndex: 7,
    titleUr: "فعلِ ماضی کا مجہول بنانے کا قاعدہ",
    minutes: 35,
    objectivesUr: [
      "ماضی مجہول بنانے کا قاعدہ بیان کر سکیں",
      "باب النصر کی گردان سے منتخب افعال کے مجہول خود بنائیں",
      "معروف اور مجہول کے صیغوں کا فرق مثال سے واضح کریں",
    ],
    prerequisitesUr: ["SARF-MZ-CH02-L01 (فعل ماضی کی گردان)"],
  },
  {
    code: "SARF-MZ-CH03-L02",
    chapter: 3,
    orderIndex: 8,
    titleUr: "فعلِ مضارع کا مجہول بنانے کا قاعدہ",
    minutes: 35,
    objectivesUr: [
      "مضارع مجہول بنانے کا قاعدہ بیان کر سکیں",
      "منتخب افعال کے مضارع مجہول کی گردان لکھ سکیں",
      "ماضی مجہول اور مضارع مجہول کے قاعدوں کا فرق بتا سکیں",
    ],
    prerequisitesUr: ["SARF-MZ-CH02-L02 (فعل مضارع کی گردان)", "SARF-MZ-CH03-L01 (ماضی مجہول)"],
  },
  {
    code: "SARF-MZ-CH03-L03",
    chapter: 3,
    orderIndex: 9,
    titleUr: "ماضی کی نفی اور اقسامِ ماضی",
    minutes: 35,
    objectivesUr: [
      "ماضی منفی بنانے کا قاعدہ بتا سکیں",
      "اقسامِ ماضی (قریب، بعید، استمراری، احتمالی، تمنائی) کی مثالیں پہچان سکیں",
      "ہر قسم کی مثال اردو فہم کے ساتھ خود تشکیل کر سکیں",
    ],
    prerequisitesUr: ["SARF-MZ-CH03-L01 (مجہولِ ماضی)"],
  },
  {
    code: "SARF-MZ-CH03-L04",
    chapter: 3,
    orderIndex: 10,
    titleUr: "نفی بلا در (لن) اور نفیِ تاکید",
    minutes: 30,
    objectivesUr: [
      "لن سے مستقبل کی نفی بنانے کا قاعدہ بتا سکیں",
      "نفی تاکید کی صورت اور اس کے معنی واضح کریں",
      "سادہ نفی اور تاکیدی نفی کا فرق مثال سے بتا سکیں",
    ],
    prerequisitesUr: ["SARF-MZ-CH02-L02 (مضارع کی گردان)"],
  },
  {
    code: "SARF-MZ-CH03-L05",
    chapter: 3,
    orderIndex: 11,
    titleUr: "نفی جحد (لم)، لامِ تاکید اور نونِ تاکید",
    minutes: 35,
    objectivesUr: [
      "لم سے جحد (انکاری نفی) بنانے کا قاعدہ بیان کر سکیں",
      "لامِ تاکید کا کام اور اس کی جگہ بتا سکیں",
      "نونِ تاکید کے دو صحیح (ثقیل و خفیف) درجے پہچان سکیں",
    ],
    prerequisitesUr: ["SARF-MZ-CH03-L04 (لن اور نفیِ تاکید)"],
  },
  {
    code: "SARF-MZ-CH03-L06",
    chapter: 3,
    orderIndex: 12,
    titleUr: "فعلِ نہی بنانے کا قاعدہ",
    minutes: 30,
    objectivesUr: [
      "فعلِ نہی (حرام / نہ کرو) کی تعریف اور بنانے کا قاعدہ بتا سکیں",
      "باب النصر سے نہی کے صیغے خود بنائیں",
      "امر اور نہی کی گردان کا فرق واضح کریں",
    ],
    prerequisitesUr: ["SARF-MZ-CH02-L03 (فعل امر کی تصریف)"],
  },
  {
    code: "SARF-MZ-CH04-L01",
    chapter: 4,
    orderIndex: 13,
    titleUr: "اسمِ فاعل کی صرفی ساخت اور قاعدہ",
    minutes: 30,
    objectivesUr: [
      "اسمِ فاعل کی تعریف اور بنانے کا قاعدہ بیان کر سکیں",
      "ثلاثی مجرد کے مشہور اوزان سے اسمِ فاعل بنائیں",
      "مصدر سے اسمِ فاعل کا تعلق واضح کریں",
    ],
    prerequisitesUr: ["SARF-MZ-CH01-L01 (تعریفِ علمِ صرف)"],
  },
  {
    code: "SARF-MZ-CH04-L02",
    chapter: 4,
    orderIndex: 14,
    titleUr: "اسمِ مفعول اور مصدر — صرفی ساخت",
    minutes: 30,
    objectivesUr: [
      "اسمِ مفعول کے بنانے کا قاعدہ بتا سکیں",
      "مصدر کا صرفی تصور اور اس کی مثالیں دے سکیں",
      "اسمِ فاعل اور اسمِ مفعول کے اوزان کا فرق پہچان سکیں",
    ],
    prerequisitesUr: ["SARF-MZ-CH04-L01 (اسمِ فاعل)"],
  },
  {
    code: "SARF-MZ-CH04-L03",
    chapter: 4,
    orderIndex: 15,
    titleUr: "مجرد اور مزید افعال کا فرق — عملی اطلاق",
    minutes: 30,
    objectivesUr: [
      "ثلاثی مجرد اور ثلاثی مزید کی تعریف بتا سکیں",
      "دیے گئے فعل کی مجرد یا مزید حیثیت پہچان سکیں",
      "بنیادی مزید ابواب کی پہچان کی ابتدائی مشق کر سکیں",
    ],
    prerequisitesUr: ["SARF-MZ-CH01-L03 (اقسامِ افعال)"],
  },
  {
    code: "SARF-MZ-CH04-L04",
    chapter: 4,
    orderIndex: 16,
    titleUr: "اسمِ ظرف اور اسمِ آلہ کی ساخت",
    minutes: 30,
    objectivesUr: [
      "اسمِ ظرف اور اسمِ آلہ کی تعریف اور مشہور اوزان بتا سکیں",
      "دیے گئے مصدر سے ظرف اور آلہ کی مثالیں پہچان سکیں",
      "زمانی اور مکانی ظرف کا فرق واضح کریں",
    ],
    prerequisitesUr: ["SARF-MZ-CH04-L02 (اسمِ مفعول و مصدر)"],
  },
  {
    code: "SARF-MZ-CH04-L05",
    chapter: 4,
    orderIndex: 17,
    titleUr: "اسمِ تفضیل کی ساخت",
    minutes: 25,
    objectivesUr: [
      "اسمِ تفضیل کی تعریف اور بنانے کا قاعدہ بتا سکیں",
      "اسمِ تفضیل کے معروف اوزان کی مثالیں لکھ سکیں",
      "اسمِ تفضیل اور اسمِ فاعل (مبالغہ کے صیغے) کا فرق بیان کریں",
    ],
    prerequisitesUr: ["SARF-MZ-CH04-L01 (اسمِ فاعل)"],
  },
  {
    code: "SARF-MZ-CH05-L01",
    chapter: 5,
    orderIndex: 18,
    titleUr: "تشعیب کا تعارف اور جداول کا طریقۂ استعمال",
    minutes: 30,
    objectivesUr: [
      "تشعیب سے مراد اور اس کے فائدے بتا سکیں",
      "جدول کے خانوں (فاعل، عدد، جنس کے لحاظ سے) کو پڑھنا سیکھیں",
      "ایک مکمل جدول کی قرات اور تحریر کر سکیں",
    ],
    prerequisitesUr: ["SARF-MZ-CH02-L03 (بنیادی گردان)"],
  },
  {
    code: "SARF-MZ-CH05-L02",
    chapter: 5,
    orderIndex: 19,
    titleUr: "منتخب گردانوں کی مشق — سادہ اوزان",
    minutes: 40,
    objectivesUr: [
      "معیاری اشاعت کے منتخب جداول کی مکمل گردان لکھ سکیں",
      "گردان میں علامتوں (مثنیٰ، جمع، مؤنث) کا صحیح اطلاق کریں",
      "بغیر دیکھے دو اوزان کی گردان دہرا سکیں",
    ],
    prerequisitesUr: ["SARF-MZ-CH05-L01 (تشعیب کا طریقہ)"],
  },
  {
    code: "SARF-MZ-CH05-L03",
    chapter: 5,
    orderIndex: 20,
    titleUr: "منتخب گردانوں کی مشق — نفی اور تاکید",
    minutes: 40,
    objectivesUr: [
      "جداول کی گردانوں میں نفی کی صورتیں خود بنائیں",
      "تاکید (نونِ تاکید) کے ساتھ گردان تشکیل کر سکیں",
      "مجہول کی گردان جداول پر دہرا سکیں",
    ],
    prerequisitesUr: ["SARF-MZ-CH05-L02 (سادہ گردانوں کی مشق)", "SARF-MZ-CH03-L05 (نونِ تاکید)"],
  },
  {
    code: "SARF-MZ-CH05-L04",
    chapter: 5,
    orderIndex: 21,
    titleUr: "منشعب کے جداول پر جامع مراجعہ",
    minutes: 35,
    objectivesUr: [
      "کتاب کے اہم جداول کی مکمل گردان بغیر دیکھے لکھ سکیں",
      "کسی بھی فعل کی تشعیب خود شروع کر سکیں",
      "اپنی گردانوں میں ہونے والی عام غلطیاں پہچان کر درست کریں",
    ],
    prerequisitesUr: ["SARF-MZ-CH05-L03 (نفی و تاکید کی گردانیں)"],
  },
];

/** Per-programme chapter coverage of میزان الصرف (mapping-owned). */
export const MIZAN_COVERAGE: Record<string, CoverageSpec> = {
  "three-year|1": {
    chapters: [1, 2, 3, 4, 5],
    policyUr:
      "پہلے سال مکمل کتاب: تمام پانچ ابواب، ۲۱ نصابی اسباق (۵ مطبوعہ + ۱۶ منصوبہ)؛ ہر باب کے بعد مشق، ہر ماڈیول کے بعد مراجعہ + باب وار امتحان۔",
  },
  "three-year|2": {
    chapters: [1, 2, 3, 4, 5],
    policyUr: "دوسرے سال مراجعہ و تطبیق: جداول کی دہرائی اور صرفی تحلیل کی اضافی مشقیں۔",
  },
  "five-year|1": {
    chapters: [1, 2, 3, 4, 5],
    policyUr:
      "پہلے سال مکمل کتاب: تمام ابواب ۲۱ نصابی اسباق کے ساتھ؛ باب وار امتحان + سہ ماہی جامع جانچ۔",
  },
  "five-year|2": {
    chapters: [1, 2, 3, 4, 5],
    policyUr: "دوسرے سال مراجعہ + اضافی جداول کی مشق (بنیادی مزید اوزان کی طرف)۔",
  },
  "seven-year|1": {
    chapters: [1, 2, 3, 4, 5],
    policyUr:
      "پہلے سال مکمل کتاب + تشعیب کی نہیں تو دو گنا مشق: تمام ۲۱ اسباق، ہر گردان کی زبانی و تحریری دہرائی۔",
  },
  "seven-year|2": {
    chapters: [1, 2, 3, 4, 5],
    policyUr: "دوسرے سال مسلسل مراجعہ + صرفی تحلیل کی اضافی مشقیں۔",
  },
  "eight-year|1": {
    chapters: [1, 2],
    policyUr: "پہلے سال باب اول و دوم: تعارف، صیغے اور بنیادی گردان (پہلے ۶ نصابی اسباق)۔",
  },
  "eight-year|2": {
    chapters: [3, 4, 5],
    policyUr:
      "دوسرے سال باب سوم تا پنجم: قاعدے، مشتقات اور منشعب — کتاب کی تکمیل (سبقات ۷ تا ۲۱)۔",
  },
  "eight-year|3": {
    chapters: [1, 2, 3, 4, 5],
    policyUr: "تیسرے سال تطبیقی مراجعہ: صرفی تحلیل اور اشتقاق کی مشقیں۔",
  },
  "fifteen-year|3": {
    chapters: [1, 2],
    policyUr: "تیسرے تعلیمی سال ابتدائی ابواب: باب اول و دوم (پہلے ۶ اسباق) — بھاری کورس کا پہلا حصہ۔",
  },
  "fifteen-year|4": {
    chapters: [3, 4, 5],
    policyUr: "چہارم سال باب سوم تا پنجم — کتاب مکمل (سبقات ۷ تا ۲۱)۔",
  },
  "fifteen-year|5": {
    chapters: [1, 2, 3, 4, 5],
    policyUr: "پنجم سال مراجعہ: پورے کتاب کی دہرائی + تطبیقی مشقیں۔",
  },
};

/** Concise assessment-structure text appended to each Sarf mapping. */
export const MIZAN_ASSESSMENT_PLAN_UR =
  "ریلیز-۱ نصابی منصوبہ: ہر باب کے بعد باب وار امتحان (تعاریف + گردانِ تحریری + صرفی تحلیل + سادہ ترجمہ)، سہ ماہی جامع امتحان، سالانہ کاغذ؛ ہر امتحان کا جوابات کی کلید (Answer Key) لازمی۔";

/** Updated provenance note for the book row (contested authorship kept honest). */
export const MIZAN_VERIFICATION_NOTE_UR =
  "روایتی مدرساتی نسبت: ملا نظام الدین سہالوی۔ تحقیقی ذرائع متنِ میزان الصرف کی نسبت علامہ سراج الدین ابن عثمان اودی اور منشعب کی نسبت ملا حمزہ بدایونی کی طرف کرتے ہیں (alhamdolillah.com — Mizaan o-Munshaib)؛ حتمی نسبت کے لیے مزید تحقیق درکار۔ کتاب کی تدریسی ساخت دو آزاد درسی سلسلوں سے صفحہ وار تصدیق شدہ (متن: صفحہ ۲–۲۸؛ منشعب: جداولی حصہ)۔";
