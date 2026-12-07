/**
 * Site navigation STRUCTURE (keys + hrefs only).
 *
 * All display labels live in the centralised dictionaries
 * (messages/src/{en,ur}/navigation.json — §5: no hard-coded translated
 * strings in components). Look up labels with the typed helpers in
 * components/layout/navLabels.ts.
 */

export interface NavItem {
  key: string;
  href: string;
}

/** Primary navigation — the eight required items (Prompt 4 §1). */
export const NAV_ITEMS: readonly NavItem[] = [
  { key: "home", href: "/" },
  { key: "about", href: "/about" },
  { key: "curricula", href: "/curricula" },
  { key: "subjects", href: "/subjects" },
  { key: "library", href: "/library" },
  { key: "teachers", href: "/teachers" },
  { key: "resources", href: "/resources" },
  { key: "contact", href: "/contact" },
];

export type NavKey = (typeof NAV_ITEMS)[number]["key"];

/** Footer sections — structure only; labels from navigation.footer.items. */
export interface FooterSection {
  titleKey: "education" | "students" | "institution" | "legal";
  links: readonly NavItem[];
}

export const FOOTER_SECTIONS: readonly FooterSection[] = [
  {
    titleKey: "education",
    links: [
      { key: "programmes", href: "/curricula" },
      { key: "subjects", href: "/subjects" },
      { key: "library", href: "/library" },
      { key: "faq", href: "/faq" },
      { key: "search", href: "/search" },
    ],
  },
  {
    titleKey: "students",
    links: [
      { key: "studentDashboard", href: "/dashboard" },
      { key: "myStudyLibrary", href: "/study" },
      { key: "myNotes", href: "/notes" },
      { key: "myVocabulary", href: "/vocabulary" },
      { key: "loginRegister", href: "/login" },
    ],
  },
  {
    titleKey: "institution",
    links: [
      { key: "about", href: "/about" },
      { key: "teachers", href: "/teachers" },
      { key: "resources", href: "/resources" },
      { key: "contact", href: "/contact" },
    ],
  },
  {
    titleKey: "legal",
    links: [
      { key: "privacy", href: "/privacy" },
      { key: "terms", href: "/terms" },
      { key: "academicDisclaimer", href: "/academic-disclaimer" },
    ],
  },
];

export type FooterLinkKey = (typeof FOOTER_SECTIONS)[number]["links"][number]["key"];

// ---------------------------------------------------------------------------
// LEGACY CONTENT COPY — still consumed by pages pending their i18n migration.
// Each consumer moves its copy into the dictionaries (messages/src/) and then
// removes the import here; these exports are deleted once no page imports them.
// ---------------------------------------------------------------------------

export const ACADEMIC_DISCLAIMER =
  "یہ اکیڈمی اہلِ سنت وجماعت (بریلوی) مسلک پر قائم ہے۔ تمام دینی و نصابی مواد باقاعدہ علمی جائزے کے بعد شائع کیا جاتا ہے۔";

/** Contact form topics (labels, not curriculum data). */
export const CONTACT_TOPICS: readonly { key: string; labelUr: string }[] = [
  { key: "ADMISSIONS", labelUr: "داخلے اور پروگرام" },
  { key: "CURRICULUM", labelUr: "نصاب اور علوم" },
  { key: "TEACHING", labelUr: "تدریس میں حصہ داری" },
  { key: "TECHNICAL", labelUr: "تکنیکی مسئلہ" },
  { key: "GENERAL", labelUr: "عمومی رابطہ" },
];

