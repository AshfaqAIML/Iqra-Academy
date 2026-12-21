import type { ProgrammeSpec } from "./types";
import { EXAM_ANNUAL, EXAM_INTERNAL, REVISION_UNITS, COMPLETION } from "./types";

/**
 * PROGRAMME C — Seven-Year and Eight-Year Dars-e-Nizami variants.
 * These two specs are INDEPENDENT programmes, not a rename of one another:
 * different year-by-year subject sequencing, different book pacing and a
 * different placement of دورۂ حدیث (year 7 vs year 8). Both are
 * Academy-designed on the traditional Dars-e-Nizami structure — neither is
 * attributed to a specific institution.
 */

export const sevenYear: ProgrammeSpec = {
  slug: "seven-year",
  entryRequirementsUr:
    "بنیادی تعلیم، اردو روانی، قرآنی ناظرہ کی ابتدائی مہارت اور طویل عربی تربیت کا عزم — روایتی درسِ نظامی کے مکمل تسلسل میں نسبتاً مختصر مدت۔",
  depthOfStudyUr:
    "روایتی درسِ نظامی کے اہم علوم کا تقریباً مکمل سلسلہ سات سال میں: عربی علوم (میزان تا کافیہ و شرح وقایہ منتخب)، فقہ (قانون تا قدوری و شرح وقایہ)، منطق (اساغوجی و شرح تہذیب)، بلاغت (واضحہ و مختصر المعانی منتخب)، اصول (شاشی و نور الانوار منتخب)، تفسیر (جلالین مکمل) اور چھٹے سال موطأ امام محمد — ساتویں سال دورۂ حدیث (صحاح و سنن کے منتخب ابواب)۔ آٹھ سالہ نصاب کی مکمل تفصیلی وسعت (ہدایہ کے تمام ابواب، تلویح، رد المحتار) اس نسخ میں شامل نہیں۔",
  completionRequirementsUr:
    "ہر سال تمام سالانہ کاغذات کم از کم ۵۰٪ سے پاس، دورۂ حدیث (ساتویں سال) میں کم از کم ۵۵٪، تمام مشقیں اور مراجعہ یونٹ مکمل اور تحقیقی مقالہ۔ کامیابی پر اکیڈمی کا سات سالہ تکمیلی سرٹیفکیٹ۔",
  coveredScopeUr:
    "سات سالہ نسخ میں شامل: میزان الصرف مکمل، نحوِ میر مکمل، الکافیہ منتخب ابواب، مقاماتِ حریری منتخب مقامات، قانونِ شریعت + نور الایضاح مکمل، مراقی الفلاح مکمل، مختصر القدوری کے تمام ابواب دو مراحل میں، شرح وقایہ منتخب ابواب، عقیدہ طحاویہ مکمل متن، اساغوجی مکمل + شرح تہذیب ابتدائی مباحث، اصول الشاشی مکمل + نور الانوار ابتدائی مباحث، بلاغت واضحہ مکمل + مختصر المعانی منتخب مباحث، تفسیر جلالین مکمل، خزائن العرفان منتخب ابواب، الفوز الکبیر مکمل، السراجیہ مکمل، مشکوٰۃ المصابیح نصابی ابواب مع مرقاۃ منتخب مباحث، موطأ امام محمد منتخب ابواب، شرح معانی الآثار منتخب مباحث اور صحاح و سنن کے منتخب ابواب کا سماعتی دورۂ حدیث۔",
  notCoveredUr:
    "سات سالہ نسخ میں شامل نہیں (آٹھ سالہ نسخ سے فرق): الہدایہ کے تمام ابواب — الہدایہ اس نسخ میں شامل ہی نہیں؛ موطأ امام مالک؛ مشکوٰۃ کی مکمل کتاب؛ صحاح و سنن کا مکمل دورہ (صرف منتخب ابواب)؛ نور العرفان؛ رد المحتار، فتاویٰ رضویہ و بہار شریعت جیسے تفصیلی متون؛ مطول و تلویح و حسامی و سلم العلوم؛ مناظرہ فن جدیدہ کا مکمل سلسلہ اور فارسی کی مسلسل تربیت صرف تمہیدی سال تک محدود ہے۔",
  years: [
    {
      objectivesUr:
        "عربی کی مضبوط ابتدائی بنیاد: میزان الصرف مکمل، نحوِ میر کا پہلا مرحلہ، فارسی کا تعارف اور تجوید کی عملی تربیت۔",
      revisionUnitsUr: REVISION_UNITS("صرفی جداول اور نحوی قواعد کی روزانہ مشق"),
      examinationsUr: EXAM_INTERNAL("نصف سالہ عربی و تجویدی جانچ") + " " + EXAM_ANNUAL("عربی، صرف، نحو، فارسی و تجوید کے پانچ کاغذات"),
      completionCriteriaUr: COMPLETION("تمام کاغذات میں کم از کم ۵۰٪ + تجوید کی عملی جانچ میں تسلی۔"),
      totalLearningHours: 540,
      subjects: [
        { slug: "arabic-language", objectivesUr: "عربی ذخیرۂ الفاظ، جملہ سازی اور ابتدائی محادثہ۔", hours: 110, assessmentUr: "ماہانہ ترجمہ و محادثہ۔", books: [] },
        { slug: "ilm-us-sarf", objectivesUr: "میزان الصرف مکمل + صرفی تحلیل کی عملی مشق۔", hours: 120, assessmentUr: "صرفی جداول کی زبانی و تحریری جانچ۔", books: [{ slug: "mizan-as-sarf", scopeUr: "مکمل کتاب" }] },
        { slug: "ilm-un-nahw", objectivesUr: "نحوِ میر کا پہلا نصف: اعراب و اجزائے جملہ۔", hours: 110, assessmentUr: "اعراب کی مشقیں۔", books: [{ slug: "nahw-mir", scopeUr: "پہلا نصف" }] },
        { slug: "persian", objectivesUr: "فارسی کی تمہیدی تربیت — روایتی نصاب کے مطابق۔", hours: 90, assessmentUr: "سالانہ کاغذ۔", books: [] },
        { slug: "quran-tajweed", objectivesUr: "تجوید کے احکام کی مکمل عملی تربیت۔", hours: 110, assessmentUr: "عملی قرأت کی زبانی جانچ۔", books: [] },
      ],
    },
    {
      objectivesUr:
        "نحوِ میر کی تکمیل اور تحریری عربی کی تربیت، صرف کا تطبیقی مرحلہ اور ادبِ عربی کا پہلا باقاعدہ سال۔",
      revisionUnitsUr: REVISION_UNITS("پہلے سال کے قواعد کا مراجعہ + نئے ادبی نمونوں کی مشق"),
      examinationsUr: EXAM_INTERNAL("انشاء و اعراب کی جانچ") + " " + EXAM_ANNUAL("صرف، نحو، انشاء، ادب و تاریخ کے پانچ کاغذات"),
      completionCriteriaUr: COMPLETION("تمام کاغذات میں کم از کم ۵۰٪۔"),
      totalLearningHours: 540,
      subjects: [
        { slug: "ilm-us-sarf", objectivesUr: "صرف کا دوسرا مرحلہ: مزید جداول اور صرفی تحلیل کی مسلسل مشق۔", hours: 100, assessmentUr: "صرفی تحلیل کی جانچ۔", prereqs: ["ilm-us-sarf"], books: [{ slug: "mizan-as-sarf", scopeUr: "مراجعہ و اضافی مشقیں" }] },
        { slug: "ilm-un-nahw", objectivesUr: "نحوِ میر مکمل: تمام بنیادی و متوسط ابواب۔", hours: 120, assessmentUr: "اعراب و نحوی تحلیل۔", prereqs: ["ilm-un-nahw"], books: [{ slug: "nahw-mir", scopeUr: "مکمل کتاب کی تکمیل" }] },
        { slug: "arabic-composition", objectivesUr: "عربی انشاء: خط نگاری اور مضمون نویسی کی باقاعدہ تربیت۔", hours: 100, assessmentUr: "تحریری فولیو۔", prereqs: ["arabic-language"], books: [] },
        { slug: "arabic-literature", objectivesUr: "ادبِ عربی کا پہلا نصابی مرحلہ: سادہ کلاسیکی نثر و نظم۔", hours: 120, assessmentUr: "متن کا ترجمہ و تشریح۔", prereqs: ["ilm-un-nahw"], books: [] },
        { slug: "islamic-history", objectivesUr: "نبوی عہد سے اموی و عباسی ادوار کا اصولی مطالعہ۔", hours: 100, assessmentUr: "سالانہ کاغذ۔", books: [] },
      ],
    },
    {
      objectivesUr:
        "فقہِ حنفی کا باقاعدہ آغاز (قانونِ شریعت + نور الایضاح مکمل)، عقائد میں طحاویہ اور سیرت کا تفصیلی مطالعہ۔",
      revisionUnitsUr: REVISION_UNITS("فقہی احکام اور عقائد کے قواعد کا مراجعہ"),
      examinationsUr: EXAM_INTERNAL("فقہی مسائل کی زبانی وضاحت") + " " + EXAM_ANNUAL("نحو، فقہ، عقائد، سیرت و اخلاق کے پانچ کاغذات"),
      completionCriteriaUr: COMPLETION("تمام مضامین میں کم از کم ۵۰٪، عبادات کے احکام کی مکمل عملی وضاحت۔"),
      totalLearningHours: 560,
      subjects: [
        { slug: "ilm-un-nahw", objectivesUr: "الکافیہ کا آغاز: نحو کا متوسط مرحلہ۔", hours: 110, assessmentUr: "نحوی تحلیل کی جانچ۔", prereqs: ["ilm-un-nahw"], books: [{ slug: "al-kafiya", scopeUr: "ابتدائی منتخب ابواب" }] },
        { slug: "hanafi-fiqh", objectivesUr: "عبادات مکمل: قانونِ شریعت + نور الایضاح مکمل۔", hours: 150, assessmentUr: "مسائل کی وضاحت + عملی حالتیں۔", books: [{ slug: "qanoon-e-shariat", scopeUr: "عبادات کا حصہ" }, { slug: "noor-ul-idah", scopeUr: "مکمل کتاب" }] },
        { slug: "aqeedah-kalam", objectivesUr: "عقیدہ طحاویہ مکمل مع اردو وضاحت۔", hours: 110, assessmentUr: "سوالات و جواب۔", books: [{ slug: "aqeedah-tahawiyyah", scopeUr: "مکمل متن" }] },
        { slug: "seerah", objectivesUr: "سیرتِ طیبہ کا تفصیلی مطالعہ: سیرتِ حلبیہ کے منتخب ابواب۔", hours: 90, assessmentUr: "سالانہ کاغذ۔", books: [{ slug: "sirat-e-halabiyya", scopeUr: "منتخب ابواب" }] },
        { slug: "tasawwuf-ethics", objectivesUr: "اخلاقی تربیت کا باقاعدہ آغاز: تزکیہ کے نصابی مباحث۔", hours: 100, assessmentUr: "سالانہ کاغذ + عملی رپورٹ۔", books: [] },
      ],
    },
    {
      objectivesUr:
        "فقہ میں مراقی اور قدوری کا آغاز، منطق کا باقاعدہ آغاز (اساغوجی + شرح تہذیب کا آغاز)، نحو میں کافیہ جاری اور مقاماتِ حریری کا تعارف۔",
      revisionUnitsUr: REVISION_UNITS("منطقی اصطلاحات اور فقہی معاملات کا مراجعہ"),
      examinationsUr: EXAM_INTERNAL("منطق و فقہ کی تحریری جانچ") + " " + EXAM_ANNUAL("فقہ، منطق، نحو و ادب کے چار کاغذات"),
      completionCriteriaUr: COMPLETION("تمام مضامین میں کم از کم ۵۰٪، منطق میں استدلال کی صحیح مشق۔"),
      totalLearningHours: 560,
      subjects: [
        { slug: "hanafi-fiqh", objectivesUr: "معاملات کا آغاز: مراقی الفلاح + قدوری کے ابتدائی ابواب۔", hours: 130, assessmentUr: "فقہی مسائل کی جانچ۔", prereqs: ["hanafi-fiqh"], books: [{ slug: "maraqi-al-falah", scopeUr: "مکمل کتاب" }, { slug: "mukhtasar-al-quduri", scopeUr: "ابتدائی ابواب" }] },
        { slug: "ilm-ul-mantiq", objectivesUr: "منطق: اساغوجی مکمل + شرح تہذیب کے ابتدائی مباحث۔", hours: 110, assessmentUr: "اصطلاحات و قیاس کی جانچ۔", prereqs: ["ilm-un-nahw"], books: [{ slug: "isaghuji", scopeUr: "مکمل کتاب" }, { slug: "sharh-tahdhib", scopeUr: "ابتدائی مباحث" }] },
        { slug: "ilm-un-nahw", objectivesUr: "کافیہ جاری: نحو کے اعلیٰ متوسط ابواب۔", hours: 100, assessmentUr: "نحوی تحلیل۔", prereqs: ["ilm-un-nahw"], books: [{ slug: "al-kafiya", scopeUr: "بقیہ منتخب ابواب" }] },
        { slug: "arabic-literature", objectivesUr: "مقاماتِ حریری کے منتخب مقامات — فصیح نثر کا نصابی مطالعہ۔", hours: 90, assessmentUr: "متن کا ترجمہ و فصاحت کی وضاحت۔", prereqs: ["arabic-literature"], books: [{ slug: "maqamat-al-hariri", scopeUr: "منتخب مقامات" }] },
      ],
    },
    {
      objectivesUr:
        "فقہ کا اعلیٰ متوسط مرحلہ (قدوری جاری + شرح وقایہ)، اصولِ فقہ کا مکمل آغاز (اصول الشاشی مکمل + نور الانوار کا آغاز) اور تفسیر جلالین مکمل۔",
      revisionUnitsUr: REVISION_UNITS("اصولی اصطلاحات اور تفسیری مواد کا مراجعہ"),
      examinationsUr: EXAM_INTERNAL("اصول و تفسیر کے متون کی زبانی قرأت و ترجمہ") + " " + EXAM_ANNUAL("فقہ، اصول، بلاغت و تفسیر کے چار کاغذات"),
      completionCriteriaUr: COMPLETION("تمام مضامین میں کم از کم ۵۰٪۔"),
      totalLearningHours: 560,
      subjects: [
        { slug: "hanafi-fiqh", objectivesUr: "قدوری جاری + شرح وقایہ کے منتخب ابواب۔", hours: 130, assessmentUr: "فقہی مسائل کی جانچ۔", prereqs: ["hanafi-fiqh"], books: [{ slug: "mukhtasar-al-quduri", scopeUr: "بقیہ ابواب" }, { slug: "sharh-al-waqaya", scopeUr: "منتخب ابواب" }] },
        { slug: "usul-ul-fiqh", objectivesUr: "اصول الشاشی مکمل + نور الانوار کا ابتدائی مطالعہ (المنار کی شرح)۔", hours: 110, assessmentUr: "اصولی اصطلاحات کی جانچ۔", prereqs: ["hanafi-fiqh"], books: [{ slug: "usul-al-shashi", scopeUr: "مکمل کتاب" }, { slug: "noor-ul-anwar", scopeUr: "ابتدائی مباحث" }] },
        { slug: "ilm-ul-balagha", objectivesUr: "بلاغت مکمل نصابی مرحلہ: واضحہ + مختصر المعانی کے منتخب مباحث۔", hours: 110, assessmentUr: "تحلیلِ مثالوں کی جانچ۔", prereqs: ["ilm-un-nahw"], books: [{ slug: "balagha-wadihah", scopeUr: "مکمل کتاب" }, { slug: "mukhtasar-al-maani", scopeUr: "منتخب مباحث" }] },
        { slug: "tafsir", objectivesUr: "تفسیر جلالین مکمل — مکمل قرآنی مطالعے کی پہلی تفصیلی کتاب۔", hours: 120, assessmentUr: "منتخب آیات کی تفسیری وضاحت۔", prereqs: ["ilm-un-nahw"], books: [{ slug: "tafsir-al-jalalayn", scopeUr: "مکمل کتاب" }] },
      ],
    },
    {
      objectivesUr:
        "حدیث کا پہلا مکمل سال: مشکوٰۃ مع مرقاۃ کے منتخب مباحث اور موطأ امام محمد کے منتخب ابواب، اصولِ حدیث و اصولِ تفسیر کی بنیاد، فرائض اور مناظرہ۔",
      revisionUnitsUr: REVISION_UNITS("احادیثِ نصابیہ اور اصطلاحاتِ حدیث کا مراجعہ"),
      examinationsUr: EXAM_INTERNAL("احادیث کی زبانی قرأت و ترجمہ + اسناد کی وضاحت") + " " + EXAM_ANNUAL("حدیث، اصولِ حدیث، تفسیر، اصولِ تفسیر، فرائض و مناظرہ کے چھ کاغذات"),
      completionCriteriaUr: COMPLETION("تمام مضامین میں کم از کم ۵۰٪، حدیث میں کم از کم ۵۵٪۔"),
      totalLearningHours: 560,
      subjects: [
        { slug: "hadith", objectivesUr: "مشکوٰۃ المصابیح کے نصابی ابواب + موطأ امام محمد کے منتخب ابواب۔", hours: 120, assessmentUr: "ترجمہ، تشریح و حوالہ۔", prereqs: ["hanafi-fiqh"], books: [{ slug: "mishkat-al-masabih", scopeUr: "نصابی ابواب" }, { slug: "muwatta-muhammad", scopeUr: "منتخب ابواب" }, { slug: "al-mirqat", scopeUr: "منتخب مباحث" }] },
        { slug: "usul-ul-hadith", objectivesUr: "اصولِ حدیث: صحیح، حسن، ضعیف، اسناد کی اصطلاحات۔", hours: 90, assessmentUr: "اصطلاحات و اسناد کا تجزیہ۔", prereqs: ["hadith"], books: [] },
        { slug: "tafsir", objectivesUr: "خزائن العرفان کے منتخب ابواب سے تفسیر کا دوسرا مرحلہ۔", hours: 110, assessmentUr: "تفسیری وضاحت۔", prereqs: ["tafsir"], books: [{ slug: "khazain-ul-irfan", scopeUr: "منتخب ابواب" }] },
        { slug: "usul-ul-tafsir", objectivesUr: "الفوز الکبیر مکمل — تفسیری منہج کی مکمل تربیت۔", hours: 90, assessmentUr: "اصولی سوالات۔", prereqs: ["tafsir"], books: [{ slug: "al-fawz-al-kabir", scopeUr: "مکمل کتاب" }] },
        { slug: "faraid", objectivesUr: "السراجیہ مکمل — علمِ فرائض کے قواعد۔", hours: 80, assessmentUr: "میراثی مسائل کی جانچ۔", prereqs: ["hanafi-fiqh"], books: [{ slug: "al-sirajiyya", scopeUr: "مکمل کتاب" }] },
        { slug: "munazara", objectivesUr: "مناظرہ کے آداب و منہج + عملی مشقیں۔", hours: 70, assessmentUr: "عملی مکالمہ۔", prereqs: ["ilm-ul-mantiq"], books: [] },
      ],
    },
    {
      objectivesUr:
        "دورۂ حدیث: صحاح و سنن کے منتخب ابواب کا تفصیلی دورہ، اصولِ حدیث کی اعلیٰ تربیت اور تحقیقی منہج کا عملی آغاز — ساتویں سال دورۂ حدیث کا سال ہے۔",
      revisionUnitsUr: REVISION_UNITS("دورۂ حدیث کے مجموعی مراجعے + تحقیقی حوالوں کا اعادہ"),
      examinationsUr: EXAM_INTERNAL("متونِ حدیث کی باقاعدہ زبانی سماعتی جانچ") + " " + EXAM_ANNUAL("دورۂ حدیث کے متعدد کاغذات (بخاری، مسلم، سنن) + تحقیقی منہج"),
      completionCriteriaUr: COMPLETION("دورۂ حدیث کے تمام کاغذات میں کم از کم ۵۵٪ + تحقیقی مقالہ کی قبولیت۔"),
      totalLearningHours: 600,
      subjects: [
        { slug: "hadith", objectivesUr: "دورۂ حدیث: صحیح بخاری، صحیح مسلم اور سننِ اربعہ کے منتخب ابواب — باقاعدہ سماعتی دورہ۔", hours: 300, assessmentUr: "متعدد کاغذات + زبانی سماعتی جانچ۔", prereqs: ["hadith"], books: [{ slug: "sahih-bukhari", scopeUr: "منتخب ابواب (دورہ)" }, { slug: "sahih-muslim", scopeUr: "منتخب ابواب (دورہ)" }, { slug: "sunan-abu-dawud", scopeUr: "منتخب ابواب (دورہ)" }, { slug: "jami-tirmidhi", scopeUr: "منتخب ابواب (دورہ)" }] },
        { slug: "usul-ul-hadith", objectivesUr: "اصولِ حدیث کا اعلیٰ مرحلہ: شرح معانی الآثار کے منتخب مباحث سے اختلافِ روایت کا فہم۔", hours: 80, assessmentUr: "تحریری کاغذ۔", prereqs: ["usul-ul-hadith"], books: [{ slug: "sharh-maani-al-athar", scopeUr: "منتخب مباحث" }] },
        { slug: "research-methodology", objectivesUr: "تحقیقی منہج: ماخذ، حوالہ نگاری اور علمی تحریر کی بنیادی تربیت۔", hours: 120, assessmentUr: "تحقیقی مقالہ۔", prereqs: ["ilm-ul-mantiq"], books: [] },
        { slug: "tasawwuf-ethics", objectivesUr: "اخلاقِ عالیہ کا اعلیٰ مطالعہ — عالمیت کے ساتھ ادب کی تربیت۔", hours: 100, assessmentUr: "سالانہ کاغذ + عملی رپورٹ۔", prereqs: ["tasawwuf-ethics"], books: [] },
      ],
    },
  ],
};

