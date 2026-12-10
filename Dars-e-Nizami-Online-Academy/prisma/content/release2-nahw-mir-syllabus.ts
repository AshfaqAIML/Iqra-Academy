/**
 * Release 2 — نحوِ میر (Nahw Mir) detailed syllabus data.
 *
 * Structure verified from OPENED sources (nothing invented):
 *  1. Labbaik Library contents page — نحو میر (Maktabat al-Bushra, Karachi
 *     revised coloured edition, 75 pages): the complete 35-section list with
 *     printed page anchors (pp. 5–75), including the book's own named
 *     divisions — باب اول: حروف عاملہ (در اسم، در مضارع), باب دوم: معمولات فعل
 *     معروف, باب سوم: اقسام اسماء عاملہ — and the closing sections:
 *     https://uselabbaik.com/library/nahw-mir
 *  2. Tafheem ul Islam Foundation — "نحو میر" 52-lesson complete teaching
 *     series (all lesson titles extracted; the sequence covers the whole book
 *     from تعارف through خاتمہ حروفِ غیر عاملہ ۹ تا ۱۶):
 *     https://www.youtube.com/playlist?list=PLrr2IREedZr337dmhr-AKBvp3dJQkZukK
 *  3. FAIZAN E DARS E NIZAMI — "NAHW MEER (درجہ اولی)" 24-lesson series by
 *     Akhtar ul Qadri (confirms the first half of the same sequence, from
 *     مقدمة through حروف ندا):
 *     https://www.youtube.com/playlist?list=PLHcD0SgIXmLkNXlY0RN3zl1o7-7aGL9Uy
 *
 * Authorship verification (the DB book row already records میر سید شریف جرجانی,
 * populated and verified in Prompt 10):
 *  - maktabatulishaat.com — "نحو میر کا شمار میر سید شریف جرجانی کی زمانۂ
 *    طالب علمی کی تصنیفات میں کیا جاتا ہے" (Tabseer Urdu Sharh page)
 *  - dunya.com.pk (Mufti Munib-ur-Rehman) — "سید شریف جرجانی (متوفی ۱۴۱۳ء)
 *    کی کتاب نحو میر"
 *  - indianislamicmanuscript.com — manuscript catalogue record: نحومیر، میر سید
 *    شریف جرجانی، تاریخِ کتابت ۲ محرم ۱۱۳۱ھ
 *  - besturdubooks.net — "Nahw Meer Farsi by Syed Sharif Jurjani"
 *
 * Existing rows preserved (permanent rule 15): the book row (slug nahw-mir,
 * populated in Prompt 10) is never re-created; this file only adds chapters,
 * modules, planned DRAFT lessons and coverage rows. The 35 verified sections
 * of the printed edition are grouped into 8 teaching chapters — the grouping is
 * the Academy's; every chapter cites the exact sections and page anchors it
 * covers, and the book's own named divisions (باب اول/دوم/سوم) are kept in
 * the chapter titles where they exist.
 *
 * Planned lessons are DRAFT rows only — never marked reviewed/published
 * (rules 13, 19). Lesson content production happens through the same
 * Prompt-12 production engine in later rounds.
 */

