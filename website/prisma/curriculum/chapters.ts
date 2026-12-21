/**
 * Book chapter inventories, verified editions and per-mapping chapter
 * coverage (Prompt 11 — complete curriculum and book mapping).
 *
 * Chapter inventories exist ONLY for books whose printed structure was
 * verified from an opened source (see CHAPTER_SOURCES). Every other book
 * keeps its prose study scope (e.g. "مکمل کتاب") without chapter rows —
 * the curriculum verification report lists those books as pending.
 * NOTHING here is invented: titles follow the verified sources below.
 */

export interface ChapterSpec {
  titleAr?: string;
  titleUr: string;
}

export interface ChapterSource {
  sourceUrl: string;
  sourceLabelUr: string;
  /** true = structure transcribed from the opened source listing. */
  verified: boolean;
}

export interface EditionSpec {
  bookSlug: string;
  publisherUr: string;
  publisherEn?: string;
  editionLabelUr: string;
  yearPublishedGregorian?: number;
  yearPublishedHijri?: string;
  volumeCount: number;
  sourceUrl: string;
  sourceLabelUr: string;
}

export type CoverageSelection =
  | { kind: "ALL"; policyUr: string }
  | { kind: "LIST"; indices: number[]; policyUr: string }
  | { kind: "REST_AFTER"; after: number; policyUr: string };

// ---------------------------------------------------------------------------
// Sources opened for this module (cited in the source bibliography):
//  - Labbaik Library — Mukhtasar al-Quduri contents (60 kitab)
//  - Labbaik Library — Al-Hidayah contents (Maktabat al-Bushra coloured ed.)
//  - Labbaik Library — Muwatta Imam Malik contents (Maktabat al-Bushra ed.)
//  - Labbaik Library — Al-Ta'liq al-Sabih ala Mishkat al-Masabih (kitab list)
//  - Tanzeem-ul-Madaris Ahl-e-Sunnat — official syllabus documents page
// ---------------------------------------------------------------------------

export const CHAPTER_SOURCES: Record<string, ChapterSource> = {
  "mukhtasar-al-quduri": {
    sourceUrl: "https://uselabbaik.com/library/mukhtasar-al-quduri",
    sourceLabelUr: "لائبریری لبیک — مختصر القدوری کے 60 کتب کی فہرست (751 صفحات)",
    verified: true,
  },
  "al-hidayah": {
    sourceUrl: "https://uselabbaik.com/library/al-hidayah",
    sourceLabelUr: "لائبریری لبیک — الہدایہ، 8 جلدیں، 147 ابواب (مکتبۃ البشرٰی کراچی)",
    verified: true,
  },
  "muwatta-malik": {
    sourceUrl: "https://uselabbaik.com/library/muwatta-imam-malik",
    sourceLabelUr: "لائبریری لبیک — موطأ امام مالک، 3 جلدیں، 33 کتب (مکتبۃ البشرٰی)",
    verified: true,
  },
  "mishkat-al-masabih": {
    sourceUrl: "https://uselabbaik.com/library/al-taliq-al-sabih-ala-mishkat-al-masabih",
    sourceLabelUr: "لائبریری لبیک — التعلیم الصبیح علی مشکوٰۃ المصابیح کی کتابی فہرست",
    verified: true,
  },
};

