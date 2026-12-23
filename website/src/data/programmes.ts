import type { Programme } from "@/lib/types";

const STRUCTURE_NOTE =
  "یہ سالانہ ترتیب مجوزہ خاکہ ہے — حتمی تصدیق شدہ نصاب کی تفصیل نصابی مرحلے (مرحلۂ ۵) میں باقاعدہ جائزے کے بعد مکمل ہوگی۔";

/**
 * Four programme families, five selectable programmes. The seven-year and
 * eight-year variants are INDEPENDENT — separate years, subjects and books
 * (independence rule, CURRICULUM_ARCHITECTURE.md §2/Family C).
 * Year→subject mappings below are clearly-labelled draft outlines for the
 * design-system phase; verified mappings are populated in the curriculum phase.
 */
export const PROGRAMMES: readonly Programme[] = [
  {
    slug: "three-year",
    family: "three-year",
    nameUr: "تین سالہ درسِ نظامی",
    nameEn: "Three-Year Dars-e-Nizami",
    durationYears: 3,
    classification: "academy-designed",
    classificationLabelUr: "اکیڈمی کا مرتب کردہ مختصر نصاب",
    descriptionUr:
      "ایک مختصر لیکن منظم تعلیمی پروگرام جو بنیادی عربی علوم سے شروع ہو کر منتخب متوسط اور اعلیٰ تمہیدی مطالعے تک پہنچتا ہے۔ یہ نصاب روایتی عالمیت کے مساوی قرار نہیں دیا جاتا۔",
    targetLearnerUr: "وہ طلبہ جو بنیادی دینی علوم کا منظم خاکہ چند سالوں میں حاصل کرنا چاہتے ہیں۔",
    structureStatusUr: STRUCTURE_NOTE,
    years: [
      {
        order: 1,
        titleUr: "پہلا سال",
        focusUr: "عربی زبان، صرف و نحو کی بنیاد اور قرآنی قرأت",
        subjectSlugs: ["arabic-language", "ilm-us-sarf", "ilm-un-nahw", "quran-tajweed", "islamic-history"],
      },
      {
        order: 2,
        titleUr: "دوسرا سال",
        focusUr: "متوسط صرف و نحو، فقہِ حنفی کا آغاز اور عقائد",
        subjectSlugs: ["ilm-us-sarf", "ilm-un-nahw", "hanafi-fiqh", "aqeedah-kalam", "arabic-literature", "seerah"],
      },
      {
        order: 3,
        titleUr: "تیسرا سال",
        focusUr: "اعلیٰ تمہیدی مطالعہ — اصولِ فقہ، تفسیر و حدیث کا تعارف",
        subjectSlugs: ["hanafi-fiqh", "usul-ul-fiqh", "tafsir", "hadith", "ilm-ul-balagha", "tasawwuf-ethics"],
      },
    ],
  },
  {
    slug: "five-year",
    family: "five-year",
    nameUr: "پانچ سالہ درسِ نظامی",
    nameEn: "Five-Year Dars-e-Nizami",
    durationYears: 5,
    classification: "academy-designed",
    classificationLabelUr: "اکیڈمی کا مرتب کردہ تفصیلی نصاب",
    descriptionUr:
      "تین سالہ پروگرام سے زیادہ گہرائی کے ساتھ منظم عربی علوم، فقہ، عقائد، تفسیر، حدیث، اصولِ فقہ اور منطق پر مشتمل پروگرام۔ نصاب میں واضح درج ہے کہ کون سے اعلیٰ مباحث شامل ہیں اور کون سے مزید تخصص طلب کرتے ہیں۔",
    targetLearnerUr:
      "وہ طلبہ جو نسبتاً طویل عرصے میں روایتی درسِ نظامی کے اہم علوم کی بنیاد مکمل کرنا چاہتے ہیں۔",
    structureStatusUr: STRUCTURE_NOTE,
    years: [
      {
        order: 1,
        titleUr: "پہلا سال",
        focusUr: "عربی و فارسی کی بنیاد، صرف و نحو کا آغاز اور تجوید",
        subjectSlugs: ["arabic-language", "ilm-us-sarf", "ilm-un-nahw", "persian", "quran-tajweed"],
      },
      {
        order: 2,
        titleUr: "دوسرا سال",
        focusUr: "صرف و نحو کی مضبوطی، فقہ کا آغاز اور عقائد",
        subjectSlugs: ["ilm-us-sarf", "ilm-un-nahw", "arabic-literature", "hanafi-fiqh", "aqeedah-kalam"],
      },
      {
        order: 3,
        titleUr: "تیسرا سال",
        focusUr: "فقہ، منطق اور سیرت و تاریخ کا تفصیلی مطالعہ",
        subjectSlugs: ["hanafi-fiqh", "ilm-ul-mantiq", "ilm-un-nahw", "seerah", "islamic-history"],
      },
      {
        order: 4,
        titleUr: "چوتھا سال",
        focusUr: "فقہ و اصولِ فقہ اور بلاغت کا اعلیٰ مرحلہ",
        subjectSlugs: ["hanafi-fiqh", "usul-ul-fiqh", "ilm-ul-balagha", "tafsir", "tasawwuf-ethics"],
      },
      {
        order: 5,
        titleUr: "پانچواں سال",
        focusUr: "حدیث، تفسیر، فرائض اور تحقیقی منہج",
        subjectSlugs: ["hadith", "usul-ul-hadith", "tafsir", "usul-ul-tafsir", "faraid", "munazara"],
      },
    ],
  },
  {
    slug: "seven-year",
    family: "seven-eight-year",
    nameUr: "سات سالہ درسِ نظامی",
    nameEn: "Seven-Year Dars-e-Nizami",
    durationYears: 7,
    classification: "traditional-structure",
    classificationLabelUr: "روایتی درسِ نظامی ڈھانچے پر مبنی (مستقل Variant 1)",
    descriptionUr:
      "روایتی درسِ نظامی کے ڈھانچے پر مبنی سات سالہ مستقل نصاب — سال بہ سال مقاصد، مقررہ کتابیں اور حدیث کا آخری مرحلہ شامل ہے۔ آٹھ سالہ نصاب سے مکمل طور پر الگ اور مستقل ہے۔",
    targetLearnerUr:
      "وہ طلبہ جو روایتی نصابی تسلسل میں، نسبتاً مختصر مدت میں عالمیت کے علوم کے خاکے پر کام کرنا چاہتے ہیں۔",
    structureStatusUr: STRUCTURE_NOTE,
    years: [
      {
        order: 1,
        titleUr: "پہلا سال",
        focusUr: "ابتدائی عربی و فارسی اور قرآنی بنیادیں",
        subjectSlugs: ["arabic-language", "ilm-us-sarf", "ilm-un-nahw", "persian", "quran-tajweed"],
      },
      {
        order: 2,
        titleUr: "دوسرا سال",
        focusUr: "صرف و نحو کا نصابی مرحلہ اور عربی ادب",
        subjectSlugs: ["ilm-us-sarf", "ilm-un-nahw", "arabic-composition", "arabic-literature", "islamic-history"],
      },
      {
        order: 3,
        titleUr: "تیسرا سال",
        focusUr: "نحو کی مضبوطی، فقہ کا آغاز اور عقائد",
        subjectSlugs: ["ilm-un-nahw", "hanafi-fiqh", "aqeedah-kalam", "seerah", "tasawwuf-ethics"],
      },
      {
        order: 4,
        titleUr: "چوتھا سال",
        focusUr: "فقہ، منطق اور اعلیٰ نحو",
        subjectSlugs: ["hanafi-fiqh", "ilm-ul-mantiq", "ilm-un-nahw", "arabic-literature"],
      },
      {
        order: 5,
        titleUr: "پانچواں سال",
        focusUr: "فقہ کا اعلیٰ مرحلہ، اصولِ فقہ اور بلاغت",
        subjectSlugs: ["hanafi-fiqh", "usul-ul-fiqh", "ilm-ul-balagha", "tafsir"],
      },
      {
        order: 6,
        titleUr: "چھٹا سال",
        focusUr: "حدیث، تفسیر اور فرائض کا مرحلہ",
        subjectSlugs: ["hadith", "usul-ul-hadith", "tafsir", "usul-ul-tafsir", "faraid", "munazara"],
      },
      {
        order: 7,
        titleUr: "ساتواں سال (دورۂ حدیث)",
        focusUr: "احادیثِ مبارکہ کا تفصیلی دورہ اور تحقیقی منہج",
        subjectSlugs: ["hadith", "usul-ul-hadith", "research-methodology", "tasawwuf-ethics"],
      },
    ],
  },
  {
    slug: "eight-year",
    family: "seven-eight-year",
    nameUr: "آٹھ سالہ درسِ نظامی",
    nameEn: "Eight-Year Dars-e-Nizami",
    durationYears: 8,
    classification: "traditional-structure",
    classificationLabelUr: "روایتی درسِ نظامی ڈھانچے پر مبنی (مستقل Variant 2)",
    descriptionUr:
      "روایتی درسِ نظامی کے ڈھانچے پر مبنی آٹھ سالہ مستقل نصاب — عربی علوم، فقہ اور کلاسیکی علوم کے لیے طویل وقت کے ساتھ اور دورۂ حدیث کا تفصیلی مرحلہ شامل ہے۔ سات سالہ نصاب سے مکمل طور پر الگ اور مستقل ہے۔",
    targetLearnerUr:
      "وہ طلبہ جو روایتی مکمل تسلسل میں، طویل مدت کے ساتھ کلاسیکی علوم کی گہرائی چاہتے ہیں۔",
    structureStatusUr: STRUCTURE_NOTE,
    years: [
      {
        order: 1,
        titleUr: "پہلا سال",
        focusUr: "عربی کی بنیاد، قرآنی علوم اور اخلاقی تربیت",
        subjectSlugs: ["arabic-language", "quran-tajweed", "ilm-us-sarf", "islamic-history", "tasawwuf-ethics"],
      },
      {
        order: 2,
        titleUr: "دوسرا سال",
        focusUr: "فارسی کا نصابی مرحلہ اور عربی صرف و نحو",
        subjectSlugs: ["persian", "ilm-us-sarf", "ilm-un-nahw", "arabic-composition", "seerah"],
      },
      {
        order: 3,
        titleUr: "تیسرا سال",
        focusUr: "صرف و نحو متوسط اور عقائدی بنیادیں",
        subjectSlugs: ["ilm-us-sarf", "ilm-un-nahw", "arabic-literature", "aqeedah-kalam"],
      },
      {
        order: 4,
        titleUr: "چوتھا سال",
        focusUr: "اعلیٰ نحو، فقہ کا آغاز اور منطق",
        subjectSlugs: ["ilm-un-nahw", "hanafi-fiqh", "ilm-ul-mantiq", "arabic-literature"],
      },
      {
        order: 5,
        titleUr: "پانچواں سال",
        focusUr: "فقہ و کلام کا تفصیلی مرحلہ",
        subjectSlugs: ["hanafi-fiqh", "aqeedah-kalam", "ilm-ul-balagha", "usul-ul-fiqh", "islamic-history"],
      },
      {
        order: 6,
        titleUr: "چھٹا سال",
        focusUr: "اعلیٰ فقہ، اصولِ فقہ اور فرائض",
        subjectSlugs: ["hanafi-fiqh", "usul-ul-fiqh", "faraid", "tafsir", "munazara"],
      },
      {
        order: 7,
        titleUr: "ساتواں سال",
        focusUr: "حدیث و اصولِ حدیث اور تفسیر کا مرحلہ",
        subjectSlugs: ["hadith", "usul-ul-hadith", "tafsir", "usul-ul-tafsir", "research-methodology"],
      },
      {
        order: 8,
        titleUr: "آٹھواں سال (دورۂ حدیث)",
        focusUr: "احادیثِ مبارکہ کا جامع تفصیلی دورہ اور فضیلت کے مباحث",
        subjectSlugs: ["hadith", "usul-ul-hadith", "research-methodology", "tasawwuf-ethics"],
      },
    ],
  },
  {
    slug: "fifteen-year",
    family: "fifteen-year",
    nameUr: "پندرہ سالہ درسِ نظامی",
    nameEn: "Fifteen-Year Dars-e-Nizami",
    durationYears: 15,
    classification: "academy-designed",
    classificationLabelUr: "اکیڈمی کا مجوزہ نصاب — اشرفیہ کے شائع شدہ ۱۵ سالہ stages کا structural crosswalk",
    descriptionUr:
      "پانچ مراحل — اطفال، ابتدائی، ثانوی، عالمیت اور فضیلت — پر مشتمل ۱۵ سالہ اکیڈمی pathway۔ Ashrafia کے شائع شدہ stage durations اور Primary subject list ساختی حوالہ ہیں؛ yearwise books اور hours کی institutional verification باقی ہے۔",
    targetLearnerUr:
      "نئے طلبہ اور کم عمر طلبہ کے لیے — ابتدائی سے اعلیٰ تعلیم تک ایک ہی مسلسل نظام میں۔",
    structureStatusUr: STRUCTURE_NOTE,
    years: [
      { order: 1, titleUr: "پہلا سال", stageUr: "اطفال / Nursery", focusUr: "Nursery میں قرآن سے مانوسیت، دینیات، سیرت اور آداب", subjectSlugs: ["quran-tajweed", "diniyat", "seerah", "tasawwuf-ethics"] },
      { order: 2, titleUr: "دوسرا سال", stageUr: "ابتدائی / Primary I", focusUr: "Primary کے بارہ مضامین کا تعارفی سال", subjectSlugs: ["quran-tajweed", "diniyat", "tasawwuf-ethics", "social-studies", "urdu-language", "hindi-language", "science", "mathematics", "geography", "urdu-grammar", "basic-english", "general-knowledge"] },
      { order: 3, titleUr: "تیسرا سال", stageUr: "ابتدائی / Primary II", focusUr: "Primary کے بارہ مضامین کی تعمیق، روانی اور اطلاق", subjectSlugs: ["quran-tajweed", "diniyat", "tasawwuf-ethics", "social-studies", "urdu-language", "hindi-language", "science", "mathematics", "geography", "urdu-grammar", "basic-english", "general-knowledge"] },
      { order: 4, titleUr: "چوتھا سال", stageUr: "ابتدائی / Primary III", focusUr: "Primary کے بارہ مضامین میں زیادہ خودمختار فہم، اظہار اور اطلاق", subjectSlugs: ["quran-tajweed","diniyat","tasawwuf-ethics","social-studies","urdu-language","hindi-language","science","mathematics","geography","urdu-grammar","basic-english","general-knowledge"] },
      { order: 5, titleUr: "پانچواں سال", stageUr: "ابتدائی / Primary IV", focusUr: "بارہ Primary domains میں مربوط مطالعہ، تحقیق، تحریر، ریاضیاتی استدلال اور محفوظ عملی اطلاق", subjectSlugs: ["quran-tajweed", "diniyat", "tasawwuf-ethics", "social-studies", "urdu-language", "hindi-language", "science", "mathematics", "geography", "urdu-grammar", "basic-english", "general-knowledge"] },
      { order: 6, titleUr: "چھٹا سال", stageUr: "ابتدائی / Primary V", focusUr: "بارہ Primary domains کی تکمیل، آزاد مطالعہ، منظم اظہار اور ثانوی مرحلے کی تیاری", subjectSlugs: ["quran-tajweed","diniyat","tasawwuf-ethics","social-studies","urdu-language","hindi-language","science","mathematics","geography","urdu-grammar","basic-english","general-knowledge"] },
      { order: 7, titleUr: "ساتواں سال", stageUr: "ثانوی اول / Secondary I", focusUr: "منتخب عباداتی فقہ، عقیدہ طحاویہ، اساغوجی اور کنز الایمان کا مطالعہ", subjectSlugs: ["hanafi-fiqh", "aqeedah-kalam", "ilm-ul-mantiq", "tafsir"] },
      { order: 8, titleUr: "آٹھواں سال", stageUr: "ثانوی دوم / Secondary II", focusUr: "منتخب معاملاتِ فقہ، اصول الشاشی، بلاغۃ الواضحۃ اور سیرتی متون کی ماخذی قرأت", subjectSlugs: ["hanafi-fiqh", "usul-ul-fiqh", "ilm-ul-balagha", "seerah"] },
      { order: 9, titleUr: "نواں سال", stageUr: "ثانوی سوم / Secondary III", focusUr: "قدوری کے منتخب بقیہ مباحث، مختصر المعانی، فرائض، مقاماتِ حریری اور مہذب مناظرہ", subjectSlugs: ["hanafi-fiqh", "ilm-ul-balagha", "faraid", "arabic-literature", "munazara"] },
      { order: 10, titleUr: "دسواں سال", stageUr: "ثانوی چہارم / Secondary IV", focusUr: "اربعین و ریاض الصالحین، اصولِ حدیث، جلالین/خزائن اور الفوز الکبیر کے ابتدائی اصول", subjectSlugs: ["hadith", "usul-ul-hadith", "tafsir", "usul-ul-tafsir"] },
      { order: 11, titleUr: "گیارھواں سال", stageUr: "ثانوی پنجم / Secondary V", focusUr: "مشکوٰۃ و مرقاۃ، اصولِ فقہ، شرح العقائد اور نور العرفان؛ Secondary stage کا آخری سال", subjectSlugs: ["hadith", "usul-ul-fiqh", "aqeedah-kalam", "tafsir"] },
      { order: 12, titleUr: "بارھواں سال", stageUr: "عالمیت اول / Alimiyat I", focusUr: "دو سالہ عالمیت مرحلے کا پہلا سال: مشکوٰۃ، موطأ امام محمد، تحقیق، اصولِ حدیث اور مناظرہ", subjectSlugs: ["hadith", "research-methodology", "usul-ul-hadith", "munazara"] },
      { order: 13, titleUr: "تیرھواں سال", stageUr: "عالمیت دوم / Alimiyat II", focusUr: "دو سالہ عالمیت مرحلے کا دوسرا سال: موطأ امام مالک، منتخب سنن، شرح معانی الآثار اور تفسیر نعیمی", subjectSlugs: ["hadith", "usul-ul-hadith", "tafsir"] },
      { order: 14, titleUr: "چودھواں سال", stageUr: "فضیلت اول / Fazilat I", focusUr: "فضیلت کا پہلا سال: دورۂ حدیث اور اعلیٰ تخصصی مطالعہ", subjectSlugs: ["hadith", "usul-ul-hadith", "research-methodology"] },
      { order: 15, titleUr: "پندرھواں سال", stageUr: "فضیلت دوم / Fazilat II", focusUr: "فضیلت کا دوسرا سال: دورۂ حدیث کی تکمیل، اعلیٰ تحقیق و تخصص", subjectSlugs: ["hadith", "research-methodology", "tasawwuf-ethics"] },
    ],
  },
];

export function programmeBySlug(slug: string): Programme | undefined {
  return PROGRAMMES.find((p) => p.slug === slug);
}

export function programmeYear(programmeSlug: string, order: number) {
  const programme = programmeBySlug(programmeSlug);
  return programme?.years.find((y) => y.order === order);
}