export interface ChapterSpec {
  /** 1-based position in the Academy's teaching structure over the book. */
  order: number;
  titleUr: string;
  /** null = the book's opening sections carry no formal Arabic chapter
   *  titles we could verify — never invent. */
  titleAr: null;
  requiredTopicsUr: string[];
  /** Urdu note on the verified section / page anchor. */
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

/** The 35 verified sections of the Maktabat al-Bushra edition, in order:
 *  1 مشتملات مقدمہ (۵–۶) · 2 تقسیم لفظ (۷) · 3 تعریف جملہ (۸) ·
 *  4 تعریف جملہ انشائیہ (۹) · 5 تعریف مرکب غیر مفید (۱۰–۱۲) ·
 *  6 علامات اسم (۱۳–۱۴) · 7 بیان در معرب و مبنی (۱۵–۱۶) ·
 *  8 تعریف اسم غیر متمکن (۱۷–۲۱) · 9 تقسیم اسم بر معرفہ و نکرہ (۲۲) ·
 *  10 تقسیم اسم بر مذکر و مؤنث (۲۳) · 11 اقسام مؤنث (۲۴) ·
 *  12 تقسیم اسم بر واحد تثنیہ و جمع (۲۵) · 13 تعریف جمع تصحیح (۲۶) ·
 *  14 تقسیم اسم باعتبار اعراب (۲۷–۳۱) · 15 اعراب مضارع (۳۲–۳۴) ·
 *  16 باب اول: حروف عاملہ در اسم (۳۵–۳۹) · 17 باب اول: حروف عاملہ در
 *  مضارع (۴۰–۴۳) · 18 باب دوم: معمولات فعل معروف (۴۴) ·
 *  19 تعریف معمولات فعل معروف (۴۵–۴۷) · 20 اقسام فاعل (۴۸) ·
 *  21 تعریف فعل مجہول (۴۹) · 22 اقسام فعل متعدی (۵۰) ·
 *  23 اقسام ناقصہ (۵۱–۵۲) · 24 افعال مقاربہ (۵۳) · 25 افعال مدح و ذم (۵۴) ·
 *  26 افعال تعجب (۵۵–۵۶) · 27 باب سوم: اقسام اسماء عاملہ (۵۷–۶۲) ·
 *  28 بیان در توابع (۶۳) · 29 بیان در صفت (۶۴) · 30 بیان در تاکید (۶۵) ·
 *  31 بیان در بدل (۶۶) · 32 بیان در عطف بحرف (۶۷) · 33 بیان در عطف بیان (۶۸) ·
 *  34 بیان در منصرف و غیر منصرف (۶۹) · 35 اقسام حروف غیر عاملہ (۷۰–۷۵).
 */

export const NAHW_MIR_CHAPTERS: ChapterSpec[] = [
  {
    order: 1,
    titleUr: "باب اول: مبانیِ نحو — لفظ، کلمہ اور جملہ",
    titleAr: null,
    requiredTopicsUr: [
      "مشتملاتِ مقدمہ",
      "تقسیمِ لفظ: اسم، فعل اور حرف",
      "تعریفِ جملہ (کلامِ مفید)",
      "تعریفِ جملہ انشائیہ",
      "تعریفِ مرکبِ غیر مفید اور اس کی اقسام",
    ],
    anchorUr:
      "مکتبۃ البشرا ایڈیشن کے سیکشن ۱ تا ۵ (ص ۵–۱۲)؛ درسی سلسلہ ٹفحیم الاسلام سبق ۱ (پہلی ۴ فصلیں) اور فیضانِ درسِ نظامی اسباق ۱ تا ۴ سے تصدیق شدہ۔",
    existingRow: false,
  },
  {
    order: 2,
    titleUr: "باب دوم: علاماتِ کلمات اور معرب و مبنی",
    titleAr: null,
    requiredTopicsUr: [
      "علاماتِ اسم",
      "علاماتِ فعل اور علاماتِ حرف",
      "تعریفِ معرب و مبنی",
      "کلمات میں معرب و مبنی کا بیان",
      "مبنی علی الاصل",
    ],
    anchorUr:
      "سیکشن ۶ تا ۷ (ص ۱۳–۱۶)؛ سلسلہ ٹفحیم اسباق ۲–۶ (علامات؛ معرب و مبنی؛ معرب و مبنی و مبنی الاصل) اور فیضان اسباق ۵–۷ سے تصدیق شدہ۔",
    existingRow: false,
  },
  {
    order: 3,
    titleUr: "باب سوم: اسم کی ابتدائی تقسیمات",
    titleAr: null,
    requiredTopicsUr: [
      "تعریفِ اسمِ غیر متمکن",
      "اسمِ ضمیر اور اس کی اقسام (مضمرات)",
      "اسمائے اشارات اور اسمائے موصولہ",
      "اسمِ فعل، اسمِ صوت اور اسمِ ظرف",
      "اسمائے کنایہ اور مرکبِ بنائی",
      "تقسیمِ اسم بہ اعتبارِ معرفہ و نکرہ",
      "تقسیمِ اسم بہ اعتبارِ مذکر و مؤنث اور اقسامِ مؤنث",
      "واحد، تثنیہ اور جمع",
      "جمعِ مذکر و مؤنثِ سالم اور جمعِ مکسّر",
      "جمعِ قلت و کثرت",
    ],
    anchorUr:
      "سیکشن ۸ تا ۱۳ (ص ۱۷–۲۶)؛ ٹفحیم اسباق ۷–۱۵ (مضمرات/اشارات/موصولہ؛ اسمائے افعال و اصوات و ظروف؛ اسمائے کنایات و مرکب بنائی؛ معرفہ و نکرہ؛ مذکر و مؤنث؛ واحد مثنی و مجموع؛ جمع مکسرو سالم؛ جمع قلت و کثرت) سے تصدیق شدہ۔",
    existingRow: false,
  },
  {
    order: 4,
    titleUr: "باب چہارم: اسمِ متمکن کی سولہ اقسام اور اعرابِ مضارع",
    titleAr: null,
    requiredTopicsUr: [
      "تقسیمِ اسم بہ اعتبارِ اعراب",
      "اسمِ متمکن کی سولہ اقسام",
      "غیر منصرف کا بیان",
      "اعرابِ مضارع کی چار اقسام",
    ],
    anchorUr:
      "سیکشن ۱۴ تا ۱۵ (ص ۲۷–۳۴)؛ ٹفحیم اسباق ۱۶–۲۳ (اسم متمکن: پہلی چار اقسام، غیر منصرف، ۶ تا ۹، ۱۰ تا ۱۴، ۱۵ تا ۱۶؛ اعرابِ مضارع کی اقسام) سے تصدیق شدہ۔",
    existingRow: false,
  },
  {
    order: 5,
    titleUr: "باب پنجم: حروفِ عاملہ (کتاب کا بابِ اول)",
    titleAr: null,
    requiredTopicsUr: [
      "حروفِ عاملہ در اسم: حروفِ جر",
      "حروفِ مشبہ بفعل اور ما و لا المشابہتان بلیس",
      "لائے نفیِ جنس",
      "حروفِ ندا",
      "حروفِ عاملہ در مضارع: حروفِ نواصب",
      "حروفِ جوازم",
    ],
    anchorUr:
      "کتاب کا بابِ اول — سیکشن ۱۶ تا ۱۷ (ص ۳۵–۴۳)؛ ٹفحیم اسباق ۲۴–۲۹ (حروفِ جارہ عواملِ لفظیہ؛ حروفِ مشبہ بفعل؛ لائے نفی جنس؛ حروفِ ندا؛ حروفِ نواصب؛ حروفِ جوازم) سے تصدیق شدہ۔",
    existingRow: false,
  },
  {
    order: 6,
    titleUr: "باب ششم: فعل اور اس کے معمولات (کتاب کا بابِ دوم)",
    titleAr: null,
    requiredTopicsUr: [
      "فعلِ معروف: لازم و متعدی",
      "معمولاتِ فعلِ معروف کی تعریفات",
      "مفعول مطلق اور ظرف (معمولاتِ فعل)",
      "اقسامِ فاعل اور فاعل و اسمِ فاعل میں فرق",
      "تعریفِ فعلِ مجہول",
      "اقسامِ فعلِ متعدی",
      "اقسامِ ناقصہ (افعالِ ناقصہ)",
      "افعالِ مقاربہ",
      "افعالِ مدح و ذم",
      "افعالِ تعجب",
    ],
    anchorUr:
      "کتاب کا بابِ دوم — سیکشن ۱۸ تا ۲۶ (ص ۴۴–۵۶)؛ ٹفحیم اسباق ۳۰–۳۸ سے تصدیق شدہ (مفعولِ مطلق و ظرف کی تصدیق: درسِ نحو برائے مبتدئین — عبدالشکور ندوی، سبقِ معمولاتِ فعلِ معروف)۔",
    existingRow: false,
  },
  {
    order: 7,
    titleUr: "باب ہفتم: اسمائے عاملہ اور توابع (کتاب کا بابِ سوم)",
    titleAr: null,
    requiredTopicsUr: [
      "اقسامِ اسمائے عاملہ",
      "عملِ اسمِ فاعل",
      "اسمِ مفعول کا عمل",
      "صفتِ مشبہہ اور اسمِ تفضیل کا عمل",
      "مصدر اور اسمِ مضاف",
      "اسمِ تام اور اسمائے کنایہ",
      "عواملِ معنوی",
      "توابع کی چار اقسام",
      "صفت (تابع قسمِ اول)",
      "تاکید",
      "بدل",
      "عطف بحرف اور عطفِ بیان",
    ],
    anchorUr:
      "کتاب کا بابِ سوم — سیکشن ۲۷ تا ۳۳ (ص ۵۷–۶۸)؛ ٹفحیم اسباق ۳۹–۴۸ (اسمائے عاملہ ۱–۳؛ عملِ اسم فاعل؛ اسم مفعول؛ صفت مشبہ و اسم تفضیل؛ مصدر و اسم مضاف؛ اسم تام و اسمائے کنایہ؛ عواملِ معنوی؛ توابع: صفت، تاکید، بدل، عطف) سے تصدیق شدہ۔",
    existingRow: false,
  },
  {
    order: 8,
    titleUr: "باب ہشتم: خاتمہ — منصرف، غیر منصرف اور حروفِ غیر عاملہ",
    titleAr: null,
    requiredTopicsUr: [
      "بیان در منصرف و غیر منصرف",
      "اسبابِ منعِ صرف",
      "حروفِ غیر عاملہ کی سولہ اقسام",
    ],
    anchorUr:
      "سیکشن ۳۴ تا ۳۵ (ص ۶۹–۷۵)؛ ٹفحیم اسباق ۴۹–۵۲ (خاتمہ فصلِ دوم: غیر منصرف؛ خاتمہ فصلِ سوم ۱ تا ۳ اور ۴ تا ۸؛ خاتمہ حروفِ غیر عاملہ ۹ تا ۱۶) سے تصدیق شدہ۔",
    existingRow: false,
  },
];

export const NAHW_MIR_MODULES: ModuleSpec[] = [
  {
    order: 1,
    titleUr: "ماڈیول ۱: مبانیِ نحو — کلام، کلمہ اور علامات",
    descriptionUr:
      "نحو کا تعارف، تقسیمِ لفظ، جملہ کی اقسام، کلمات کی علامات اور معرب و مبنی (ابواب ۱–۲)۔",
    chapters: [1, 2],
  },
  {
    order: 2,
    titleUr: "ماڈیول ۲: اسم کی تقسیمات — غیر متمکن تا متمکن",
    descriptionUr:
      "اسم غیر متمکن کی اقسام، معرفہ و نکرہ، مذکر و مؤنث، عدد و جمع، اسم متمکن کی سولہ اقسام اور اعرابِ مضارع (ابواب ۳–۴)۔",
    chapters: [3, 4],
  },
  {
    order: 3,
    titleUr: "ماڈیول ۳: عواملِ لفظیہ — حروفِ عاملہ اور افعال",
    descriptionUr:
      "کتاب کے باب اول و دوم: حروفِ عاملہ (جر، نواصب، جوازم وغیرہ) اور فعل معروف کے معمولات و اقسام (ابواب ۵–۶)۔",
    chapters: [5, 6],
  },
  {
    order: 4,
    titleUr: "ماڈیول ۴: اسمائے عاملہ، توابع اور خاتمہ",
    descriptionUr:
      "کتاب کے باب سوم اور خاتمہ: اسمائے عاملہ، عواملِ معنوی، توابع اور حروفِ غیر عاملہ (ابواب ۷–۸)۔",
    chapters: [7, 8],
  },
];

/** 39 planned lessons (DRAFT) — content production happens in later rounds. */
export const NAHW_MIR_PLANNED_LESSONS: PlannedLessonSpec[] = [
  {
    code: "NAHW-NM-CH01-L01",
    chapter: 1,
    orderIndex: 1,
    titleUr: "علمِ نحو کا تعارف اور مشتملاتِ مقدمہ",
    minutes: 25,
    objectivesUr: [
      "علمِ نحو کی تعریف اپنے الفاظ میں بیان کر سکیں",
      "نحو کی ضرورت پر ایک سادہ مثال دے سکیں",
      "کتاب کے مقدمے کے موضوعات کی فہرست بتا سکیں",
    ],
    prerequisitesUr: [],
  },
  {
    code: "NAHW-NM-CH01-L02",
    chapter: 1,
    orderIndex: 2,
    titleUr: "تقسیمِ لفظ: اسم، فعل اور حرف",
    minutes: 30,
    objectivesUr: [
      "لفظ کی تین اقسام کی تعریفیں بتا سکیں",
      "دیے گئے الفاظ کو اسم، فعل اور حرف میں پہچان سکیں",
      "ہر قسم کی دو دو مثالیں خود لکھ سکیں",
    ],
    prerequisitesUr: ["NAHW-NM-CH01-L01 (تعارفِ نحو)"],
  },
  {
    code: "NAHW-NM-CH01-L03",
    chapter: 1,
    orderIndex: 3,
    titleUr: "تعریفِ جملہ اور جملہ انشائیہ",
    minutes: 30,
    objectivesUr: [
      "کلامِ مفید (جملہ) کی تعریف بیان کر سکیں",
      "جملہ انشائیہ اور خبریہ کا فرق مثال سے واضح کریں",
      "دیے گئے جملوں کی قسم بتا سکیں",
    ],
    prerequisitesUr: ["NAHW-NM-CH01-L02 (تقسیمِ لفظ)"],
  },
  {
    code: "NAHW-NM-CH01-L04",
    chapter: 1,
    orderIndex: 4,
    titleUr: "مرکبِ غیر مفید کی اقسام",
    minutes: 35,
    objectivesUr: [
      "مرکبِ غیر مفید کی تعریف بیان کر سکیں",
      "اس کی اقسام مثالوں کے ساتھ پہچان سکیں",
      "مرکبِ مفید اور غیر مفید میں فرق بتا سکیں",
    ],
    prerequisitesUr: ["NAHW-NM-CH01-L03 (تعریفِ جملہ)"],
  },
  {
    code: "NAHW-NM-CH02-L01",
    chapter: 2,
    orderIndex: 5,
    titleUr: "علاماتِ اسم",
    minutes: 30,
    objectivesUr: [
      "اسم کی علامات کی فہرست بیان کر سکیں",
      "کسی لفظ پر علامت دیکھ کر اس کا اسم ہونا بتا سکیں",
      "علاماتِ اسم کی مثالیں خود جمع کر سکیں",
    ],
    prerequisitesUr: ["NAHW-NM-CH01-L02 (تقسیمِ لفظ)"],
  },
  {
    code: "NAHW-NM-CH02-L02",
    chapter: 2,
    orderIndex: 6,
    titleUr: "علاماتِ فعل اور علاماتِ حرف",
    minutes: 30,
    objectivesUr: [
      "فعل کی علامات بیان کر سکیں",
      "حرف کی علامات بیان کر سکیں",
      "تینوں کلموں کی علامات کے فرق سے الفاظ کی پہچان کر سکیں",
    ],
    prerequisitesUr: ["NAHW-NM-CH02-L01 (علاماتِ اسم)"],
  },
  {
    code: "NAHW-NM-CH02-L03",
    chapter: 2,
    orderIndex: 7,
    titleUr: "معرب و مبنی کی تعریف اور کلمات کا بیان",
    minutes: 35,
    objectivesUr: [
      "معرب اور مبنی کی تعریفیں بتا سکیں",
      "اسم، فعل اور حرف میں سے کون سا کلمہ عموماً معرب اور کون سا مبنی ہوتا ہے بتا سکیں",
      "مبنی علی الاصل کی مثال دے سکیں",
    ],
    prerequisitesUr: ["NAHW-NM-CH02-L02 (علاماتِ فعل و حرف)"],
  },
  {
    code: "NAHW-NM-CH03-L01",
    chapter: 3,
    orderIndex: 8,
    titleUr: "اسمِ ضمیر اور مضمرات کی اقسام",
    minutes: 30,
    objectivesUr: [
      "اسمِ ضمیر کی تعریف بتا سکیں",
      "مضمرات کی اقسام (متکلم، مخاطب، غائب) پہچان سکیں",
      "دیے گئے جملوں میں ضمیر کی نشاندہی کر سکیں",
    ],
    prerequisitesUr: ["NAHW-NM-CH02-L03 (معرب و مبنی)"],
  },
  {
    code: "NAHW-NM-CH03-L02",
    chapter: 3,
    orderIndex: 9,
    titleUr: "اسمائے اشارات اور اسمائے موصولہ",
    minutes: 30,
    objectivesUr: [
      "اسمائے اشارات کی مثالیں بتا سکیں",
      "اسمائے موصولہ کی مثالیں بتا سکیں",
      "دونوں کا فرق جملوں میں دکھا سکیں",
    ],
    prerequisitesUr: ["NAHW-NM-CH03-L01 (اسمِ ضمیر)"],
  },
  {
    code: "NAHW-NM-CH03-L03",
    chapter: 3,
    orderIndex: 10,
    titleUr: "اسمِ فعل، اسمِ صوت اور اسمِ ظرف",
    minutes: 35,
    objectivesUr: [
      "اسمِ فعل، اسمِ صوت اور اسمِ ظرف کی تعریفیں بتا سکیں",
      "ہر قسم کی مثالیں کتاب سے پہچان سکیں",
      "ان اقسام کا فعل سے فرق واضح کر سکیں",
    ],
    prerequisitesUr: ["NAHW-NM-CH03-L02 (اشارات و موصولہ)"],
  },
  {
    code: "NAHW-NM-CH03-L04",
    chapter: 3,
    orderIndex: 11,
    titleUr: "اسمائے کنایہ اور مرکبِ بنائی",
    minutes: 30,
    objectivesUr: [
      "اسمائے کنایہ کی مثالیں بتا سکیں",
      "مرکبِ بنائی کی مثالیں پہچان سکیں",
      "کنایہ اور مرکب کی اپنی مثالیں لکھ سکیں",
    ],
    prerequisitesUr: ["NAHW-NM-CH03-L03 (اسم فعل، صوت، ظرف)"],
  },
  {
    code: "NAHW-NM-CH03-L05",
    chapter: 3,
    orderIndex: 12,
    titleUr: "معرفہ و نکرہ کی تقسیم",
    minutes: 30,
    objectivesUr: [
      "معرفہ اور نکرہ کی تعریفیں بتا سکیں",
      "معرفہ کی اقسام کی فہرست دے سکیں",
      "دیے گئے الفاظ کی حیثیت (معرفہ/نکرہ) بتا سکیں",
    ],
    prerequisitesUr: ["NAHW-NM-CH03-L01 (اسمِ ضمیر)"],
  },
  {
    code: "NAHW-NM-CH03-L06",
    chapter: 3,
    orderIndex: 13,
    titleUr: "مذکر و مؤنث اور اقسامِ مؤنث",
    minutes: 35,
    objectivesUr: [
      "مذکر و مؤنث کی تقسیم بیان کر سکیں",
      "اقسامِ مؤنث (حقیقی، لفظی وغیرہ) پہچان سکیں",
      "مؤنث بنانے کی علامتِ تانیق مثال سے بتا سکیں",
    ],
    prerequisitesUr: ["NAHW-NM-CH03-L05 (معرفہ و نکرہ)"],
  },
  {
    code: "NAHW-NM-CH03-L07",
    chapter: 3,
    orderIndex: 14,
    titleUr: "واحد، تثنیہ اور جمع — سالم اور مکسّر",
    minutes: 35,
    objectivesUr: [
      "واحد سے تثنیہ بنانے کا قاعدہ بتا سکیں",
      "جمعِ سالم (مذکر و مؤنث) اور جمعِ مکسّر کا فرق بتا سکیں",
      "جمعِ قلت و کثرت کی مثالیں پہچان سکیں",
    ],
    prerequisitesUr: ["NAHW-NM-CH03-L06 (مذکر و مؤنث)"],
  },
  {
    code: "NAHW-NM-CH04-L01",
    chapter: 4,
    orderIndex: 15,
    titleUr: "تقسیمِ اسم بہ اعتبارِ اعراب — اسمِ متمکن اقسام ۱ تا ۴",
    minutes: 35,
    objectivesUr: [
      "اسمِ متمکن کی تعریف بتا سکیں",
      "پہلی چار اقسام کے ساتھ ہر قسم کا اعراب بیان کر سکیں",
      "ان اقسام کی مثالیں خود لکھ سکیں",
    ],
    prerequisitesUr: ["NAHW-NM-CH03-L07 (واحد، تثنیہ اور جمع)"],
  },
  {
    code: "NAHW-NM-CH04-L02",
    chapter: 4,
    orderIndex: 16,
    titleUr: "اسمِ متمکن — غیر منصرف (قسم ۵)",
    minutes: 35,
    objectivesUr: [
      "غیر منصرف کی تعریف بتا سکیں",
      "غیر منصرف کے اعراب کا طریقہ مثال سے دکھا سکیں",
      "منصرف اور غیر منصرف کا فرق بتا سکیں",
    ],
    prerequisitesUr: ["NAHW-NM-CH04-L01 (متمکن اقسام ۱–۴)"],
  },
  {
    code: "NAHW-NM-CH04-L03",
    chapter: 4,
    orderIndex: 17,
    titleUr: "اسمِ متمکن کی اقسام ۶ تا ۹",
    minutes: 35,
    objectivesUr: [
      "اقسام ۶ تا ۹ کے نام اور اعراب بتا سکیں",
      "ہر قسم کی مثال خود لکھ سکیں",
      "پچھلی اقسام سے ان کا فرق واضح کر سکیں",
    ],
    prerequisitesUr: ["NAHW-NM-CH04-L02 (غیر منصرف)"],
  },
  {
    code: "NAHW-NM-CH04-L04",
    chapter: 4,
    orderIndex: 18,
    titleUr: "اسمِ متمکن کی اقسام ۱۰ تا ۱۴",
    minutes: 35,
    objectivesUr: [
      "اقسام ۱۰ تا ۱۴ کے نام اور اعراب بتا سکیں",
      "ہر قسم کی مثال کتاب سے پہچان سکیں",
      "اقسام کی مثالیں خود تشکیل کر سکیں",
    ],
    prerequisitesUr: ["NAHW-NM-CH04-L03 (اقسام ۶–۹)"],
  },
  {
    code: "NAHW-NM-CH04-L05",
    chapter: 4,
    orderIndex: 19,
    titleUr: "اسمِ متمکن کی اقسام ۱۵ و ۱۶ — جامع مراجعہ",
    minutes: 30,
    objectivesUr: [
      "آخری دو اقسام کے نام اور اعراب بتا سکیں",
      "سولہ اقسام کا مکمل جداولی مراجعہ کر سکیں",
      "کسی بھی متمکن اسم کی قسم مثال سے بتا سکیں",
    ],
    prerequisitesUr: ["NAHW-NM-CH04-L04 (اقسام ۱۰–۱۴)"],
  },
  {
    code: "NAHW-NM-CH04-L06",
    chapter: 4,
    orderIndex: 20,
    titleUr: "اعرابِ مضارع کی چار اقسام",
    minutes: 35,
    objectivesUr: [
      "مضارع کے اعراب کی اقسام بیان کر سکیں",
      "ہر قسم کی مثال دے سکیں",
      "کوئی مضارع لے کر اس کی تمام صورتیں بنائیں",
    ],
    prerequisitesUr: ["NAHW-NM-CH04-L05 (اقسام ۱۵–۱۶)"],
  },
  {
    code: "NAHW-NM-CH05-L01",
    chapter: 5,
    orderIndex: 21,
    titleUr: "حروفِ جر اور عواملِ لفظیہ کا آغاز",
    minutes: 35,
    objectivesUr: [
      "حروفِ جر کی فہرست بتا سکیں",
      "حرفِ جر کے بعد مجرور کی مثال دے سکیں",
      "عام حروفِ جر کے استعمال کے جملے خود لکھ سکیں",
    ],
    prerequisitesUr: ["NAHW-NM-CH04-L06 (اعرابِ مضارع)"],
  },
  {
    code: "NAHW-NM-CH05-L02",
    chapter: 5,
    orderIndex: 22,
    titleUr: "حروفِ مشبہ بفعل — ما و لا المشابہتان بلیس",
    minutes: 35,
    objectivesUr: [
      "مشبہاتِ فعل کی تعریف بتا سکیں",
      "ما و لا المشابہتان بلیس کے عمل کی مثال دے سکیں",
      "ان کے بعد اسم کے اعراب کا حال بتا سکیں",
    ],
    prerequisitesUr: ["NAHW-NM-CH05-L01 (حروفِ جر)"],
  },
  {
    code: "NAHW-NM-CH05-L03",
    chapter: 5,
    orderIndex: 23,
    titleUr: "لائے نفیِ جنس اور حروفِ ندا",
    minutes: 30,
    objectivesUr: [
      "لائے نفیِ جنس کا عمل مثال سے بیان کر سکیں",
      "حروفِ ندا کی مثالیں بتا سکیں",
      "دونوں کے استعمال کے جملے خود لکھ سکیں",
    ],
    prerequisitesUr: ["NAHW-NM-CH05-L02 (مشبہاتِ فعل)"],
  },
  {
    code: "NAHW-NM-CH05-L04",
    chapter: 5,
    orderIndex: 24,
    titleUr: "حروفِ نواصب (عاملہ در مضارع)",
    minutes: 35,
    objectivesUr: [
      "حروفِ نواصب کی فہرست بتا سکیں",
      "نواصب کے بعد مضارع کے اعراب کی مثال دے سکیں",
      "نصب والے جملے خود تشکیل کر سکیں",
    ],
    prerequisitesUr: ["NAHW-NM-CH04-L06 (اعرابِ مضارع)"],
  },
  {
    code: "NAHW-NM-CH05-L05",
    chapter: 5,
    orderIndex: 25,
    titleUr: "حروفِ جوازم",
    minutes: 35,
    objectivesUr: [
      "حروفِ جوازم کی فہرست بتا سکیں",
      "جزم کے بعد مضارع کی حالت مثال سے بتا سکیں",
      "نواصب اور جوازم کا فرق جملوں میں دکھا سکیں",
    ],
    prerequisitesUr: ["NAHW-NM-CH05-L04 (حروفِ نواصب)"],
  },
  {
    code: "NAHW-NM-CH06-L01",
    chapter: 6,
    orderIndex: 26,
    titleUr: "فعلِ معروف: لازم، متعدی اور اقسامِ فاعل",
    minutes: 35,
    objectivesUr: [
      "لازم اور متعدی فعل کی تعریفیں بتا سکیں",
      "فاعل کی تعریف اور اس کی اقسام بیان کر سکیں",
      "فاعل اور اسمِ فاعل کا فرق مثال سے واضح کریں",
    ],
    prerequisitesUr: ["NAHW-NM-CH05-L05 (حروفِ جوازم)"],
  },
  {
    code: "NAHW-NM-CH06-L02",
    chapter: 6,
    orderIndex: 27,
    titleUr: "معمولاتِ فعلِ معروف کی تعریفات — مفعول مطلق اور ظرف",
    minutes: 40,
    objectivesUr: [
      "معمول کی تعریف بتا سکیں",
      "مفعولِ مطلق اور ظرف کی تعریف و مثال دے سکیں",
      "کسی فعل کے معمول جملے میں پہچان سکیں",
    ],
    prerequisitesUr: ["NAHW-NM-CH06-L01 (فعلِ معروف و فاعل)"],
  },
  {
    code: "NAHW-NM-CH06-L03",
    chapter: 6,
    orderIndex: 28,
    titleUr: "تعریفِ فعلِ مجہول اور اقسامِ فعلِ متعدی",
    minutes: 35,
    objectivesUr: [
      "فعلِ مجہول کی تعریف بتا سکیں",
      "اقسامِ فعلِ متعدی کی فہرست دے سکیں",
      "معروف جملے سے مجہول کی مثال دکھا سکیں",
    ],
    prerequisitesUr: ["NAHW-NM-CH06-L02 (معمولاتِ فعل)"],
  },
  {
    code: "NAHW-NM-CH06-L04",
    chapter: 6,
    orderIndex: 29,
    titleUr: "افعالِ ناقصہ — کان و اخوات",
    minutes: 35,
    objectivesUr: [
      "افعالِ ناقصہ کی تعریف بتا سکیں",
      "کان کے مشہور اخوات کی مثالیں دے سکیں",
      "ناقصہ کے بعد اسم و خبر کے اعراب بتا سکیں",
    ],
    prerequisitesUr: ["NAHW-NM-CH06-L01 (فعلِ معروف)"],
  },
  {
    code: "NAHW-NM-CH06-L05",
    chapter: 6,
    orderIndex: 30,
    titleUr: "افعالِ مقاربہ، مدح و ذم",
    minutes: 35,
    objectivesUr: [
      "افعالِ مقاربہ کی مثالیں بتا سکیں",
      "افعالِ مدح و ذم کا استعمال دکھا سکیں",
      "ان افعال کے بعد اعراب کی حالت بتا سکیں",
    ],
    prerequisitesUr: ["NAHW-NM-CH06-L04 (افعالِ ناقصہ)"],
  },
  {
    code: "NAHW-NM-CH06-L06",
    chapter: 6,
    orderIndex: 31,
    titleUr: "افعالِ تعجب — باب کا مراجعہ",
    minutes: 40,
    objectivesUr: [
      "افعالِ تعجب کی صیغے بتا سکیں",
      "تعجب کے جملے خود بنائیں",
      "کتاب کے بابِ دوم کے تمام افعال کا جامع مراجعہ کر سکیں",
    ],
    prerequisitesUr: ["NAHW-NM-CH06-L05 (مقاربہ، مدح و ذم)"],
  },
  {
    code: "NAHW-NM-CH07-L01",
    chapter: 7,
    orderIndex: 32,
    titleUr: "اقسامِ اسمائے عاملہ اور عملِ اسمِ فاعل",
    minutes: 40,
    objectivesUr: [
      "اسمائے عاملہ کی اقسام کی فہرست دے سکیں",
      "اسمِ فاعل کے عمل کی مثال بتا سکیں",
      "اسمِ فاعل کو فعل کے قائم مقام پر استعمال کر سکیں",
    ],
    prerequisitesUr: ["NAHW-NM-CH06-L01 (فعلِ معروف و فاعل)"],
  },
  {
    code: "NAHW-NM-CH07-L02",
    chapter: 7,
    orderIndex: 33,
    titleUr: "عملِ اسمِ مفعول، صفتِ مشبہہ اور اسمِ تفضیل",
    minutes: 40,
    objectivesUr: [
      "اسمِ مفعول کے عمل کی مثال دے سکیں",
      "صفتِ مشبہہ اور اسمِ تفضیل کا عمل بتا سکیں",
      "تینوں کی مثالیں جملوں میں استعمال کر سکیں",
    ],
    prerequisitesUr: ["NAHW-NM-CH07-L01 (عملِ اسمِ فاعل)"],
  },
  {
    code: "NAHW-NM-CH07-L03",
    chapter: 7,
    orderIndex: 34,
    titleUr: "مصدر، اسمِ مضاف، اسمِ تام اور اسمائے کنایہ",
    minutes: 35,
    objectivesUr: [
      "مصدر اور اسمِ مضاف کے عمل کی مثال دے سکیں",
      "اسمِ تام کی تعریف بتا سکیں",
      "اسمائے کنایہ کی مثالیں پہچان سکیں",
    ],
    prerequisitesUr: ["NAHW-NM-CH07-L02 (اسم مفعول و صفت مشبہہ)"],
  },
  {
    code: "NAHW-NM-CH07-L04",
    chapter: 7,
    orderIndex: 35,
    titleUr: "عواملِ معنوی",
    minutes: 35,
    objectivesUr: [
      "عواملِ لفظیہ اور عواملِ معنوی کا فرق بتا سکیں",
      "عواملِ معنوی کی مثالیں دے سکیں",
      "عامل کے بغیر اعراب کی مثال واضح کر سکیں",
    ],
    prerequisitesUr: ["NAHW-NM-CH05-L01 (عواملِ لفظیہ)"],
  },
  {
    code: "NAHW-NM-CH07-L05",
    chapter: 7,
    orderIndex: 36,
    titleUr: "توابع — صفت اور تاکید",
    minutes: 35,
    objectivesUr: [
      "تابع کی تعریف اور اس کی اقسام بتا سکیں",
      "صفت کا اتباع مثال سے دکھا سکیں",
      "تاکید کی اقسام اور مثالیں دے سکیں",
    ],
    prerequisitesUr: ["NAHW-NM-CH07-L03 (اسمائے عاملہ)"],
  },
  {
    code: "NAHW-NM-CH07-L06",
    chapter: 7,
    orderIndex: 37,
    titleUr: "توابع — بدل اور عطف (عطف بحرف و عطف بیان)",
    minutes: 35,
    objectivesUr: [
      "بدل کی اقسام مثال سے بتا سکیں",
      "عطف بحرف کی مثال دے سکیں",
      "عطفِ بیان کو بدل حقیقی سے ممتاز کر سکیں",
    ],
    prerequisitesUr: ["NAHW-NM-CH07-L05 (صفت و تاکید)"],
  },
  {
    code: "NAHW-NM-CH08-L01",
    chapter: 8,
    orderIndex: 38,
    titleUr: "منصرف و غیر منصرف — اسبابِ منعِ صرف",
    minutes: 35,
    objectivesUr: [
      "منصرف اور غیر منصرف کی تعریفیں بتا سکیں",
      "اسبابِ منعِ صرف بیان کر سکیں",
      "کسی غیر منصرف اسم کی مثال دے کر وضاحت کر سکیں",
    ],
    prerequisitesUr: ["NAHW-NM-CH04-L02 (غیر منصرف — قسم ۵)"],
  },
  {
    code: "NAHW-NM-CH08-L02",
    chapter: 8,
    orderIndex: 39,
    titleUr: "حروفِ غیر عاملہ کی سولہ اقسام — کتاب کا جامع مراجعہ",
    minutes: 40,
    objectivesUr: [
      "حروفِ غیر عاملہ کی نمبروار اقسام کا جائزہ لے سکیں",
      "عاملہ اور غیر عاملہ حروف کا فرق بتا سکیں",
      "کتاب نحوِ میر کے تمام ابواب کا جامع مراجعہ کر سکیں",
    ],
    prerequisitesUr: ["NAHW-NM-CH08-L01 (منصرف و غیر منصرف)"],
  },
];

/** Per-programme chapter coverage of نحوِ میر (mapping-owned).
 *  Coverage keys mirror the M10 mapping: Nahw Mir is prescribed at
 *  three-year Y1 · five-year Y1–Y2 · seven-year Y1–Y2 ·
 *  eight-year Y2–Y3 · fifteen-year Y4–Y5. */
export const NAHW_MIR_COVERAGE: Record<string, CoverageSpec> = {
  "three-year|1": {
    chapters: [1, 2, 3, 4, 5, 6, 7, 8],
    policyUr:
      "پہلے سال مکمل کتاب: تمام آٹھ ابواب، ۳۹ نصابی اسباق؛ ہر باب کے بعد مشق، ہر ماڈیول کے بعد مراجعہ + باب وار امتحان۔",
  },
  "five-year|1": {
    chapters: [1, 2, 3, 4, 5, 6, 7, 8],
    policyUr:
      "پہلے سال مکمل کتاب: تمام ابواب ۳۹ نصابی اسباق کے ساتھ؛ باب وار امتحان + سہ ماہی جامع جانچ۔",
  },
  "five-year|2": {
    chapters: [1, 2, 3, 4, 5, 6, 7, 8],
    policyUr: "دوسرے سال مراجعہ و تطبیق: جملہ تجزیہ کی اضافی مشقیں۔",
  },
  "seven-year|1": {
    chapters: [1, 2, 3, 4, 5, 6, 7, 8],
    policyUr:
      "پہلے سال مکمل کتاب: تمام ۳۹ اسباق، ہر سبق کی تحریری مشق + زبانی دہرائی۔",
  },
  "seven-year|2": {
    chapters: [1, 2, 3, 4, 5, 6, 7, 8],
    policyUr: "دوسرے سال مسلسل مراجعہ + اعراب و تجزیہ کی اضافی مشقیں۔",
  },
  "eight-year|2": {
    chapters: [1, 2, 3, 4],
    policyUr:
      "دوسرے سال باب اول تا چہارم: مبانی، علامات، تقسیماتِ اسم اور اعرابِ مضارع (پہلے ۲۰ نصابی اسباق)۔",
  },
  "eight-year|3": {
    chapters: [5, 6, 7, 8],
    policyUr:
      "تیسرے سال باب پنجم تا ہشتم: حروفِ عاملہ، افعال و معمولات، اسمائے عاملہ، توابع اور خاتمہ — کتاب کی تکمیل (سبقات ۲۱ تا ۳۹)۔",
  },
  "fifteen-year|4": {
    chapters: [1, 2, 3, 4],
    policyUr:
      "چہارم تعلیمی سال باب اول تا چہارم (پہلے ۲۰ اسباق) — وسطی نصاب کا ابتدائی نحو حصہ۔",
  },
  "fifteen-year|5": {
    chapters: [5, 6, 7, 8],
    policyUr: "پنجم سال باب پنجم تا ہشتم — کتاب مکمل (سبقات ۲۱ تا ۳۹)۔",
  },
};

/** Concise assessment-structure text appended to each Nahw mapping. */
export const NAHW_MIR_ASSESSMENT_PLAN_UR =
  "ریلیز-۲ نصابی منصوبہ: ہر باب کے بعد باب وار امتحان (تعاریف + کلمہ پہچان + اعرابِ کلمات + سادہ جملہ تجزیہ + ترجمہ)، سہ ماہی جامع امتحان، سالانہ کاغذ؛ ہر امتحان کا جوابات کی کلید (Answer Key) لازمی۔";

/** Updated provenance note for the book row (honest attribution record). */
export const NAHW_MIR_VERIFICATION_NOTE_UR =
  "مصنفیت: میر سید شریف جرجانی (متوفی ۸۱۶ھ/۱۴۱۳ء) کی زمانۂ طالب علمی کی تصنیف کے طور پر شمار (مکتبۃ الاشاعت — تبصیر اردو شرحِ نحو میر؛ مفتی منیب الرحمان — دنیا؛ مخطوطاتی کیٹلاگ ریکارڈ: کتابت ۲ محرم ۱۱۳۱ھ)۔ کتاب کی تدریسی ساخت مکتبۃ البشرا کراچی ایڈیشن (۷۵ صفحات) کی ۳۵ اقسام پر مشتمل فہرست سے صفحہ وار تصدیق شدہ اور دو آزاد درسی سلسلوں (ٹفحیم الاسلام فاؤنڈیشن — ۵۲ اسباق مکمل سلسلہ؛ فیضانِ درسِ نظامی — درجہ اولیٰ سلسلہ) سے متفق۔";