export const BOOK_CHAPTERS: Record<string, ChapterSpec[]> = {
  // Mukhtasar al-Quduri — 60 kitab, transcribed from the verified listing.
  "mukhtasar-al-quduri": [
    { titleAr: "كتاب الطهارة", titleUr: "کتاب الطہارت" },
    { titleAr: "كتاب الصلاة", titleUr: "کتاب الصلاۃ" },
    { titleAr: "كتاب الزكاة", titleUr: "کتاب الزکوٰۃ" },
    { titleAr: "كتاب الصوم", titleUr: "کتاب الصوم" },
    { titleAr: "كتاب الحج", titleUr: "کتاب الحج" },
    { titleAr: "كتاب البيوع", titleUr: "کتاب البیوع" },
    { titleAr: "كتاب الرهن", titleUr: "کتاب الرہن" },
    { titleAr: "كتاب الحجر", titleUr: "کتاب الحجر" },
    { titleAr: "كتاب الإقرار", titleUr: "کتاب الاقرار" },
    { titleAr: "كتاب الإجارة", titleUr: "کتاب الاجارۃ" },
    { titleAr: "كتاب الشفعة", titleUr: "کتاب الشفعۃ" },
    { titleAr: "كتاب الشركة", titleUr: "کتاب الشرکتہ" },
    { titleAr: "كتاب المضاربة", titleUr: "کتاب المضاربت" },
    { titleAr: "كتاب الوكالة", titleUr: "کتاب الوکالت" },
    { titleAr: "كتاب الكفالة", titleUr: "کتاب الکفالت" },
    { titleAr: "كتاب الحوالة", titleUr: "کتاب الحوالت" },
    { titleAr: "كتاب الصلح", titleUr: "کتاب الصلح" },
    { titleAr: "كتاب الهبة", titleUr: "کتاب الہبت" },
    { titleAr: "كتاب الوقف", titleUr: "کتاب الوقف" },
    { titleAr: "كتاب الغصب", titleUr: "کتاب الغصب" },
    { titleAr: "كتاب الوديعة", titleUr: "کتاب الودیعت" },
    { titleAr: "كتاب العارية", titleUr: "کتاب العاریت" },
    { titleAr: "كتاب اللقيط", titleUr: "کتاب اللقیط" },
    { titleAr: "كتاب اللقطة", titleUr: "کتاب اللقطت" },
    { titleAr: "كتاب الخنثى", titleUr: "کتاب الخنثی" },
    { titleAr: "كتاب المفقود", titleUr: "کتاب المفقود" },
    { titleAr: "كتاب الإباق", titleUr: "کتاب الاباق" },
    { titleAr: "كتاب إحياء الموات", titleUr: "کتاب احیاء الموات" },
    { titleAr: "كتاب المأذون", titleUr: "کتاب المأذون" },
    { titleAr: "كتاب المزارعة", titleUr: "کتاب المزارعت" },
    { titleAr: "كتاب المساقاة", titleUr: "کتاب المساقات" },
    { titleAr: "كتاب النكاح", titleUr: "کتاب النکاح" },
    { titleAr: "كتاب الرضاع", titleUr: "کتاب الرضاعت" },
    { titleAr: "كتاب الطلاق", titleUr: "کتاب الطلاق" },
    { titleAr: "كتاب الإيلاء", titleUr: "کتاب الایلا" },
    { titleAr: "كتاب الخلع", titleUr: "کتاب الخلع" },
    { titleAr: "كتاب الظهار", titleUr: "کتاب الظہار" },
    { titleAr: "كتاب اللعان", titleUr: "کتاب اللعان" },
    { titleAr: "كتاب العدة", titleUr: "کتاب العدت" },
    { titleAr: "كتاب النفقات", titleUr: "کتاب النفقات" },
    { titleAr: "كتاب العتاق", titleUr: "کتاب العتاق" },
    { titleAr: "كتاب الولاء", titleUr: "کتاب الولاء" },
    { titleAr: "كتاب الجنايات", titleUr: "کتاب الجنایات" },
    { titleAr: "كتاب الديات", titleUr: "کتاب الدیات" },
    { titleAr: "كتاب المعاقل", titleUr: "کتاب المعاقل" },
    { titleAr: "كتاب الحدود", titleUr: "کتاب الحدود" },
    { titleAr: "كتاب السرقة وقطاع الطريق", titleUr: "کتاب السرقۃ و قطاع الطریق" },
    { titleAr: "كتاب الأشربة", titleUr: "کتاب الاشربۃ" },
    { titleAr: "كتاب الصيد والذبائح", titleUr: "کتاب الصید و الذبائح" },
    { titleAr: "كتاب الأضحية", titleUr: "کتاب الاضحیتہ" },
    { titleAr: "كتاب الأيمان", titleUr: "کتاب الایمان (قسمیں)" },
    { titleAr: "كتاب الدعوى", titleUr: "کتاب الدعویٰ" },
    { titleAr: "كتاب الشهادات", titleUr: "کتاب الشہادات" },
    { titleAr: "كتاب آداب القاضي", titleUr: "کتاب آداب القاضی" },
    { titleAr: "كتاب القسمة", titleUr: "کتاب القسمت" },
    { titleAr: "كتاب الإكراه", titleUr: "کتاب الاکراہ" },
    { titleAr: "كتاب السير", titleUr: "کتاب السیر" },
    { titleAr: "كتاب الحظر والإباحة", titleUr: "کتاب الحظر و الاباحت" },
    { titleAr: "كتاب الوصايا", titleUr: "کتاب الوصایا" },
    { titleAr: "كتاب الفرائض", titleUr: "کتاب الفرائض" },
  ],

  // Al-Hidayah — kitab-level inventory (56 kitab across the 8 volumes of
  // the Maktabat al-Bushra coloured edition), in the printed order.
  "al-hidayah": [
    { titleAr: "كتاب الطهارة", titleUr: "جلد ۱ — کتاب الطہارت" },
    { titleAr: "كتاب الصلاة", titleUr: "جلد ۱ — کتاب الصلاۃ" },
    { titleAr: "كتاب الزكاة", titleUr: "جلد ۲ — کتاب الزکوٰۃ" },
    { titleAr: "كتاب الصوم", titleUr: "جلد ۲ — کتاب الصوم" },
    { titleAr: "كتاب الحج", titleUr: "جلد ۲ — کتاب الحج" },
    { titleAr: "كتاب النكاح", titleUr: "جلد ۳ — کتاب النکاح" },
    { titleAr: "كتاب الرضاع", titleUr: "جلد ۳ — کتاب الرضاع" },
    { titleAr: "كتاب الطلاق", titleUr: "جلد ۳ — کتاب الطلاق" },
    { titleAr: "كتاب العتاق", titleUr: "جلد ۳ — کتاب العتاق" },
    { titleAr: "كتاب الأيمان", titleUr: "جلد ۴ — کتاب الایمان (قسمیں)" },
    { titleAr: "كتاب الحدود", titleUr: "جلد ۴ — کتاب الحدود" },
    { titleAr: "كتاب السرقة", titleUr: "جلد ۴ — کتاب السرقۃ" },
    { titleAr: "كتاب السير", titleUr: "جلد ۴ — کتاب السیر" },
    { titleAr: "كتاب اللقطة", titleUr: "جلد ۴ — کتاب اللقطۃ" },
    { titleAr: "كتاب الإباق", titleUr: "جلد ۴ — کتاب الاباق" },
    { titleAr: "كتاب المفقود", titleUr: "جلد ۴ — کتاب المفقود" },
    { titleAr: "كتاب الشركة", titleUr: "جلد ۴ — کتاب الشرکتہ" },
    { titleAr: "كتاب الوقف", titleUr: "جلد ۴ — کتاب الوقف" },
    { titleAr: "كتاب البيوع", titleUr: "جلد ۵ — کتاب البیوع" },
    { titleAr: "كتاب الصرف", titleUr: "جلد ۵ — کتاب الصرف" },
    { titleAr: "كتاب الكفالة", titleUr: "جلد ۵ — کتاب الکفالت" },
    { titleAr: "كتاب الحوالة", titleUr: "جلد ۵ — کتاب الحوالت" },
    { titleAr: "كتاب آداب القاضي", titleUr: "جلد ۵ — کتاب آداب القاضی" },
    { titleAr: "كتاب الشهادة", titleUr: "جلد ۵ — کتاب الشہادت" },
    { titleAr: "كتاب الوكالة", titleUr: "جلد ۵ — کتاب الوکالت" },
    { titleAr: "كتاب الدعوى", titleUr: "جلد ۶ — کتاب الدعویٰ" },
    { titleAr: "كتاب الإقرار", titleUr: "جلد ۶ — کتاب الاقرار" },
    { titleAr: "كتاب الصلح", titleUr: "جلد ۶ — کتاب الصلح" },
    { titleAr: "كتاب المضاربة", titleUr: "جلد ۶ — کتاب المضاربت" },
    { titleAr: "كتاب الوديعة", titleUr: "جلد ۶ — کتاب الودیعت" },
    { titleAr: "كتاب العارية", titleUr: "جلد ۶ — کتاب العاریت" },
    { titleAr: "كتاب الهبة", titleUr: "جلد ۶ — کتاب الہبت" },
    { titleAr: "كتاب الإجارة", titleUr: "جلد ۶ — کتاب الاجارۃ" },
    { titleAr: "كتاب المكاتب", titleUr: "جلد ۶ — کتاب المکاتب" },
    { titleAr: "كتاب الولاء", titleUr: "جلد ۶ — کتاب الولاء" },
    { titleAr: "كتاب الإكراه", titleUr: "جلد ۶ — کتاب الاکراہ" },
    { titleAr: "كتاب الحجر", titleUr: "جلد ۶ — کتاب الحجر" },
    { titleAr: "كتاب المأذون", titleUr: "جلد ۶ — کتاب المأذون" },
    { titleAr: "كتاب الغصب", titleUr: "جلد ۶ — کتاب الغصب" },
    { titleAr: "كتاب الشفعة", titleUr: "جلد ۷ — کتاب الشفعۃ" },
    { titleAr: "كتاب القسمة", titleUr: "جلد ۷ — کتاب القسمۃ" },
    { titleAr: "كتاب المزارعة", titleUr: "جلد ۷ — کتاب المزارعۃ" },
    { titleAr: "كتاب المساقاة", titleUr: "جلد ۷ — کتاب المساقاۃ" },
    { titleAr: "كتاب الذبائح", titleUr: "جلد ۷ — کتاب الذبائح" },
    { titleAr: "كتاب الأضحية", titleUr: "جلد ۷ — کتاب الاضحیۃ" },
    { titleAr: "كتاب الكراهية", titleUr: "جلد ۷ — کتاب الکراہیۃ" },
    { titleAr: "كتاب إحياء الموات", titleUr: "جلد ۷ — کتاب احیاء الموات" },
    { titleAr: "كتاب الأشربة", titleUr: "جلد ۷ — کتاب الاشربۃ" },
    { titleAr: "كتاب الصيد", titleUr: "جلد ۷ — کتاب الصید" },
    { titleAr: "كتاب الرهن", titleUr: "جلد ۷ — کتاب الرہن" },
    { titleAr: "كتاب الجنايات", titleUr: "جلد ۸ — کتاب الجنایات" },
    { titleAr: "كتاب الديات", titleUr: "جلد ۸ — کتاب الدیات" },
    { titleAr: "كتاب المعاقل", titleUr: "جلد ۸ — کتاب المعاقل" },
    { titleAr: "كتاب الوصايا", titleUr: "جلد ۸ — کتاب الوصایا" },
    { titleAr: "كتاب الخنثى", titleUr: "جلد ۸ — کتاب الخنثی" },
    { titleUr: "جلد ۸ — مسائل شتّیٰ" },
  ],

  // Muwatta Imam Malik — 33 kitab (Maktabat al-Bushra edition, 3 volumes).
  "muwatta-malik": [
    { titleAr: "كتاب وقوت الصلاة", titleUr: "جلد ۱ — کتاب اوقات الصلاۃ" },
    { titleAr: "كتاب الطهارة", titleUr: "جلد ۱ — کتاب الطہارت" },
    { titleAr: "كتاب الصلاة", titleUr: "جلد ۱ — کتاب الصلاۃ" },
    { titleAr: "كتاب الجنائز", titleUr: "جلد ۱ — کتاب الجنائز" },
    { titleAr: "كتاب الصيام", titleUr: "جلد ۲ — کتاب الصیام" },
    { titleAr: "كتاب الاعتكاف", titleUr: "جلد ۲ — کتاب الاعتکاف" },
    { titleAr: "كتاب الزكاة", titleUr: "جلد ۲ — کتاب الزکوٰۃ" },
    { titleAr: "كتاب الحج", titleUr: "جلد ۲ — کتاب الحج" },
    { titleAr: "كتاب الجهاد", titleUr: "جلد ۲ — کتاب الجہاد" },
    { titleAr: "كتاب النذور", titleUr: "جلد ۲ — کتاب النذور" },
    { titleAr: "كتاب الذكاة", titleUr: "جلد ۲ — کتاب الذکاۃ" },
    { titleAr: "كتاب الصيد", titleUr: "جلد ۲ — کتاب الصید" },
    { titleAr: "كتاب العقيقة", titleUr: "جلد ۲ — کتاب العقیقۃ" },
    { titleAr: "كتاب الضحايا", titleUr: "جلد ۲ — کتاب الضحایا" },
    { titleAr: "كتاب النكاح", titleUr: "جلد ۳ — کتاب النکاح" },
    { titleAr: "كتاب الطلاق", titleUr: "جلد ۳ — کتاب الطلاق" },
    { titleAr: "كتاب الرضاع", titleUr: "جلد ۳ — کتاب الرضاع" },
    { titleAr: "كتاب العتق والولاء", titleUr: "جلد ۳ — کتاب العتق و الولاء" },
    { titleAr: "كتاب المكاتب", titleUr: "جلد ۳ — کتاب المکاتب" },
    { titleAr: "كتاب المدبر", titleUr: "جلد ۳ — کتاب المدبر" },
    { titleAr: "كتاب البيوع", titleUr: "جلد ۳ — کتاب البیوع" },
    { titleAr: "كتاب القراض", titleUr: "جلد ۳ — کتاب القراض" },
    { titleAr: "كتاب المساقاة", titleUr: "جلد ۳ — کتاب المساقاۃ" },
    { titleAr: "كتاب كراء الأرض", titleUr: "جلد ۳ — کتاب کرائے الارض" },
    { titleAr: "كتاب الشفعة", titleUr: "جلد ۳ — کتاب الشفعۃ" },
    { titleAr: "كتاب الأقضية", titleUr: "جلد ۳ — کتاب الاقضیۃ" },
    { titleAr: "كتاب الفرائض", titleUr: "جلد ۳ — کتاب الفرائض" },
    { titleAr: "كتاب العقول", titleUr: "جلد ۳ — کتاب العقول" },
    { titleAr: "كتاب القسامة", titleUr: "جلد ۳ — کتاب القسامۃ" },
    { titleAr: "كتاب الحدود", titleUr: "جلد ۳ — کتاب الحدود" },
    { titleAr: "كتاب السرقة", titleUr: "جلد ۳ — کتاب السرقۃ" },
    { titleAr: "كتاب الأشربة", titleUr: "جلد ۳ — کتاب الاشربۃ" },
    { titleAr: "كتاب الجامع", titleUr: "جلد ۳ — کتاب الجامع" },
  ],

  // Mishkat al-Masabih — kitab-level inventory in the printed order of the
  // Al-Ta'liq al-Sabih listing (khutbah + 21 kitab).
  "mishkat-al-masabih": [
    { titleAr: "الخطبة", titleUr: "خطبہ (افتتاحیہ)" },
    { titleAr: "كتاب الإيمان", titleUr: "کتاب الایمان" },
    { titleAr: "كتاب العلم", titleUr: "کتاب العلم" },
    { titleAr: "كتاب الطهارة", titleUr: "کتاب الطہارت" },
    { titleAr: "كتاب الصلاة", titleUr: "کتاب الصلاۃ" },
    { titleAr: "كتاب الجنائز", titleUr: "کتاب الجنائز" },
    { titleAr: "كتاب الزكاة", titleUr: "کتاب الزکوٰۃ" },
    { titleAr: "كتاب الصوم", titleUr: "کتاب الصوم" },
    { titleAr: "كتاب فضائل القرآن", titleUr: "کتاب فضائل القرآن" },
    { titleAr: "كتاب الدعوات", titleUr: "کتاب الدعوات" },
    { titleAr: "كتاب أسماء الله تعالى", titleUr: "کتاب اسماء اللہ تعالیٰ" },
    { titleAr: "كتاب المناسك", titleUr: "کتاب المناسک (حج)" },
    { titleAr: "كتاب البيوع", titleUr: "کتاب البیوع (معاملات)" },
    { titleAr: "كتاب النكاح", titleUr: "کتاب النکاح" },
    { titleAr: "كتاب العتق", titleUr: "کتاب العتق" },
    { titleAr: "كتاب القصاص", titleUr: "کتاب القصاص" },
    { titleAr: "كتاب الحدود", titleUr: "کتاب الحدود" },
    { titleAr: "كتاب الإمارة والقضاء", titleUr: "کتاب الامارتہ و القضا" },
    { titleAr: "كتاب الجهاد", titleUr: "کتاب الجہاد" },
    { titleAr: "كتاب الصيد والذبائح", titleUr: "کتاب الصید و الذبائح" },
    { titleAr: "كتاب الأطعمة", titleUr: "کتاب الاطعمۃ" },
    { titleAr: "كتاب اللباس", titleUr: "کتاب اللباس" },
  ],
};

