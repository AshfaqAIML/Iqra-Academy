import type { Subject, SubjectGroupId } from "@/lib/types";

export const SUBJECT_GROUPS: Record<SubjectGroupId, string> = {
  quran: "قرآن و علومِ قرآن",
  arabic: "علومِ عربیہ",
  aqeedah: "عقائد و کلام",
  fiqh: "فقہ و اصول",
  hadith: "حدیث و اصول",
  logic: "منطق و فکر",
  history: "تاریخ و سیرت",
  ethics: "تصوف و اخلاق",
  primary: "ابتدائی و عمومی تعلیم",
};

/** Global subject taxonomy — 32 subject areas (Prompt 1 §4). */
export const SUBJECTS: readonly Subject[] = [
  { slug: "quran-tajweed", nameUr: "تجوید و قرأت", nameEn: "Quran reading and Tajweed", group: "quran", descriptionUr: "قرآنِ کریم کی درست قرأت اور احکامِ تجوید — ناظرہ اور حفظ کی بنیاد۔" },
  { slug: "arabic-language", nameUr: "زبانِ عربی", nameEn: "Arabic language", group: "arabic", descriptionUr: "عربی زبان کی بنیادی تعلیم — ذخیرۂ الفاظ، جملہ سازی اور محادثہ۔" },
  { slug: "ilm-us-sarf", nameUr: "علمِ صرف", nameEn: "Ilm-us-Sarf (morphology)", group: "arabic", descriptionUr: "کلمات کی صرفی احوال اور تصریف — اوزان اور اشتقاق کا علم۔" },
  { slug: "ilm-un-nahw", nameUr: "علمِ نحو", nameEn: "Ilm-un-Nahw (grammar)", group: "arabic", descriptionUr: "جملے کے آخری حروف کے تغیرات اور اعراب کا علم۔" },
  { slug: "arabic-literature", nameUr: "ادبِ عربی", nameEn: "Arabic literature", group: "arabic", descriptionUr: "کلاسیکی عربی نصابی متون، شاعری کے نمونے اور ادبی تاریخ۔" },
  { slug: "arabic-composition", nameUr: "انشائے عربی", nameEn: "Arabic composition", group: "arabic", descriptionUr: "عربی تحریر و انشا کی مشق — خط نگاری اور مضمون نویسی۔" },
  { slug: "persian", nameUr: "زبانِ فارسی", nameEn: "Persian (where prescribed)", group: "arabic", descriptionUr: "فارسی زبان و ادب — جہاں نصاب میں مقرر ہو۔" },
  { slug: "ilm-ul-balagha", nameUr: "علمِ بلاغت", nameEn: "Ilm-ul-Balagha (rhetoric)", group: "arabic", descriptionUr: "معانی، بیان اور بدیع — کلام کی فصاحت و بلاغت کے قواعد۔" },
  { slug: "ilm-ul-mantiq", nameUr: "علمِ منطق", nameEn: "Ilm-ul-Mantiq (logic)", group: "logic", descriptionUr: "صورۃِ فکر اور استدلال کے قواعد — درست سوچ کی صورت بندی۔" },
  { slug: "aqeedah-kalam", nameUr: "عقائد و علمِ کلام", nameEn: "Aqeedah and Ilm-ul-Kalam", group: "aqeedah", descriptionUr: "اہلِ سنت وجماعت کے عقائد اور علمِ کلام کے مباحث۔" },
  { slug: "hanafi-fiqh", nameUr: "فقہِ حنفی", nameEn: "Hanafi Fiqh", group: "fiqh", descriptionUr: "حضور اکرم صلی اللہ علیہ وسلم کے فرائض کی فقہی تفصیل حنفی مذہب کے تحت۔" },
  { slug: "usul-ul-fiqh", nameUr: "اصولِ فقہ", nameEn: "Usul-ul-Fiqh", group: "fiqh", descriptionUr: "فقہی استنباط کے اصول — ادلۂ شرعیہ اور قواعدِ اجتہاد۔" },
  { slug: "tafsir", nameUr: "تفسیرِ قرآن", nameEn: "Tafsir-ul-Quran", group: "quran", descriptionUr: "قرآنِ کریم کی تفسیر — متون کلاسیکی کے ساتھ۔" },
  { slug: "usul-ul-tafsir", nameUr: "اصولِ تفسیر", nameEn: "Usul-ul-Tafsir", group: "quran", descriptionUr: "تفسیر کے قواعد اور مآخذ — تفسیری مباحث کے اصول۔" },
  { slug: "hadith", nameUr: "حدیث", nameEn: "Hadith", group: "hadith", descriptionUr: "احادیثِ مبارکہ کے متون کا مطالعہ — دورۂ حدیث سمیت۔" },
  { slug: "usul-ul-hadith", nameUr: "اصولِ حدیث", nameEn: "Usul-ul-Hadith", group: "hadith", descriptionUr: "حدیث کی اصطلاحات، رجال اور درجاتِ حدیث کا علم۔" },
  { slug: "faraid", nameUr: "علمِ فرائض", nameEn: "Faraid (inheritance)", group: "fiqh", descriptionUr: "وراثت کی شرعی تقسیم — فرائض کے مسائل اور حساب۔" },
  { slug: "seerah", nameUr: "سیرتِ طیبہ", nameEn: "Seerah", group: "history", descriptionUr: "حضور اکرم صلی اللہ علیہ وسلم کی حیاتِ مبارکہ کا تفصیلی مطالعہ۔" },
  { slug: "islamic-history", nameUr: "تاریخِ اسلام", nameEn: "Islamic history", group: "history", descriptionUr: "اسلامی تاریخ — خلفائے راشدین، علمی ادوار اور تحریکات۔" },
  { slug: "tasawwuf-ethics", nameUr: "تصوف و اخلاق", nameEn: "Tasawwuf and ethics", group: "ethics", descriptionUr: "قلبی سنوں، اخلاقِ حسنہ اور سلوک کے نصابی متون۔" },
  { slug: "munazara", nameUr: "علمِ مناظرہ", nameEn: "Munazara (polemics)", group: "logic", descriptionUr: "مناظرہ کے آداب اور طرزِ استدلال — دعاوی کا تحلیلی جائزہ۔" },
  { slug: "research-methodology", nameUr: "تحقیقی منہج", nameEn: "Islamic research methodology", group: "logic", descriptionUr: "تحریر و تحقیق کے اصول — حوالہ جات اور علمی روش۔" },

  { slug: "diniyat", nameUr: "دینیات", nameEn: "Theology and Diniyat", group: "aqeedah", descriptionUr: "ابتدائی دینی فہم، ایمان، قرآن، نبوت اور عبادت کے بنیادی تصورات۔" },
  { slug: "social-studies", nameUr: "معاشرت", nameEn: "Sociology and Social Life", group: "primary", descriptionUr: "خاندان، مدرسہ، محلہ، سماجی تعلقات اور مشترک ذمہ داریاں۔" },
  { slug: "urdu-language", nameUr: "اردو زبان", nameEn: "Urdu Language", group: "primary", descriptionUr: "اردو سماعت، گفتگو، مطالعہ، فہم اور تحریر۔" },
  { slug: "hindi-language", nameUr: "ہندی زبان", nameEn: "Hindi Language", group: "primary", descriptionUr: "ہندی زبان، دیوناگری رسم الخط، ابتدائی الفاظ اور مطالعہ۔" },
  { slug: "science", nameUr: "سائنس", nameEn: "Science", group: "primary", descriptionUr: "قدرتی دنیا، مشاہدہ، جاندار، مادہ، صحت اور ماحول۔" },
  { slug: "mathematics", nameUr: "حساب", nameEn: "Mathematics", group: "primary", descriptionUr: "عدد شناسی، بنیادی عملیات، اشکال، پیمائش اور عددی استدلال۔" },
  { slug: "geography", nameUr: "جغرافیہ", nameEn: "Geography", group: "primary", descriptionUr: "مقامات، سمتیں، نقشے اور قدرتی و انسانی ماحول۔" },
  { slug: "urdu-grammar", nameUr: "اردو قواعد", nameEn: "Urdu Grammar", group: "primary", descriptionUr: "اردو لفظ، جملہ، بنیادی قواعد اور رموزِ اوقاف۔" },
  { slug: "basic-english", nameUr: "ابتدائی انگریزی", nameEn: "Basic English", group: "primary", descriptionUr: "بنیادی انگریزی حروف، آوازیں، الفاظ اور روزمرہ جملے۔" },
  { slug: "general-knowledge", nameUr: "عام معلومات", nameEn: "General Knowledge", group: "primary", descriptionUr: "روزمرہ دنیا، قدرت، مقامی ماحول، وقت، حفاظت اور شہری آگاہی۔" },
];

export function subjectBySlug(slug: string): Subject | undefined {
  return SUBJECTS.find((s) => s.slug === slug);
}
