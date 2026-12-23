import type { ProgrammeSpec } from "./types";
import { EXAM_ANNUAL, EXAM_INTERNAL, REVISION_UNITS, COMPLETION } from "./types";

/**
 * PROGRAMME D — Fifteen-Year Dars-e-Nizami (پندرہ سالہ درسِ نظامی).
 * Structural reference: Al-Jamiatul Ashrafia's published 15-year framework:
 * Nursery (y1) → Primary (y2–6) → Secondary (y7–11) →
 * Alimiyat (y12–13) → Fazilat (y14–15).
 *
 * The official summary confirms stage durations and lists 12 subjects for
 * Primary classes, but it does not publish a Nursery-specific subject/book
 * allocation. The linked 1437–1438 AH detailed schedule does not explicitly
 * label its first اعدادیہ category as Nursery. Year 1 below is therefore an
 * Academy-designed Nursery proposal; it is not represented as an official
 * Ashrafia yearwise syllabus. Existing Year 2–15 allocations remain Academy
 * proposals pending the wider subject/book crosswalk audit.
 */
export const fifteenYear: ProgrammeSpec = {
  slug: "fifteen-year",
  entryRequirementsUr:
    "داخلہ اطفال/Nursery سال سے ہوگا؛ مخصوص عمر، سابقہ ابتدائی مہارت، placement اور داخلے کے ضوابط ادارہ جاتی منظوری کے منتظر ہیں۔ بعد کے سالوں میں داخلے کے لیے متعلقہ مرحلے کی سطح کا جائزہ درکار ہوگا۔",
  depthOfStudyUr:
    "ساختی مدت جامعہ اشرفیہ کے شائع شدہ خاکے کے مطابق رکھی گئی ہے: اطفال ایک سال، ابتدائی پانچ سال، ثانوی پانچ سال، عالمیت دو سال اور فضیلت دو سال۔ Year 1 میں قرآن سے مانوسیت، بنیادی دینیات، سیرت اور آداب کی Nursery سطح کی تعلیم ہے۔ Years 2–15 کے موجودہ مضامین، کتب، اوقات اور امتحانات اکیڈمی کے مجوزہ مواد ہیں؛ ان کی سال بہ سال ادارہ جاتی مطابقت ابھی audit ہونا باقی ہے۔",
  completionRequirementsUr:
    "Year 1 میں تکمیل بچے کی انفرادی پیش رفت، استاد کے مشاہدے، زبانی شرکت اور portfolio سے دیکھی جائے گی؛ Nursery کے لیے percentage یا تحریری امتحان مقرر نہیں۔ Years 2–15 کے موجودہ امتحانی معیار اور کامیابی کی شرائط اکیڈمی کے provisional rules ہیں اور مرحلہ وار academic review کے بعد منظور ہوں گی۔",
  coveredScopeUr:
    "ساختی crosswalk: اطفال/Nursery (سال ۱)، ابتدائی/Primary (سال ۲–۶)، ثانوی/Secondary (سال ۷–۱۱)، عالمیت (سال ۱۲–۱۳)، فضیلت (سال ۱۴–۱۵)۔ یہ تقسیم صرف سرکاری صفحے پر شائع شدہ مرحلہ جاتی مدت سے اخذ کی گئی ہے؛ D-15 کے Years 2–15 کے مضامین، کتابوں، editions، ساعات، امتحانات اور prerequisites کی exact yearwise allocation ابھی اکیڈمی کا مجوزہ نقشہ ہے، Ashrafia کی ثابت شدہ تقسیم نہیں۔",
  notCoveredUr:
    "سرکاری summary میں Nursery کے لیے الگ subjects، books، hours، age-band یا exam rubric شائع نہیں؛ اسی لیے Year 1 کا تفصیلی مواد Academy-designed ہے۔ Primary کے 12 مضامین کو Years 2–6 میں کس سال اور کس کتاب کے ساتھ پڑھایا جائے، اس کی تفصیلی crosswalk ابھی باقی ہے۔ موجودہ D-15 سال 2–15 کو کسی ادارے کے ساتھ مساوی یا منظور شدہ نصاب نہیں کہا جاتا۔ تخصص فی الفقہ/الافتاء یا بعد از فضیلت postgraduate study اس پندرہ سالہ ڈھانچے سے الگ ہے.",
  years: [
    // ---------- اطفال / Nursery (y1) ----------
    {
      objectivesUr:
        "اطفال/Nursery کا سال: قرآن سے مانوسیت، بنیادی دینی تصورات، منتخب سیرتی قصے اور قابلِ مشاہدہ آداب و اخلاق؛ تمام سرگرمیاں بچے کی انفرادی readiness کے مطابق۔",
      revisionUnitsUr: REVISION_UNITS("مختصر زبانی مراجعہ، کہانی، تصویری ترتیب اور عملی کھیل کے ذریعے اعادہ"),
      examinationsUr: "تحریری سالانہ پرچہ یا percentage مقرر نہیں؛ سال بھر teacher observation، زبانی گفتگو، عملی سرگرمیوں اور learner portfolio سے پیش رفت دیکھی جائے گی۔",
      completionCriteriaUr: "سال کی تکمیل: بچے کی انفرادی پیش رفت کا teacher-reviewed portfolio؛ قرآن سے مانوسیت، بنیادی دینی تعارف، سادہ سیرتی فہم اور روزمرہ آداب میں مشاہدہ شدہ کوشش۔ کوئی یکساں رفتار یا نمبراتی حد مقرر نہیں۔",
      totalLearningHours: 370,
      subjects: [
        { slug: "quran-tajweed", objectivesUr: "قرآن سے مانوسیت، آدابِ تلاوت، حروف کی بصری و صوتی پہچان اور readiness کے مطابق ابتدائی قرأت؛ مکمل تجوید یا حفظ لازم نہیں۔", hours: 120, assessmentUr: "سماعت، حرف شناسی، guided practice اور انفرادی portfolio کا مشاہدہ۔", books: [] },
        { slug: "aqeedah-kalam", objectivesUr: "ابتدائی دینیات: اللہ تعالیٰ، ایمان کے بنیادی تصورات، انبیاء، قرآن اور عبادت کے ماحول سے سادہ تعارف؛ فنی علمِ کلام نہیں۔", hours: 80, assessmentUr: "تصویری شناخت، سادہ گفتگو، کہانی اور روزمرہ سرگرمیوں میں شرکت۔", books: [] },
        { slug: "seerah", objectivesUr: "رسول اللہ ﷺ سے تعارف اور ماخذ سے جانچے گئے مختصر واقعات کے ذریعے رحمت، سچائی اور حسنِ سلوک کی مثالیں۔", hours: 70, assessmentUr: "کہانی کا زبانی اعادہ، تصویری ترتیب اور ایک واضح اخلاقی سبق کی شناخت۔", books: [] },
        { slug: "tasawwuf-ethics", objectivesUr: "Nursery سطح کے آداب و اخلاق: سلام، احترام، صفائی، نرم گفتگو، تعاون، ذمہ داری اور محفوظ طریقے سے مدد مانگنا؛ روحانی درجے کی جانچ نہیں۔", hours: 100, assessmentUr: "قابلِ مشاہدہ عادات، teacher feedback اور بچے کے portfolio کا جائزہ۔", books: [] },
      ],
    },
    {
      objectivesUr:
        "ابتدائی/Primary کا پہلا سال (سال ۲): قرأت کی روانی میں اضافہ اور عربی زبان کا نرم آغاز۔",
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
        "ابتدائی/Primary کا دوسرا سال (سال ۳): قرأت مکمل روانی پر، عربی کی تیاری اور صرف کا پہلا قدم۔",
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
    // ---------- ابتدائی / Primary (y2–6) — existing draft entries ----------
    {
      objectivesUr:
        "ابتدائی/Primary کا تیسرا سال (سال ۴): میزان مکمل، نحو کا آغاز، فارسی کی باقاعدہ تربیت اور ادبِ عربی کا تعارف۔",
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
        "ابتدائی/Primary کا چوتھا سال (سال ۵): نحوِ میر مکمل، عربی تحریر، ادب جاری اور فقہ کا پہلا عملی آغاز (قانونِ شریعت)۔",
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
        "ابتدائی/Primary کا پانچواں سال (سال ۶): فقہ میں نور الایضاح کا آغاز، نحو میں کافیہ، فارسی جاری اور مقامات کا تعارف۔",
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
    // ---------- ثانوی / Secondary (y7–11) — existing draft entries ----------
    {
      objectivesUr:
        "ثانوی/Secondary کا پہلا سال (سال ۷): فقہ کی تفصیل (نور الایضاح مکمل + مراقی)، عقائد (طحاویہ)، منطق (اساغوجی) اور تفسیر کا پہلا باقاعدہ تعارف۔",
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
        "ثانوی/Secondary کا دوسرا سال (سال ۸): فقہ میں قدوری کا آغاز، اصول الشاشی، بلاغت (واضحہ) اور سیرتِ حلبیہ۔",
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
        "ثانوی/Secondary کا تیسرا سال (سال ۹): قدوری جاری، مختصر المعانی کا آغاز، فرائض (سراجیہ)، ادب اور مناظرہ کی بنیاد۔",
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
    // ---------- عالمیت / Alimiyat (y12–13); y10–11 remain Secondary ----------
    {
      objectivesUr:
        "ثانوی/Secondary کا چوتھا سال (سال ۱۰): حدیث کا پہلا سال (اربعین + ریاض الصالحین)، اصولِ حدیث کی بنیاد اور تفسیر جلالین کا آغاز۔",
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
        "ثانوی/Secondary کا پانچواں سال (سال ۱۱): مشکوٰۃ کا آغاز، اصول میں المنار و نور الانوار، عقائد میں شرح العقائد اور نور العرفان۔",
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
        "عالمیت کا پہلا سال (سال ۱۲): مشکوٰۃ جاری مع موطأ امام محمد، تحقیقی منہج کا آغاز، اصولِ حدیث جاری اور مناظرہ۔",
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
    // ---------- فضیلت / Fazilat (y14–15); y13 remains Alimiyat ----------
    {
      objectivesUr:
        "عالمیت کا دوسرا سال (سال ۱۳): موطأ امام مالک + سنن کے منتخب ابواب، شرح معانی الآثار کے منتخب مباحث اور تفسیر نعیمی کا آغاز۔",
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
        "فضیلت کا پہلا سال (سال ۱۴): صحیح بخاری کا آغاز + بقیہ سنن — دورۂ حدیث کا مرکزی مرحلہ۔",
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
        "فضیلت کا دوسرا سال (سال ۱۵): دورۂ حدیث کی تکمیل (صحیح بخاری + صحیح مسلم + سنن)، تحقیقی مقالہ اور اخلاقِ عالیہ کا اختتامی مطالعہ۔",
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