/** Verified editions (Prompt 11 §4.3 — verified editions of classical
 *  textbooks). Only editions confirmed from an opened source are listed. */
export const BOOK_EDITIONS: EditionSpec[] = [
  {
    bookSlug: "al-hidayah",
    publisherUr: "مکتبۃ البشرٰی کراچی",
    publisherEn: "Maktabat al-Bushra, Karachi",
    editionLabelUr: "نیا رنگین ایڈیشن 1432ھ / 2011ء",
    yearPublishedGregorian: 2011,
    yearPublishedHijri: "1432ھ",
    volumeCount: 8,
    sourceUrl: "https://uselabbaik.com/library/al-hidayah",
    sourceLabelUr: "لائبریری لبیک — الہدایہ (8 جلدیں، 147 ابواب) کی نسخہ تفصیل",
  },
  {
    bookSlug: "muwatta-malik",
    publisherUr: "مکتبۃ البشرٰی کراچی",
    publisherEn: "Maktabat al-Bushra, Karachi",
    editionLabelUr: "نئی نظرثانی شدہ رنگین ایڈیشن",
    volumeCount: 3,
    sourceUrl: "https://uselabbaik.com/library/muwatta-imam-malik",
    sourceLabelUr: "لائبریری لبیک — موطأ امام مالک (3 جلدیں، 33 کتب) کی نسخہ تفصیل",
  },
];

