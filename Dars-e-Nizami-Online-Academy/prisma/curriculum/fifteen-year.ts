import type { ProgrammeSpec } from "./types";
import { EXAM_ANNUAL, EXAM_INTERNAL, REVISION_UNITS, COMPLETION } from "./types";

/**
 * PROGRAMME D — Fifteen-Year Dars-e-Nizami (پندرہ سالہ درسِ نظامی).
 * Configurable academic stages: مرحلۂ تعدیب (y1–3) → ابتدائی (y4–6) →
 * ثانوی (y7–9) → عالمیت (y10–12) → فضیلت (y13–15).
 *
 * SOURCE (Prompt 5 §Validation): Al-Jamiatul Ashrafia's official site
 * (aljamiatulashrafia.in/syllabus.php) confirms that the institution
 * currently publishes a FIFTEEN-YEAR syllabus beginning with a Nursery year
 * and including Dars-e-Quran, Tafsir, Hadith and Usul; the full official
 * year/subject/book structure could not be retrieved and verified from this
 * environment. Following the project rule — never fabricate an official
 * syllabus and never mix institutions' curricula — this stage structure is
 * therefore a clearly-labelled PROPOSED Academy curriculum; the Ashrafia
 * source record is stored with verificationStatus RESEARCHING and the
 * institutional mapping will replace this structure only after the official
 * document is verified.
 */