export const HOW_IT_WORKS: readonly { title: string; body: string }[] = [
  {
    title: "۱۔ تحریری اسباق کا مطالعہ",
    body: "ہر سبق ایک مکمل تحریری درس ہے — مختصر خلاصہ نہیں۔ اپنی رفتار سے پڑھیے، دوبارہ آئیے اور نشانی لگا کر جاری رکھیے۔",
  },
  {
    title: "۲۔ عربی متن کا مطالعہ",
    body: "کلاسیکی کتابوں کا اصل عربی متن اصل صورت میں — حرکات اور تجویدِ الفاظ کے ساتھ — سبق کا بنیادی حصہ ہے۔",
  },
  {
    title: "۳۔ اردو ترجمہ کی سمجھ",
    body: "ہر عربی عبارت کے فوراً نیچے اس کا اردو ترجمہ درج ہوتا ہے، پھر تفصیلی تشریح — ترجمہ اور متن کبھی الگ نہیں ہوتے۔",
  },
  {
    title: "۴۔ مشقیں مکمل کیجیے",
    body: "ہر سبق کے آخر میں سوال و جواب کی مشقیں ہیں — ان کے بغیر اگلے مرحلے پر جانا مکمل تعلیم نہیں سمجھا جاتا۔",
  },
  {
    title: "۵۔ امتحان دیجیے",
    body: "سبق، باب اور سالانہ امتحانات سے تصدیق ہوتی ہے — ہر سوال کی وضاحت اور نتیجے کے ساتھ۔",
  },
  {
    title: "۶۔ پیش رفت دیکھیے",
    body: "ڈیش بورڈ پر ہر کتاب، باب اور سبق کی حقیقی پیش رفت ریکارڈ ہوتی ہے — مکمل صرف جائزہ شدہ نتائج سے۔",
  },
];

export const ACADEMIC_PHILOSOPHY = {
  title: "تعلیمی فکر و منظر",
  paragraphs: [
    "درسِ نظامی برصغیر کا روایتی علمی نصاب ہے جو صدیوں سے اہلِ سنت کے مدارس میں پڑھایا جاتا رہا ہے۔ اس اکیڈمی کا مقصد اسی نصاب کو مکمل تحریری صورت میں — مختصر خلاصوں کے بغیر — آن لائن فراہم کرنا ہے۔",
    "اصلی تعلیمی طریقہ تفصیلی تحریری اسباق ہیں: عربی متن اصل حالت میں محفوظ رہتا ہے اور اس کے فوراً نیچے اس کا اردو ترجمہ درج ہوتا ہے۔ ویڈیو وسائل اختیاری امدادی ذریعہ ہیں، بنیاد نہیں۔",
    "ادارہ جعلی نصاب، من گھڑت حوالوں یا مختصر خلاصوں کو مکمل کتابی سبق قرار دینے کی سختی سے ممانعت کرتا ہے — مکمل تصدیق شدہ نصاب ہی شائع ہوتا ہے۔",
  ] as const,
};

export const FAQS: readonly { q: string; a: string }[] = [
  {
    q: "کیا یہ ایک عام ایل ایم ایس (LMS) ہے؟",
    a: "نہیں۔ یہ مکمل آن لائن دینی تعلیمی ادارہ ہے — چار مستقل نصابی پروگرام، کلاسیکی کتب کا کتب خانہ، امتحانی نظام اور علمی ادارتی ڈھانچے کے ساتھ۔",
  },
  {
    q: "اسباق کس زبان میں ہیں؟",
    a: "اہم تعلیمی زبان اردو ہے۔ عربی اصل متن اصل صورت میں محفوظ رہتا ہے اور فوراً نیچے اردو ترجمہ آتا ہے۔ انگریزی صرف تکنیکی اصطلاحات کے لیے معاون ہے۔",
  },
  {
    q: "کیا ویڈیو پر پڑھائی ہوگی؟",
    a: "نہیں۔ بنیادی ذریعہ تحریری اسباق ہیں۔ یوٹیوب ویڈیوز صرف اختیاری امدادی وسائل ہیں اور کبھی مکمل تحریری سبق کی جگہ نہیں لے سکتے۔",
  },
  {
    q: "سات سالہ اور آٹھ سالہ نصاب میں کیا فرق ہے؟",
    a: "دونوں مستقل اور الگ نصاب ہیں — ان کے سال، مضامین اور کتابیں الگ ہیں اور انہیں الگ منتخب کیا جاتا ہے۔ تفصیلی موازنہ نصاب کے صفحے پر موجود ہے۔",
  },
];