/**
 * Chapter coverage per programme book mapping. Key: `${programmeSlug}|${yearNumber}|${bookSlug}`.
 * 1-based indices into BOOK_CHAPTERS. Every mapping of an inventory book
 * MUST have an entry — the populate script throws loudly otherwise.
 */
export const CHAPTER_COVERAGE: Record<string, CoverageSelection> = {
  // --- Mukhtasar al-Quduri -------------------------------------------------
  // Three-year: selected البيوع + النكاح only (introductory transactional fiqh).
  "three-year|3|mukhtasar-al-quduri": {
    kind: "LIST",
    indices: [6, 32],
    policyUr: "منتخب ابواب: کتاب البیوع اور کتاب النکاح — تمہیدی فہم۔",
  },
  // Five-year: transactions first, then selected remaining kitab.
  "five-year|3|mukhtasar-al-quduri": {
    kind: "LIST",
    indices: [6, 8, 10, 15, 16, 17],
    policyUr: "ابتدائی ابواب: معاملات کا پہلا سلسلہ (بیوع تا صلح)۔",
  },
  "five-year|4|mukhtasar-al-quduri": {
    kind: "LIST",
    indices: [18, 19, 21, 32, 34, 39, 40, 52, 53, 60],
    policyUr: "بقیہ منتخب ابواب: وقف، ودیعہ، نکاح، طلاق، عدت، نفقات، دعویٰ، شہادات اور فرائض۔",
  },
  // Seven-year: transactions block, then the remainder of the book.
  "seven-year|4|mukhtasar-al-quduri": {
    kind: "LIST",
    indices: [6, 8, 10, 15, 16, 17],
    policyUr: "ابتدائی ابواب: معاملات کا پہلا سلسلہ (بیوع، حجر، اجارۃ، کفالت، حوالۃ، صلح)۔",
  },
  "seven-year|5|mukhtasar-al-quduri": {
    kind: "REST_AFTER",
    after: 17,
    policyUr: "بقیہ تمام کتب (کتاب الہبت سے کتاب الفرائض تک) — مکمل تکمیل۔",
  },
  // Eight-year: same transactions-first pacing across years 5–6.
  "eight-year|5|mukhtasar-al-quduri": {
    kind: "LIST",
    indices: [6, 8, 10, 15, 16, 17],
    policyUr: "ابتدائی ابواب: معاملات کا پہلا سلسلہ (بیوع، حجر، اجارۃ، کفالت، حوالۃ، صلح)۔",
  },
  "eight-year|6|mukhtasar-al-quduri": {
    kind: "REST_AFTER",
    after: 17,
    policyUr: "بقیہ تمام کتب (کتاب الہبت سے کتاب الفرائض تک) — مکمل تکمیل۔",
  },
  // Fifteen-year: transactions across years 8–9 in two blocks.
  "fifteen-year|8|mukhtasar-al-quduri": {
    kind: "LIST",
    indices: [6, 8, 10, 15, 16, 17],
    policyUr: "ابتدائی ابواب: معاملات کا پہلا تفصیلی سلسلہ۔",
  },
  "fifteen-year|9|mukhtasar-al-quduri": {
    kind: "LIST",
    indices: [18, 19, 21, 22, 32, 34, 39, 40, 52, 53, 59, 60],
    policyUr: "بقیہ منتخب ابواب: وقف، غصب، ودیعہ، عاریت، نکاح، طلاق، عدت، نفقات، دعویٰ، شہادات، وصایا و فرائض۔",
  },

  // --- Al-Hidayah (only the eight-year programme prescribes selected
  //     chapters — see chapters coverage below) ------------------------------
  "eight-year|6|al-hidayah": {
    kind: "LIST",
    indices: [1, 2, 3, 4, 5, 6, 8, 19],
    policyUr: "منتخب ابواب: عبادات کے پنج کتب (طہارت، صلاۃ، زکوٰۃ، صوم، حج) مع کتاب النکاح، الطلاق و البیوع۔",
  },

  // --- Muwatta Imam Malik (seven-year prescribes Muwatta Imam Muhammad —
  //     no inventory for that recension, prose scope stands) -----------------
  "eight-year|7|muwatta-malik": {
    kind: "LIST",
    indices: [1, 2, 3, 4, 15, 21, 27],
    policyUr: "منتخب کتب: اوقاتِ صلاۃ، طہارت، صلاۃ، جنائز، نکاح، بیوع اور فرائض۔",
  },
  "fifteen-year|13|muwatta-malik": {
    kind: "LIST",
    indices: [1, 2, 3, 4, 8, 15, 21, 26, 27],
    policyUr: "منتخب کتب: اوقاتِ صلاۃ، طہارت، صلاۃ، جنائز، حج، نکاح، بیوع، اقضیۃ اور فرائض۔",
  },

  // --- Mishkat al-Masabih -----------------------------------------------------
  "five-year|5|mishkat-al-masabih": {
    kind: "LIST",
    indices: [2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 14, 19],
    policyUr: "نصابی کتب: ایمان، علم، طہارت، صلاۃ، جنائز، زکوٰۃ، صوم، فضائل القرآن، دعوات، مناسک، نکاح و جہاد۔",
  },
  "seven-year|6|mishkat-al-masabih": {
    kind: "LIST",
    indices: [2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 14, 19],
    policyUr: "نصابی کتب: ایمان، علم، طہارت، صلاۃ، جنائز، زکوٰۃ، صوم، فضائل القرآن، دعوات، مناسک، نکاح و جہاد۔",
  },
  "eight-year|7|mishkat-al-masabih": {
    kind: "ALL",
    policyUr: "تمام نصابی کتب — مکمل کتاب کی نصابی ترتیب۔",
  },
  "fifteen-year|11|mishkat-al-masabih": {
    kind: "LIST",
    indices: [2, 3, 4, 5, 6, 7, 8, 9, 10],
    policyUr: "ابتدائی نصابی کتب: ایمان تا دعوات۔",
  },
  "fifteen-year|12|mishkat-al-masabih": {
    kind: "REST_AFTER",
    after: 10,
    policyUr: "بقیہ کتب: اسماء اللہ تعالیٰ تا کتاب اللباس۔",
  },
};