export const fifteenYear: ProgrammeSpec = {
  slug: "fifteen-year",
  entryRequirementsUr:
    "ابتدائی داخلہ: مبلغِ عمر تقریباً پانچ-چھ سال (مرحلۂ تعدیب سے آغاز) یا بعد کے مراحل میں داخلے کے لیے متعلقہ مرحلے کی سطح کے مطابق سابقہ تعلیم۔ پندرہ سالہ مکمل سلسلے میں ناظرہ/حفظ سمیت مدرسہ کی مکمل تعلیمی ترتیب شامل ہے۔",
  depthOfStudyUr:
    "مدرسہ کا مکمل تعلیمی سلسلہ: مرحلۂ تعدیب میں قرأت و ناظرہ و حفظ کی بنیاد، ابتدائی مرحلے میں عربی و فارسی اور فقہ کا آغاز، ثانوی مرحلے میں تمام اہم علوم (منطق، بلاغت، اصول، فرائض)، عالمیت میں حدیث و تفسیر کا مکمل نصاب اور فضیلت میں دورۂ حدیث کے ساتھ تحقیقی تخصص۔ یہ سب سے طویل اور سب سے تفصیلی نصاب ہے۔",
  completionRequirementsUr:
    "ہر مراحل کا اپنا داخلی و سالانہ نظام: ہر سال تمام کاغذات کم از کم ۵۰٪، عالمیت کے سالوں میں کم از کم ۵۵٪، دورۂ حدیث (فضیلت) میں کم از کم ۵۵٪ + تحقیقی مقالہ، حفظ کے سالوں میں زبانی تلوین کی مکمل جانچ۔ کامیابی پر مرحلہ وار سرٹیفکیٹ اور اختتام پر اکیڈمی کا پندرہ سالہ فضیلت سرٹیفکیٹ۔",
  coveredScopeUr:
    "پندرہ سالہ نسخ میں شامل: مرحلۂ تعدیب (سال ۱–۳) میں ناظرہ، تجوید اور حفظ کی بنیاد مع اخلاقی تربیت؛ ابتدائی مرحلہ (سال ۴–۶) میں میزان الصرف مکمل، نحوِ میر مکمل، قانونِ شریعت عبادات و نور الایضاح مکمل و مراقی الفلاح کا آغاز؛ ثانوی مرحلہ (سال ۷–۹) میں کافیہ، عقیدہ طحاویہ، اساغوجی، مختصر القدوری منتخب ابواب، اصول الشاشی، واضحہ، کنز الایمان کا ترجمہ؛ عالمیت (سال ۱۰–۱۲) میں مختصر المعانی، السراجیہ، اربعین نوویہ مکمل، ریاض الصالحین منتخب، تفسیر جلالین، خزائن العرفان، الفوز الکبیر، نور العرفان، مشکوٰۃ المصابیح اور موطأ امام محمد منتخب ابواب؛ فضیلت (سال ۱۳–۱۵) میں موطأ امام مالک، سننِ اربعہ منتخب ابواب اور صحیح بخاری و صحیح مسلم سمیت مکمل دورۂ حدیث۔",
  notCoveredUr:
    "اہم وضاحت (مصدریت): الجامعۃ الاشرفیہ کے سرکاری صفحے سے صرف اتنا تصدیق شدہ ہے کہ ادارہ پندرہ سالہ نصاب شائع کرتا ہے؛ مکمل سرکاری سالانہ/کتابی ڈھانچہ دستاویزی طور پر حاصل و تصدیق نہیں ہو سکا۔ لہٰذا یہ مرحلہ جاتی ترتیب (تعدیب، ابتدائی، ثانوی، عالمیت، فضیلت) اکیڈمی کا مجوزہ نقشہ ہے اور کسی ادارے سے منسوب نہیں۔ اس نسخ میں رد المحتار، فتاویٰ رضویہ، بہار شریعت، مطول کا مکمل متن اور تلویح و حسامی جیسے اعلیٰ تخصصی متون بھی شامل نہیں — یہ فضیلت کے بعد کے تخصص (تخصص فی الفقہ و الافتاء) کا دائرہ ہے۔",
  years: [
    // ---------- مرحلۂ تعدیب (y1–3) ----------
    {
      objectivesUr:
        "مرحلۂ تعدیب کا پہلا سال: ناظرہ قرأت کی درست تربیت، سیرت و اخلاق کا ابتدائی تعارف اور تعلیمی اطوار کی بنیاد۔",
      revisionUnitsUr: REVISION_UNITS("پڑھے ہوئے سبق کا روزانہ اعادہ"),
      examinationsUr: EXAM_INTERNAL("زبانی قرأت کی ماہانہ جانچ") + " " + EXAM_ANNUAL("قرأت، سیرت و اخلاق کے تین کاغذات"),
      completionCriteriaUr: COMPLETION("قرأت میں اعراب سے درست قرأت + سالانہ کاغذات میں کم از کم ۵۰٪۔"),
      totalLearningHours: 370,
      subjects: [
        { slug: "quran-tajweed", objectivesUr: "ناظرہ قرأت: صحیح مخارج کے ساتھ روانی سے قرآن کی قرأت۔", hours: 250, assessmentUr: "روزانہ سبق + زبانی تلوین کی جانچ۔", books: [] },
        { slug: "islamic-history", objectivesUr: "اسلامی تاریخ کے ابتدائی واقعات کا تعارف۔", hours: 40, assessmentUr: "سالانہ کاغذ۔", books: [] },
        { slug: "seerah", objectivesUr: "سیرتِ طیبہ کے ابتدائی واقعات۔", hours: 40, assessmentUr: "سالانہ کاغذ۔", books: [] },
        { slug: "tasawwuf-ethics", objectivesUr: "اخلاقی اطوار کی ابتدائی تربیت — ادب و نظم۔", hours: 40, assessmentUr: "عملی رپورٹ۔", books: [] },
      ],
    },
    {
      objectivesUr:
        "تعدیب کا دوسرا سال: قرأت کی روانی میں اضافہ اور عربی زبان کا نرم آغاز۔",
      revisionUnitsUr: REVISION_UNITS("قرأت کا مسلسل اعادہ + نئے عربی الفاظ کی مشق"),
      examinationsUr: EXAM_INTERNAL("زبانی قرأت + عربی الفاظ کی جانچ") + " " + EXAM_ANNUAL("قرأت، عربی، تاریخ و اخلاق کے چار کاغذات"),
      completionCriteriaUr: COMPLETION("قرأت روانی + عربی کاغذ میں کم از کم ۵۰٪۔"),
      totalLearningHours: 390,
      subjects: [
        { slug: "quran-tajweed", objectivesUr: "قرأت کی روانی اور حفظ کا ممکن آغاز۔", hours: 250, assessmentUr: "زبانی جانچ۔", prereqs: ["quran-tajweed"], books: [] },
        { slug: "arabic-language", objectivesUr: "عربی کا پہلا تعارف: حروف و الفاظ۔", hours: 60, assessmentUr: "زبانی جانچ۔", books: [] },
        { slug: "islamic-history", objectivesUr: "پیغمبرِ اکرم ﷺ کے عہد کے واقعات کا تعارف۔", hours: 40, assessmentUr: "سالانہ کاغذ۔", prereqs: ["islamic-history"], books: [] },
        { slug: "tasawwuf-ethics", objectivesUr: "ادب و اخلاق کی مستحکم تربیت۔", hours: 40, assessmentUr: "عملی رپورٹ۔", prereqs: ["tasawwuf-ethics"], books: [] },
      ],
    },
    {
      objectivesUr:
        "تعدیب کا تیسرا سال: قرأت مکمل روانی پر، عربی کی تیاری اور صرف کا پہلا قدم۔",
      revisionUnitsUr: REVISION_UNITS("قرأت و الفاظ کا اعادہ + صرفی جداول کی ابتدائی مشق"),
      examinationsUr: EXAM_INTERNAL("قرأت + عربی کی زبانی جانچ") + " " + EXAM_ANNUAL("قرأت، عربی، سیرت و صرف کے چار کاغذات"),
      completionCriteriaUr: COMPLETION("مرحلۂ تعدیب کی تکمیل: روانی قرأت + صرف کے پہلے جداول پر گرفت۔"),
      totalLearningHours: 400,
      subjects: [
        { slug: "arabic-language", objectivesUr: "عربی جملے اور روزمرہ الفاظ — میزان کی تیاری۔", hours: 80, assessmentUr: "زبانی و تحریری جانچ۔", prereqs: ["arabic-language"], books: [] },
        { slug: "quran-tajweed", objectivesUr: "قرأت مکمل روانی پر + تجوید کے ابتدائی احکام۔", hours: 200, assessmentUr: "زبانی تلوین کی جانچ۔", prereqs: ["quran-tajweed"], books: [] },
        { slug: "seerah", objectivesUr: "سیرت کے اہم پہلوؤں کا تعارف۔", hours: 60, assessmentUr: "سالانہ کاغذ۔", prereqs: ["seerah"], books: [] },
        { slug: "ilm-us-sarf", objectivesUr: "میزان الصرف کا آغاز: پہلے صرفی جداول۔", hours: 60, assessmentUr: "صرفی جداول کی جانچ۔", books: [{ slug: "mizan-as-sarf", scopeUr: "ابتدائی ابواب" }] },
      ],
    },
    // ---------- مرحلۂ ابتدائی (y4–6) ----------
    {
      objectivesUr:
        "مرحلۂ ابتدائی کا آغاز: میزان مکمل، نحو کا آغاز، فارسی کی باقاعدہ تربیت اور ادبِ عربی کا تعارف۔",
      revisionUnitsUr: REVISION_UNITS("صرفی و نحوی قواعد کی روزانہ مشق"),
      examinationsUr: EXAM_INTERNAL("نصف سالہ صرف و نحو کی جانچ") + " " + EXAM_ANNUAL("صرف، نحو، فارسی و ادب کے چار کاغذات"),
      completionCriteriaUr: COMPLETION("تمام کاغذات میں کم از کم ۵۰٪۔"),
      totalLearningHours: 400,
      subjects: [
        { slug: "ilm-us-sarf", objectivesUr: "میزان الصرف مکمل — صرفی تربیت مکمل۔", hours: 120, assessmentUr: "صرفی جداول کی زبانی و تحریری جانچ۔", prereqs: ["ilm-us-sarf"], books: [{ slug: "mizan-as-sarf", scopeUr: "مکمل کتاب کی تکمیل" }] },
        { slug: "ilm-un-nahw", objectivesUr: "نحوِ میر کا آغاز: اعراب و بنیادی جملے۔", hours: 120, assessmentUr: "اعراب کی مشقیں۔", books: [{ slug: "nahw-mir", scopeUr: "ابتدائی ابواب" }] },
        { slug: "persian", objectivesUr: "فارسی کی باقاعدہ تربیت کا آغاز۔", hours: 80, assessmentUr: "سالانہ کاغذ۔", books: [] },
        { slug: "arabic-literature", objectivesUr: "عربی ادب کا تعارف: سادہ نصابی نمونے۔", hours: 80, assessmentUr: "ترجمہ و فہم۔", books: [] },
      ],
    },
    {
      objectivesUr:
        "ابتدائی کا دوسرا سال: نحوِ میر مکمل، عربی تحریر، ادب جاری اور فقہ کا پہلا عملی آغاز (قانونِ شریعت)۔",
      revisionUnitsUr: REVISION_UNITS("نحوی قواعد کا مراجعہ + فقہی احکام کی مشق"),
      examinationsUr: EXAM_INTERNAL("اعراب و انشاء کی جانچ + فقہی مسائل") + " " + EXAM_ANNUAL("صرف، نحو، انشاء، ادب و فقہ کے پانچ کاغذات"),
      completionCriteriaUr: COMPLETION("تمام کاغذات میں کم از کم ۵۰٪۔"),
      totalLearningHours: 420,
      subjects: [
        { slug: "ilm-us-sarf", objectivesUr: "صرف کا مراجعہ و تطبیقی مرحلہ۔", hours: 80, assessmentUr: "صرفی تحلیل۔", prereqs: ["ilm-us-sarf"], books: [{ slug: "mizan-as-sarf", scopeUr: "مراجعہ" }] },
        { slug: "ilm-un-nahw", objectivesUr: "نحوِ میر مکمل۔", hours: 120, assessmentUr: "نحوی تحلیل۔", prereqs: ["ilm-un-nahw"], books: [{ slug: "nahw-mir", scopeUr: "مکمل کتاب کی تکمیل" }] },
        { slug: "arabic-composition", objectivesUr: "عربی انشاء: خط و مضمون کی پہلی باقاعدہ تربیت۔", hours: 80, assessmentUr: "تحریری فولیو۔", prereqs: ["arabic-language"], books: [] },
        { slug: "arabic-literature", objectivesUr: "ادب جاری: نثر و نظم کے نمونے۔", hours: 80, assessmentUr: "ترجمہ و تشریح۔", prereqs: ["arabic-literature"], books: [] },
        { slug: "hanafi-fiqh", objectivesUr: "فقہ کا پہلا سال: قانونِ شریعت سے عبادات کے احکام۔", hours: 60, assessmentUr: "مسائل کی وضاحت۔", books: [{ slug: "qanoon-e-shariat", scopeUr: "ابتدائی ابواب" }] },
      ],
    },
    {
      objectivesUr:
        "ابتدائی کا تیسرا سال: فقہ میں نور الایضاح کا آغاز، نحو میں کافیہ، فارسی جاری اور مقامات کا تعارف۔",
      revisionUnitsUr: REVISION_UNITS("فقہی احکام + نحوی قواعد کا مراجعہ"),
      examinationsUr: EXAM_INTERNAL("فقہ و نحو کی تحریری جانچ") + " " + EXAM_ANNUAL("فقہ، نحو، فارسی و ادب کے چار کاغذات"),
      completionCriteriaUr: COMPLETION("تمام کاغذات میں کم از کم ۵۰٪ — مرحلۂ ابتدائی کی تکمیل۔"),
      totalLearningHours: 380,
      subjects: [
        { slug: "hanafi-fiqh", objectivesUr: "نور الایضاح کا آغاز: طہارت و نماز کے تفصیلی احکام۔", hours: 120, assessmentUr: "مسائل کی وضاحت۔", prereqs: ["hanafi-fiqh"], books: [{ slug: "noor-ul-idah", scopeUr: "ابتدائی ابواب" }] },
        { slug: "arabic-literature", objectivesUr: "مقاماتِ حریری کا تعارف۔", hours: 80, assessmentUr: "ترجمہ و فصاحت۔", prereqs: ["arabic-literature"], books: [{ slug: "maqamat-al-hariri", scopeUr: "تعارفی مقامات" }] },
        { slug: "ilm-un-nahw", objectivesUr: "الکافیہ کا آغاز — نحو کا متوسط مرحلہ۔", hours: 100, assessmentUr: "نحوی تحلیل۔", prereqs: ["ilm-un-nahw"], books: [{ slug: "al-kafiya", scopeUr: "ابتدائی ابواب" }] },
        { slug: "persian", objectivesUr: "فارسی جاری: نصابی متون کا مطالعہ۔", hours: 80, assessmentUr: "سالانہ کاغذ۔", prereqs: ["persian"], books: [] },
      ],
    },
    // ---------- مرحلۂ ثانوی (y7–9) ----------
    {
      objectivesUr:
        "مرحلۂ ثانوی کا آغاز: فقہ کی تفصیل (نور الایضاح مکمل + مراقی)، عقائد (طحاویہ)، منطق (اساغوجی) اور تفسیر کا پہلا باقاعدہ تعارف۔",
      revisionUnitsUr: REVISION_UNITS("فقہی ابواب + منطقی اصطلاحات کا مراجعہ"),
      examinationsUr: EXAM_INTERNAL("فقہی مسائل + منطق کی جانچ") + " " + EXAM_ANNUAL("فقہ، عقائد، منطق و تفسیر کے چار کاغذات"),
      completionCriteriaUr: COMPLETION("تمام کاغذات میں کم از کم ۵۰٪۔"),
      totalLearningHours: 420,
      subjects: [
        { slug: "hanafi-fiqh", objectivesUr: "نور الایضاح مکمل + مراقی الفلاح کا آغاز۔", hours: 130, assessmentUr: "مسائل کی وضاحت۔", prereqs: ["hanafi-fiqh"], books: [{ slug: "noor-ul-idah", scopeUr: "مکمل کتاب کی تکمیل" }, { slug: "maraqi-al-falah", scopeUr: "ابتدائی ابواب" }] },
        { slug: "aqeedah-kalam", objectivesUr: "عقیدہ طحاویہ مکمل — عقائد کی باقاعدہ بنیاد۔", hours: 100, assessmentUr: "سوالات و جواب۔", books: [{ slug: "aqeedah-tahawiyyah", scopeUr: "مکمل متن" }] },
        { slug: "ilm-ul-mantiq", objectivesUr: "اساغوجی مکمل — منطق کی پہلی کتاب۔", hours: 90, assessmentUr: "اصطلاحات و استدلال۔", prereqs: ["ilm-un-nahw"], books: [{ slug: "isaghuji", scopeUr: "مکمل کتاب" }] },
        { slug: "tafsir", objectivesUr: "تفسیر کا پہلا سال: کنز الایمان کے ترجمے کے ساتھ منتخب سورتیں۔", hours: 100, assessmentUr: "تفسیری وضاحت۔", prereqs: ["quran-tajweed"], books: [{ slug: "kanz-ul-iman", scopeUr: "منتخب سورتوں کا ترجمہ" }] },
      ],
    },
    {
      objectivesUr:
        "ثانوی کا دوسرا سال: فقہ میں قدوری کا آغاز، اصول الشاشی، بلاغت (واضحہ) اور سیرتِ حلبیہ۔",
      revisionUnitsUr: REVISION_UNITS("اصولی و بلاغتی اصطلاحات کا مراجعہ"),
      examinationsUr: EXAM_INTERNAL("اصول و بلاغت کی تحریری جانچ") + " " + EXAM_ANNUAL("فقہ، اصول، بلاغت و سیرت کے چار کاغذات"),
      completionCriteriaUr: COMPLETION("تمام کاغذات میں کم از کم ۵۰٪۔"),
      totalLearningHours: 410,
      subjects: [
        { slug: "hanafi-fiqh", objectivesUr: "مختصر القدوری کا آغاز — معاملات کا پہلا تفصیلی متن۔", hours: 130, assessmentUr: "مسائل کی وضاحت۔", prereqs: ["hanafi-fiqh"], books: [{ slug: "mukhtasar-al-quduri", scopeUr: "ابتدائی ابواب" }] },
        { slug: "usul-ul-fiqh", objectivesUr: "اصول الشاشی مکمل — اصولِ فقہ کی بنیاد۔", hours: 100, assessmentUr: "اصولی اصطلاحات۔", prereqs: ["hanafi-fiqh"], books: [{ slug: "usul-al-shashi", scopeUr: "مکمل کتاب" }] },
        { slug: "ilm-ul-balagha", objectivesUr: "البلاغۃ الواضحہ — بلاغت کی پہلی باقاعدہ کتاب۔", hours: 100, assessmentUr: "تحلیلِ مثالوں۔", prereqs: ["ilm-un-nahw"], books: [{ slug: "balagha-wadihah", scopeUr: "مکمل کتاب" }] },
        { slug: "seerah", objectivesUr: "سیرتِ حلبیہ کے منتخب ابواب — سیرت کا تفصیلی مطالعہ۔", hours: 80, assessmentUr: "سالانہ کاغذ۔", prereqs: ["seerah"], books: [{ slug: "sirat-e-halabiyya", scopeUr: "منتخب ابواب" }] },
      ],
    },
    {
      objectivesUr:
        "ثانوی کا تیسرا سال: قدوری جاری، مختصر المعانی کا آغاز، فرائض (سراجیہ)، ادب اور مناظرہ کی بنیاد۔",
      revisionUnitsUr: REVISION_UNITS("فقہی معاملات + میراثی مسائل کا مراجعہ"),
      examinationsUr: EXAM_INTERNAL("فقہ و فرائض کی جانچ + مناظرے کی عملی تربیت") + " " + EXAM_ANNUAL("فقہ، بلاغت، فرائض، ادب و مناظرہ کے پانچ کاغذات"),
      completionCriteriaUr: COMPLETION("تمام کاغذات میں کم از کم ۵۰٪ — مرحلۂ ثانوی کی تکمیل۔"),
      totalLearningHours: 450,
      subjects: [
        { slug: "hanafi-fiqh", objectivesUr: "قدوری کے بقیہ ابواب جاری۔", hours: 130, assessmentUr: "مسائل کی وضاحت۔", prereqs: ["hanafi-fiqh"], books: [{ slug: "mukhtasar-al-quduri", scopeUr: "بقیہ منتخب ابواب" }] },
        { slug: "ilm-ul-balagha", objectivesUr: "مختصر المعانی کے ابتدائی مباحث — بلاغت کا متوسط مرحلہ۔", hours: 100, assessmentUr: "تحلیلِ مثالوں۔", prereqs: ["ilm-ul-balagha"], books: [{ slug: "mukhtasar-al-maani", scopeUr: "ابتدائی مباحث" }] },
        { slug: "faraid", objectivesUr: "السراجیہ کے بنیادی ابواب — میراثی مسائل کا آغاز۔", hours: 90, assessmentUr: "میراثی مسائل کی جانچ۔", prereqs: ["hanafi-fiqh"], books: [{ slug: "al-sirajiyya", scopeUr: "بنیادی ابواب" }] },
        { slug: "arabic-literature", objectivesUr: "ادب کا اعلیٰ ابتدائی مرحلہ: مقامات جاری۔", hours: 70, assessmentUr: "ترجمہ و تشریح۔", prereqs: ["arabic-literature"], books: [{ slug: "maqamat-al-hariri", scopeUr: "منتخب مقامات" }] },
        { slug: "munazara", objectivesUr: "مناظرہ کی بنیاد: آداب و منہج۔", hours: 60, assessmentUr: "عملی مکالمہ۔", prereqs: ["ilm-ul-mantiq"], books: [] },
      ],
    },
    // ---------- مرحلۂ عالمیت (y10–12) ----------
    {
      objectivesUr:
        "مرحلۂ عالمیت کا آغاز: حدیث کا پہلا سال (اربعین + ریاض الصالحین)، اصولِ حدیث کی بنیاد اور تفسیر جلالین کا آغاز۔",
      revisionUnitsUr: REVISION_UNITS("احادیثِ نصابیہ + اصطلاحاتِ حدیث کا مراجعہ"),
      examinationsUr: EXAM_INTERNAL("احادیث کی زبانی قرأت و ترجمہ") + " " + EXAM_ANNUAL("حدیث، اصولِ حدیث، تفسیر و اصولِ تفسیر کے چار کاغذات"),
      completionCriteriaUr: COMPLETION("تمام مضامین میں کم از کم ۵۵٪۔"),
      totalLearningHours: 410,
      subjects: [
        { slug: "hadith", objectivesUr: "اربعین نوویہ مکمل + ریاض الصالحین کے منتخب ابواب۔", hours: 130, assessmentUr: "ترجمہ، تشریح و حوالہ۔", prereqs: ["hanafi-fiqh"], books: [{ slug: "arbaeen-nawawiyyah", scopeUr: "مکمل متن" }, { slug: "riyad-us-saliheen", scopeUr: "منتخب ابواب" }] },
        { slug: "usul-ul-hadith", objectivesUr: "اصولِ حدیث کی بنیاد: اصطلاحات و اسناد۔", hours: 90, assessmentUr: "اصطلاحات کی جانچ۔", prereqs: ["hadith"], books: [] },
        { slug: "tafsir", objectivesUr: "تفسیر جلالین کا آغاز + خزائن العرفان کے منتخب ابواب۔", hours: 110, assessmentUr: "تفسیری وضاحت۔", prereqs: ["tafsir"], books: [{ slug: "tafsir-al-jalalayn", scopeUr: "ابتدائی منتخب سورتیں" }, { slug: "khazain-ul-irfan", scopeUr: "منتخب ابواب" }] },
        { slug: "usul-ul-tafsir", objectivesUr: "الفوز الکبیر کا آغاز — اصولِ تفسیر کی تربیت۔", hours: 80, assessmentUr: "اصولی سوالات۔", prereqs: ["tafsir"], books: [{ slug: "al-fawz-al-kabir", scopeUr: "ابتدائی مباحث" }] },
      ],
    },
    {
      objectivesUr:
        "عالمیت کا دوسرا سال: مشکوٰۃ کا آغاز، اصول میں المنار و نور الانوار، عقائد میں شرح العقائد اور نور العرفان۔",
      revisionUnitsUr: REVISION_UNITS("حدیثی و اصولی متون کا مراجعہ"),
      examinationsUr: EXAM_INTERNAL("متون کی زبانی قرأت و ترجمہ") + " " + EXAM_ANNUAL("حدیث، اصولِ فقہ، عقائد و تفسیر کے چار کاغذات"),
      completionCriteriaUr: COMPLETION("تمام مضامین میں کم از کم ۵۵٪۔"),
      totalLearningHours: 450,
      subjects: [
        { slug: "hadith", objectivesUr: "مشکوٰۃ المصابیح کے ابتدائی نصابی ابواب + مرقاۃ کے منتخب مباحث۔", hours: 140, assessmentUr: "ترجمہ و تشریح۔", prereqs: ["hadith"], books: [{ slug: "mishkat-al-masabih", scopeUr: "ابتدائی ابواب" }, { slug: "al-mirqat", scopeUr: "منتخب مباحث" }] },
        { slug: "usul-ul-fiqh", objectivesUr: "المنار + نور الانوار کے منتخب مباحث — اصول کا متوسط مرحلہ۔", hours: 110, assessmentUr: "اصولی جانچ۔", prereqs: ["usul-ul-fiqh"], books: [{ slug: "al-manar", scopeUr: "منتخب مباحث" }, { slug: "noor-ul-anwar", scopeUr: "منتخب مباحث" }] },
        { slug: "aqeedah-kalam", objectivesUr: "شرح العقائد کے منتخب مباحث — عقائد کا متوسط مرحلہ۔", hours: 100, assessmentUr: "عقائد کی جانچ۔", prereqs: ["aqeedah-kalam"], books: [{ slug: "sharh-al-aqaid", scopeUr: "منتخب مباحث" }] },
        { slug: "tafsir", objectivesUr: "نور العرفان سے منتخب سورتوں کی تفصیلی وضاحت۔", hours: 100, assessmentUr: "تفسیری وضاحت۔", prereqs: ["tafsir"], books: [{ slug: "noor-ul-irfan", scopeUr: "منتخب سورتیں" }] },
      ],
    },
    {
      objectivesUr:
        "عالمیت کا تیسرا سال: مشکوٰۃ جاری مع موطأ امام محمد، تحقیقی منہج کا آغاز، اصولِ حدیث جاری اور مناظرہ۔",
      revisionUnitsUr: REVISION_UNITS("حدیثی متون + تحقیقی حوالوں کا مراجعہ"),
      examinationsUr: EXAM_INTERNAL("متونِ حدیث کی زبانی جانچ") + " " + EXAM_ANNUAL("حدیث، تحقیق، اصولِ حدیث و مناظرہ کے چار کاغذات"),
      completionCriteriaUr: COMPLETION("تمام مضامین میں کم از کم ۵۵٪ — مرحلۂ عالمیت کی تکمیل۔"),
      totalLearningHours: 420,
      subjects: [
        { slug: "hadith", objectivesUr: "مشکوٰۃ جاری + موطأ امام محمد کے منتخب ابواب۔", hours: 150, assessmentUr: "ترجمہ، تشریح و حوالہ۔", prereqs: ["hadith"], books: [{ slug: "mishkat-al-masabih", scopeUr: "بقیہ ابواب" }, { slug: "muwatta-muhammad", scopeUr: "منتخب ابواب" }] },
        { slug: "research-methodology", objectivesUr: "تحقیقی منہج کا آغاز: ماخذ و حوالہ نگاری۔", hours: 90, assessmentUr: "تحریری مشقیں۔", prereqs: ["ilm-ul-mantiq"], books: [] },
        { slug: "usul-ul-hadith", objectivesUr: "اصولِ حدیث جاری: اختلافِ روایت کے مباحث۔", hours: 100, assessmentUr: "تحریری کاغذ۔", prereqs: ["usul-ul-hadith"], books: [] },
        { slug: "munazara", objectivesUr: "مناظرہ جاری — عقائد و اصول کے مکالمے۔", hours: 80, assessmentUr: "عملی مکالمہ۔", prereqs: ["munazara"], books: [] },
      ],
    },
    // ---------- مرحلۂ فضیلت (y13–15) ----------
    {
      objectivesUr:
        "مرحلۂ فضیلت کا آغاز: موطأ امام مالک + سنن کے منتخب ابواب، شرح معانی الآثار کے منتخب مباحث اور تفسیر نعیمی کا آغاز۔",
      revisionUnitsUr: REVISION_UNITS("دورۂ حدیث کی تیاری + تفسیری مواد کا مراجعہ"),
      examinationsUr: EXAM_INTERNAL("متون کی زبانی سماعتی جانچ") + " " + EXAM_ANNUAL("حدیث، اصولِ حدیث و تفسیر کے چار کاغذات"),
      completionCriteriaUr: COMPLETION("تمام مضامین میں کم از کم ۵۵٪۔"),
      totalLearningHours: 400,
      subjects: [
        { slug: "hadith", objectivesUr: "موطأ امام مالک کے منتخب ابواب + سننِ اربعہ کے منتخب نصابی ابواب۔", hours: 200, assessmentUr: "متعدد کاغذات + زبانی جانچ۔", prereqs: ["hadith"], books: [{ slug: "muwatta-malik", scopeUr: "منتخب ابواب" }, { slug: "sunan-abu-dawud", scopeUr: "منتخب ابواب" }, { slug: "jami-tirmidhi", scopeUr: "منتخب ابواب" }] },
        { slug: "usul-ul-hadith", objectivesUr: "شرح معانی الآثار کے منتخب مباحث۔", hours: 90, assessmentUr: "تحریری کاغذ۔", prereqs: ["usul-ul-hadith"], books: [{ slug: "sharh-maani-al-athar", scopeUr: "منتخب مباحث" }] },
        { slug: "tafsir", objectivesUr: "تفسیر نعیمی کے منتخب ابواب — اعلیٰ تفسیری مطالعہ۔", hours: 110, assessmentUr: "تفسیری وضاحت۔", prereqs: ["tafsir"], books: [{ slug: "tafsir-naeemi", scopeUr: "منتخب ابواب" }] },
      ],
    },
    {
      objectivesUr:
        "فضیلت کا دوسرا سال: صحیح بخاری کا آغاز + بقیہ سنن — دورۂ حدیث کا مرکزی مرحلہ۔",
      revisionUnitsUr: REVISION_UNITS("دورۂ حدیث کے مجموعی مراجعے"),
      examinationsUr: EXAM_INTERNAL("متونِ حدیث کی باقاعدہ سماعتی جانچ") + " " + EXAM_ANNUAL("بخاری + سنن کے متعدد کاغذات + تحقیقی منہج"),
      completionCriteriaUr: COMPLETION("تمام کاغذات میں کم از کم ۵۵٪۔"),
      totalLearningHours: 430,
      subjects: [
        { slug: "hadith", objectivesUr: "صحیح بخاری کے نصابی ابواب کا آغاز + بقیہ سنن جاری۔", hours: 240, assessmentUr: "متعدد کاغذات + زبانی سماعتی جانچ۔", prereqs: ["hadith"], books: [{ slug: "sahih-bukhari", scopeUr: "نصابی ابواب (دورہ)" }, { slug: "sunan-nasai", scopeUr: "منتخب ابواب (دورہ)" }, { slug: "sunan-ibn-majah", scopeUr: "منتخب ابواب (دورہ)" }] },
        { slug: "usul-ul-hadith", objectivesUr: "اصولِ حدیث کی اعلیٰ تکمیل: اسناد و علل کے مباحث۔", hours: 90, assessmentUr: "تحریری کاغذ۔", prereqs: ["usul-ul-hadith"], books: [] },
        { slug: "research-methodology", objectivesUr: "تحقیقی منہج جاری: مقالے کی تیاری۔", hours: 100, assessmentUr: "مقالے کا ابتدائی مسودہ۔", prereqs: ["research-methodology"], books: [] },
      ],
    },
    {
      objectivesUr:
        "فضیلت کا آخری سال: دورۂ حدیث کی تکمیل (صحیح بخاری + صحیح مسلم + سنن)، تحقیقی مقالہ اور اخلاقِ عالیہ کا اختتامی مطالعہ۔",
      revisionUnitsUr: REVISION_UNITS("دورۂ حدیث کا مکمل مجموعی مراجعہ"),
      examinationsUr: EXAM_INTERNAL("متونِ حدیث کی باقاعدہ سماعتی جانچ") + " " + EXAM_ANNUAL("دورۂ حدیث کے متعدد کاغذات + تحقیقی مقالہ کا دفاع"),
      completionCriteriaUr: COMPLETION("دورۂ حدیث کے تمام کاغذات میں کم از کم ۵۵٪ + تحقیقی مقالے کی قبولیت — پندرہ سالہ سلسلے کی تکمیل۔"),
      totalLearningHours: 480,
      subjects: [
        { slug: "hadith", objectivesUr: "دورۂ حدیث کی تکمیل: صحیح بخاری + صحیح مسلم + باقی سنن کے نصابی ابواب۔", hours: 280, assessmentUr: "متعدد کاغذات + زبانی سماعتی جانچ۔", prereqs: ["hadith"], books: [{ slug: "sahih-bukhari", scopeUr: "بقیہ نصابی ابواب (مکمل دورہ)" }, { slug: "sahih-muslim", scopeUr: "نصابی ابواب (مکمل دورہ)" }, { slug: "sunan-abu-dawud", scopeUr: "بقیہ ابواب" }, { slug: "jami-tirmidhi", scopeUr: "بقیہ ابواب" }] },
        { slug: "research-methodology", objectivesUr: "تحقیقی مقالہ مکمل + دفاع۔", hours: 120, assessmentUr: "مقالے کی قبولیت۔", prereqs: ["research-methodology"], books: [] },
        { slug: "tasawwuf-ethics", objectivesUr: "اخلاقِ عالیہ کا اختتامی سال — علم کے ساتھ عمل کی تربیت۔", hours: 80, assessmentUr: "سالانہ کاغذ + عملی رپورٹ۔", prereqs: ["tasawwuf-ethics"], books: [] },
      ],
    },
  ],
};