export const eightYear: ProgrammeSpec = {
  slug: "eight-year",
  entryRequirementsUr:
    "بنیادی تعلیم، اردو روانی اور طویل سلسلۂ تعلیم کا عزم — روایتی مکمل تسلسل میں عربی، فقہ اور کلاسیکی علوم کے لیے مزید وقت کے ساتھ۔",
  depthOfStudyUr:
    "روایتی درسِ نظامی کا مکمل و طویل سلسلہ: عربی علوم آہستہ و مستحکم ترتیب سے (میزان سے کافیہ و ملا جامی تک جاری)، فقہ قانونِ شریعت سے قدوری و ہدایہ کے منتخب ابواب تک، منطق اساغوجی تا شرح تہذیب مکمل، بلاغت واضحہ + تلخیص المفتاح منتخب، اصول شاشی + المنار و نور الانوار منتخب، تفسیر جلالین مع خزائن و نور العرفان، اصولِ تفسیر الفوز الکبیر، حدیث مشکوٰۃ و موطأین سے ہمکنار نہیں، اور آٹھویں سال مکمل دورۂ حدیث (صحاح و سنن)۔ سات سالہ نسخ سے سال بہ سال ترتیب اور کتابوں کی رفتار دونوں مختلف ہیں۔",
  completionRequirementsUr:
    "ہر سال تمام سالانہ کاغذات کم از کم ۵۰٪ سے پاس، آٹھویں سال (دورۂ حدیث) میں کم از کم ۵۵٪، تمام مشقیں اور مراجعہ یونٹ مکمل اور تحقیقی مقالہ۔ کامیابی پر اکیڈمی کا آٹھ سالہ تکمیلی سرٹیفکیٹ۔",
  coveredScopeUr:
    "آٹھ سالہ نسخ میں شامل: میزان الصرف مکمل (دو مراحل)، نحوِ میر مکمل، الکافیہ منتخب ابواب، مقاماتِ حریری منتخب مقامات، قانونِ شریعت + نور الایضاح مکمل، مراقی الفلاح مکمل، مختصر القدوری مکمل کتاب (دو مراحل)، شرح وقایہ منتخب ابواب، الہدایہ کے منتخب ابواب، عقیدہ طحاویہ مکمل + عقائد نسفیہ تعارف + شرح عقائد منتخب مباحث، اساغوجی مکمل، شرح تہذیب ابتدائی مباحث، اصول الشاشی مکمل + المنار و نور الانوار منتخب مباحث، واضحہ مکمل + تلخیص المفتاح منتخب مباحث، السراجیہ مکمل، تفسیر جلالین مکمل مع خزائن العرفان و نور العرفان منتخب، الفوز الکبیر مکمل، مشکوٰۃ المصابیح مکمل نصابی کتب مع مرقاۃ منتخب مباحث، موطأ امام مالک و امام محمد منتخب ابواب، شرح معانی الآثار منتخب مباحث اور صحیح بخاری و صحیح مسلم و سننِ اربعہ کے نصابی ابواب کا مکمل سماعتی دورۂ حدیث۔",
  notCoveredUr:
    "آٹھ سالہ نسخ میں بھی مکمل روایتی وسعت سے کم: الہدایہ مکمل نہیں — صرف منتخب ابواب؛ رد المحتار، فتاویٰ عالمگیری، فتاویٰ رضویہ اور بہار شریعت جیسے جامع متون شامل نہیں؛ مطول کا مکمل سلسلہ نہیں (تلخیص منتخب مباحث تک)؛ تلویح کا پورا متن شامل نہیں؛ حسامی، سلم العلوم اور میدنی جیسے اعلیٰ اصولی و منطقی متون شامل نہیں؛ شرح نخبۃ الفکر نہیں اور فارسی صرف تمہیدی سال تک۔ تنظیم المدارس کے سرکاری نصاب کے علاوہ یہ نقشہ اکیڈمی کا اپنی ترتیب کا مجوزہ خاکہ ہے — کسی ادارے سے اس کی نقل کا دعویٰ نہیں۔",
  years: [
    {
      objectivesUr:
        "عربی کا نرم آغاز: زبان کی پہلی تربیت، میزان کا شروع اور تجوید و تاریخ کی بنیاد — آٹھ سالہ سلسلے کا پہلا قدم۔",
      revisionUnitsUr: REVISION_UNITS("الفاظ اور صرفی جداول کی روزانہ مشق"),
      examinationsUr: EXAM_INTERNAL("نصف سالہ زبانی و تحریری جانچ") + " " + EXAM_ANNUAL("عربی، تجوید، صرف، تاریخ و اخلاق کے پانچ کاغذات"),
      completionCriteriaUr: COMPLETION("تمام کاغذات میں کم از کم ۵۰٪ + تجوید کی عملی جانچ۔"),
      totalLearningHours: 540,
      subjects: [
        { slug: "arabic-language", objectivesUr: "عربی کی پہلی تربیت: حروف، الفاظ اور سادہ جملے۔", hours: 120, assessmentUr: "ماہانہ زبانی و تحریری جانچ۔", books: [] },
        { slug: "quran-tajweed", objectivesUr: "ناظرہ سے باقاعدہ تجوید کی طرف: مکمل عملی تربیت۔", hours: 120, assessmentUr: "عملی قرأت کی زبانی جانچ۔", books: [] },
        { slug: "ilm-us-sarf", objectivesUr: "میزان الصرف کا آغاز: بنیادی صرفی جداول۔", hours: 100, assessmentUr: "صرفی جداول کی جانچ۔", books: [{ slug: "mizan-as-sarf", scopeUr: "ابتدائی ابواب" }] },
        { slug: "islamic-history", objectivesUr: "اسلامی تاریخ کا مکمل تعارفی نصاب۔", hours: 100, assessmentUr: "سالانہ کاغذ۔", books: [] },
        { slug: "tasawwuf-ethics", objectivesUr: "اخلاقی تربیت کا باقاعدہ آغاز۔", hours: 100, assessmentUr: "سالانہ کاغذ + عملی رپورٹ۔", books: [] },
      ],
    },
    {
      objectivesUr:
        "فارسی کا مکمل تعارفی سال، میزان کی تکمیل، نحو کا آغاز اور سیرت کا پہلا تفصیلی مطالعہ۔",
      revisionUnitsUr: REVISION_UNITS("صرفی جداول کا مسلسل مراجعہ"),
      examinationsUr: EXAM_INTERNAL("نصف سالہ جانچ + زبانی قرأت") + " " + EXAM_ANNUAL("فارسی، صرف، نحو، انشاء و سیرت کے پانچ کاغذات"),
      completionCriteriaUr: COMPLETION("تمام کاغذات میں کم از کم ۵۰٪۔"),
      totalLearningHours: 540,
      subjects: [
        { slug: "persian", objectivesUr: "فارسی کی مکمل تمہیدی تربیت — روایتی نصاب کے مطابق۔", hours: 100, assessmentUr: "سالانہ کاغذ۔", books: [] },
        { slug: "ilm-us-sarf", objectivesUr: "میزان الصرف کی تکمیل — مکمل صرفی تربیت۔", hours: 110, assessmentUr: "صرفی جداول کی زبانی و تحریری جانچ۔", prereqs: ["ilm-us-sarf"], books: [{ slug: "mizan-as-sarf", scopeUr: "مکمل کتاب کی تکمیل" }] },
        { slug: "ilm-un-nahw", objectivesUr: "نحوِ میر کا آغاز: پہلے بنیادی ابواب۔", hours: 110, assessmentUr: "اعراب کی مشقیں۔", books: [{ slug: "nahw-mir", scopeUr: "ابتدائی ابواب" }] },
        { slug: "arabic-composition", objectivesUr: "عربی انشاء کی ابتدائی تربیت۔", hours: 100, assessmentUr: "تحریری مشقیں۔", prereqs: ["arabic-language"], books: [] },
        { slug: "seerah", objectivesUr: "سیرت کا پہلا تفصیلی سال: مکی دور۔", hours: 120, assessmentUr: "سالانہ کاغذ۔", books: [{ slug: "sirat-e-halabiyya", scopeUr: "مکی دور کے ابواب" }] },
      ],
    },
    {
      objectivesUr:
        "صرف کا تطبیقی مرحلہ، نحوِ میر کی تکمیل، مقاماتِ حریری کا آغاز اور عقائد کی باقاعدہ بنیاد (طحاویہ + نسفیہ)۔",
      revisionUnitsUr: REVISION_UNITS("نحوی قواعد اور عقائد کے الفاظ کا مراجعہ"),
      examinationsUr: EXAM_INTERNAL("اعراب و ترجمہ کی جانچ") + " " + EXAM_ANNUAL("صرف، نحو، ادب و عقائد کے چار کاغذات"),
      completionCriteriaUr: COMPLETION("تمام مضامین میں کم از کم ۵۰٪۔"),
      totalLearningHours: 480,
      subjects: [
        { slug: "ilm-us-sarf", objectivesUr: "صرف کی تطبیقی مشق: تحلیلِ الفاظ اور اشتقاق۔", hours: 100, assessmentUr: "صرفی تحلیل۔", prereqs: ["ilm-us-sarf"], books: [{ slug: "mizan-as-sarf", scopeUr: "مراجعہ و تطبیق" }] },
        { slug: "ilm-un-nahw", objectivesUr: "نحوِ میر مکمل۔", hours: 120, assessmentUr: "نحوی تحلیل۔", prereqs: ["ilm-un-nahw"], books: [{ slug: "nahw-mir", scopeUr: "مکمل کتاب کی تکمیل" }] },
        { slug: "arabic-literature", objectivesUr: "مقاماتِ حریری کا آغاز: پہلے نصابی مقامات۔", hours: 120, assessmentUr: "ترجمہ و فصاحت کی وضاحت۔", prereqs: ["ilm-un-nahw"], books: [{ slug: "maqamat-al-hariri", scopeUr: "ابتدائی منتخب مقامات" }] },
        { slug: "aqeedah-kalam", objectivesUr: "عقیدہ طحاویہ مکمل + عقائد نسفیہ کا آغاز۔", hours: 140, assessmentUr: "سوالات و جواب + سالانہ کاغذ۔", books: [{ slug: "aqeedah-tahawiyyah", scopeUr: "مکمل متن" }, { slug: "aqaid-nasafiyyah", scopeUr: "ابتدائی مطالعہ" }] },
      ],
    },
    {
      objectivesUr:
        "فقہِ حنفی کا باقاعدہ آغاز (قانون + نور الایضاح)، منطق کا آغاز (اساغوجی)، کافیہ کا آغاز اور مقامات جاری۔",
      revisionUnitsUr: REVISION_UNITS("فقہی احکام اور منطقی اصطلاحات کا مراجعہ"),
      examinationsUr: EXAM_INTERNAL("فقہی مسائل کی زبانی وضاحت + منطق کی جانچ") + " " + EXAM_ANNUAL("نحو، فقہ، منطق و ادب کے چار کاغذات"),
      completionCriteriaUr: COMPLETION("تمام مضامین میں کم از کم ۵۰٪۔"),
      totalLearningHours: 540,
      subjects: [
        { slug: "ilm-un-nahw", objectivesUr: "الکافیہ کا آغاز: متوسط نحوی مرحلہ۔", hours: 120, assessmentUr: "نحوی تحلیل۔", prereqs: ["ilm-un-nahw"], books: [{ slug: "al-kafiya", scopeUr: "ابتدائی منتخب ابواب" }] },
        { slug: "hanafi-fiqh", objectivesUr: "عبادات: قانونِ شریعت + نور الایضاح مکمل۔", hours: 160, assessmentUr: "مسائل کی وضاحت + عملی حالتیں۔", books: [{ slug: "qanoon-e-shariat", scopeUr: "عبادات" }, { slug: "noor-ul-idah", scopeUr: "مکمل کتاب" }] },
        { slug: "ilm-ul-mantiq", objectivesUr: "اساغوجی مکمل — منطق کی پہلی باقاعدہ کتاب۔", hours: 120, assessmentUr: "اصطلاحات و استدلال۔", prereqs: ["ilm-un-nahw"], books: [{ slug: "isaghuji", scopeUr: "مکمل کتاب" }] },
        { slug: "arabic-literature", objectivesUr: "مقاماتِ حریری جاری + ادبی تحریر کی مشق۔", hours: 140, assessmentUr: "ترجمہ و تشریح۔", prereqs: ["arabic-literature"], books: [{ slug: "maqamat-al-hariri", scopeUr: "بقیہ منتخب مقامات" }] },
      ],
    },
    {
      objectivesUr:
        "فقہ میں مراقی و قدوری کا آغاز، عقائد میں شرح العقائد، بلاغت کا باقاعدہ آغاز (واضحہ + تلخیص المفتاح منتخب) اور اصولِ فقہ کی بنیاد (اصول الشاشی)۔",
      revisionUnitsUr: REVISION_UNITS("بلاغتی و اصولی اصطلاحات کا مراجعہ"),
      examinationsUr: EXAM_INTERNAL("بلاغت و اصول کی تحریری جانچ") + " " + EXAM_ANNUAL("فقہ، عقائد، بلاغت، اصول و تاریخ کے پانچ کاغذات"),
      completionCriteriaUr: COMPLETION("تمام مضامین میں کم از کم ۵۰٪۔"),
      totalLearningHours: 540,
      subjects: [
        { slug: "hanafi-fiqh", objectivesUr: "مراقی الفلاح مکمل + قدوری کے ابتدائی ابواب۔", hours: 140, assessmentUr: "فقہی مسائل کی جانچ۔", prereqs: ["hanafi-fiqh"], books: [{ slug: "maraqi-al-falah", scopeUr: "مکمل کتاب" }, { slug: "mukhtasar-al-quduri", scopeUr: "ابتدائی ابواب" }] },
        { slug: "aqeedah-kalam", objectivesUr: "شرح العقائد (تفتازانی) کے منتخب مباحث — عقائد کا متوسط مرحلہ۔", hours: 100, assessmentUr: "عقائد کی جانچ۔", prereqs: ["aqeedah-kalam"], books: [{ slug: "sharh-al-aqaid", scopeUr: "منتخب مباحث" }] },
        { slug: "ilm-ul-balagha", objectivesUr: "البلاغۃ الواضحہ مکمل + تلخیص المفتاح کے منتخب مباحث۔", hours: 110, assessmentUr: "تحلیلِ مثالوں۔", prereqs: ["ilm-un-nahw"], books: [{ slug: "balagha-wadihah", scopeUr: "مکمل کتاب" }, { slug: "talkhis-al-miftah", scopeUr: "منتخب مباحث" }] },
        { slug: "usul-ul-fiqh", objectivesUr: "اصول الشاشی مکمل — اصولِ فقہ کی بنیاد۔", hours: 120, assessmentUr: "اصولی اصطلاحات۔", prereqs: ["hanafi-fiqh"], books: [{ slug: "usul-al-shashi", scopeUr: "مکمل کتاب" }] },
        { slug: "islamic-history", objectivesUr: "تاریخی ادوار کا دوسرا تفصیلی سال۔", hours: 70, assessmentUr: "سالانہ کاغذ۔", prereqs: ["islamic-history"], books: [] },
      ],
    },
    {
      objectivesUr:
        "فقہ کا اعلیٰ مرحلہ (قدوری جاری + ہدایہ کے منتخب ابواب کا آغاز)، اصول میں المنار و نور الانوار، فرائض مکمل اور تفسیر جلالین مکمل۔",
      revisionUnitsUr: REVISION_UNITS("فقہی معاملات اور میراثی مسائل کا مراجعہ"),
      examinationsUr: EXAM_INTERNAL("فقہ و اصول کے متون کی زبانی قرأت و ترجمہ") + " " + EXAM_ANNUAL("فقہ، اصول، فرائض، تفسیر و مناظرہ کے پانچ کاغذات"),
      completionCriteriaUr: COMPLETION("تمام مضامین میں کم از کم ۵۰٪، فقہ میں عملی مسائل کی مکمل وضاحت۔"),
      totalLearningHours: 540,
      subjects: [
        { slug: "hanafi-fiqh", objectivesUr: "قدوری کے بقیہ ابواب + الہدایہ کے منتخب ابواب کا آغاز۔", hours: 150, assessmentUr: "فقہی مسائل کی جانچ۔", prereqs: ["hanafi-fiqh"], books: [{ slug: "mukhtasar-al-quduri", scopeUr: "بقیہ ابواب" }, { slug: "al-hidayah", scopeUr: "منتخب ابواب" }] },
        { slug: "usul-ul-fiqh", objectivesUr: "المنار + نور الانوار کے منتخب مباحث — اصول کا متوسط مرحلہ۔", hours: 110, assessmentUr: "اصولی جانچ۔", prereqs: ["usul-ul-fiqh"], books: [{ slug: "al-manar", scopeUr: "منتخب مباحث" }, { slug: "noor-ul-anwar", scopeUr: "منتخب مباحث" }] },
        { slug: "faraid", objectivesUr: "السراجیہ مکمل — میراثی مسائل کی مکمل تربیت۔", hours: 90, assessmentUr: "میراثی مسائل کی جانچ۔", prereqs: ["hanafi-fiqh"], books: [{ slug: "al-sirajiyya", scopeUr: "مکمل کتاب" }] },
        { slug: "tafsir", objectivesUr: "تفسیر جلالین مکمل + خزائن العرفان کے منتخب ابواب۔", hours: 110, assessmentUr: "تفسیری وضاحت۔", prereqs: ["ilm-un-nahw"], books: [{ slug: "tafsir-al-jalalayn", scopeUr: "مکمل کتاب" }, { slug: "khazain-ul-irfan", scopeUr: "منتخب ابواب" }] },
        { slug: "munazara", objectivesUr: "مناظرہ کی باقاعدہ تربیت — منطق کے بعد۔", hours: 80, assessmentUr: "عملی مکالمہ۔", prereqs: ["ilm-ul-mantiq"], books: [] },
      ],
    },
    {
      objectivesUr:
        "حدیث کا پہلا مکمل سال: مشکوٰۃ مکمل مع مرقاۃ اور موطأین کے منتخب ابواب، اصولِ حدیث کی بنیاد اور اصولِ تفسیر مکمل۔",
      revisionUnitsUr: REVISION_UNITS("احادیث کے نصابی مجموعوں کا مراجعہ"),
      examinationsUr: EXAM_INTERNAL("متونِ حدیث کی زبانی قرأت و ترجمہ") + " " + EXAM_ANNUAL("حدیث، اصولِ حدیث، تفسیر، اصولِ تفسیر و تحقیق کے پانچ کاغذات"),
      completionCriteriaUr: COMPLETION("تمام مضامین میں کم از کم ۵۰٪، حدیث میں کم از کم ۵۵٪۔"),
      totalLearningHours: 540,
      subjects: [
        { slug: "hadith", objectivesUr: "مشکوٰۃ المصابیح مکمل + موطأ امام مالک و امام محمد کے منتخب ابواب۔", hours: 140, assessmentUr: "ترجمہ، تشریح و حوالہ۔", prereqs: ["hanafi-fiqh"], books: [{ slug: "mishkat-al-masabih", scopeUr: "مکمل نصابی ابواب" }, { slug: "muwatta-malik", scopeUr: "منتخب ابواب" }, { slug: "muwatta-muhammad", scopeUr: "منتخب ابواب" }, { slug: "al-mirqat", scopeUr: "منتخب مباحث" }] },
        { slug: "usul-ul-hadith", objectivesUr: "اصولِ حدیث کی مکمل بنیاد: اصطلاحات و اسناد۔", hours: 100, assessmentUr: "اصطلاحات و اسناد کا تجزیہ۔", prereqs: ["hadith"], books: [] },
        { slug: "tafsir", objectivesUr: "نور العرفان سے منتخب سورتوں کی تفصیلی وضاحت۔", hours: 110, assessmentUr: "تفسیری وضاحت۔", prereqs: ["tafsir"], books: [{ slug: "noor-ul-irfan", scopeUr: "منتخب سورتیں" }] },
        { slug: "usul-ul-tafsir", objectivesUr: "الفوز الکبیر مکمل — اصولِ تفسیر کی مکمل تربیت۔", hours: 100, assessmentUr: "اصولی سوالات۔", prereqs: ["tafsir"], books: [{ slug: "al-fawz-al-kabir", scopeUr: "مکمل کتاب" }] },
        { slug: "research-methodology", objectivesUr: "تحقیقی منہج کا آغاز: ماخذ و حوالہ نگاری۔", hours: 90, assessmentUr: "تحریری مشقیں۔", prereqs: ["ilm-ul-mantiq"], books: [] },
      ],
    },
    {
      objectivesUr:
        "دورۂ حدیث کا مکمل سال: صحاح و سنن کا تفصیلی دورہ، شرح معانی الآثار کے منتخب مباحث سے اصول کی تکمیل اور تحقیقی مقالہ۔",
      revisionUnitsUr: REVISION_UNITS("دورۂ حدیث کے مجموعی مراجعے"),
      examinationsUr: EXAM_INTERNAL("متونِ حدیث کی باقاعدہ زبانی سماعتی جانچ") + " " + EXAM_ANNUAL("دورۂ حدیث کے متعدد کاغذات (بخاری، مسلم، سننِ اربعہ) + تحقیقی مقالہ"),
      completionCriteriaUr: COMPLETION("دورۂ حدیث کے تمام کاغذات میں کم از کم ۵۵٪ + تحقیقی مقالہ کی قبولیت۔"),
      totalLearningHours: 600,
      subjects: [
        { slug: "hadith", objectivesUr: "مکمل دورۂ حدیث: صحیح بخاری، صحیح مسلم اور سننِ اربعہ کے نصابی ابواب — سماعتی دورہ۔", hours: 320, assessmentUr: "متعدد کاغذات + زبانی سماعتی جانچ۔", prereqs: ["hadith"], books: [{ slug: "sahih-bukhari", scopeUr: "نصابی ابواب (مکمل دورہ)" }, { slug: "sahih-muslim", scopeUr: "نصابی ابواب (مکمل دورہ)" }, { slug: "sunan-abu-dawud", scopeUr: "نصابی ابواب (دورہ)" }, { slug: "jami-tirmidhi", scopeUr: "نصابی ابواب (دورہ)" }, { slug: "sunan-nasai", scopeUr: "نصابی ابواب (دورہ)" }, { slug: "sunan-ibn-majah", scopeUr: "نصابی ابواب (دورہ)" }] },
        { slug: "usul-ul-hadith", objectivesUr: "شرح معانی الآثار کے منتخب مباحث — اصولِ حدیث کی تکمیل۔", hours: 100, assessmentUr: "تحریری کاغذ۔", prereqs: ["usul-ul-hadith"], books: [{ slug: "sharh-maani-al-athar", scopeUr: "منتخب مباحث" }] },
        { slug: "research-methodology", objectivesUr: "تحقیقی مقالہ: علمی تحریر کی مکمل عملی تربیت۔", hours: 100, assessmentUr: "مقالہ کی قبولیت۔", prereqs: ["research-methodology"], books: [] },
        { slug: "tasawwuf-ethics", objectivesUr: "اخلاقِ عالیہ کا اختتامی مطالعہ۔", hours: 80, assessmentUr: "سالانہ کاغذ + عملی رپورٹ۔", prereqs: ["tasawwuf-ethics"], books: [] },
      ],
    },
  ],
};
