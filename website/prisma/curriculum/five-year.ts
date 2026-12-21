import type { ProgrammeSpec } from "./types";
import { EXAM_ANNUAL, EXAM_INTERNAL, REVISION_UNITS, COMPLETION } from "./types";

/**
 * PROGRAMME B — Five-Year Dars-e-Nizami (پانچ سالہ درسِ نظامی).
 * Intensive Academy-designed pathway — every core science of the traditional
 * course at working depth, with the advanced research texts explicitly
 * deferred to further specialization (see depthOfStudyUr).
 */
export const fiveYear: ProgrammeSpec = {
  slug: "five-year",
  entryRequirementsUr:
    "تین سالہ نصاب کی طرح بنیادی تعلیم، مگر تربیتِ شدہ عزم کے ساتھ: روزانہ کم از کم چار سے پانچ گھنٹے مطالعے کی گنجائش اور عربی کی طویل تربیت کا ارادہ۔",
  depthOfStudyUr:
    "تین سالہ نصاب سے نمایاں زیادہ گہرائی: عربی علوم کی مکمل ترتیب (میزان، نحو میر، کافیہ، مقامات)، فقہ میں قانونِ شریعت سے شرح وقایہ اور قدوری تک، اصول میں اصول الشاشی و المنار، منطق میں اساغوجی و شرح تہذیب، بلاغت میں واضحہ و مختصر المعانی، تفسیر میں جلالین مع خزائن العرفان، حدیث میں مشکوٰۃ تک، اصولِ تفسیر میں الفوز الکبیر اور فرائض میں السراجیہ۔ اعلیٰ تحقیقی متون — الہدایہ کی مکمل تفصیل، دورۂ حدیث کی صحاح، رد المحتار، مطول اور تلویح — اس نصاب میں شامل نہیں؛ یہ بعد کے تخصص کی سطح ہے جو نصاب میں واضح درج ہے۔",
  completionRequirementsUr:
    "ہر سال کے تمام سالانہ کاغذات کم از کم ۵۰٪ سے پاس، پانچویں سال میں حدیث و اصولِ تفسیر کے مضمونوں میں کم از کم ۵۵٪، تمام مشقیں اور مراجعہ یونٹ مکمل۔ کامیابی پر اکیڈمی کا پانچ سالہ تکمیلی سرٹیفکیٹ (عالمیت کے مساوی کا دعویٰ نہیں)۔",
  coveredScopeUr:
    "یہ راہِ تعلیم جو کچھ شامل کرتی ہے: میزان الصرف مکمل، نحوِ میر مکمل، الکافیہ منتخب ابواب، مقاماتِ حریری تعارفی مطالعہ نہیں بلکہ منتخب مقامات، قانونِ شریعت (عبادات) + نور الایضاح مکمل + مراقی الفلاح مکمل + مختصر القدوری کے منتخب معاملاتی ابواب + شرح وقایہ منتخب ابواب، عقیدہ طحاویہ مکمل مع عقائد نسفیہ کا تعارف، اصول الشاشی مکمل + المنار منتخب مباحث، اساغوجی مکمل، بلاغت واضحہ مکمل + مختصر المعانی منتخب مباحث، تفسیر جلالین مکمل مع خزائن العرفان و نور العرفان منتخب، الفوز الکبیر مکمل، السراجیہ بنیادی ابواب، اربعین نوویہ نہیں بلکہ مشکوٰۃ المصابیح کے منتخب نصابی ابواب مع مرقاۃ کے منتخب مباحث اور تجوید کی مکمل عملی تربیت۔",
  notCoveredUr:
    "یہ راہِ تعلیم جو کچھ شامل نہیں کرتی: الہدایہ اور رد المحتار جیسے تفصیلی فقہی متون؛ فتاویٰ رضویہ و بہار شریعت کا جامع مطالعہ؛ موطأ امام مالک و امام محمد؛ صحیح بخاری، صحیح مسلم اور سننِ اربعہ کا مکمل دورۂ حدیث؛ شرح معانی الآثار اور شرح نخبۃ الفکر جیسے اصولی تفصیلی متون؛ مطول، تلخیص المفتاح کا مکمل سلسلہ، تلویح، حسامی و سلم العلوم؛ مناظرہ فن جدیدہ اور تحقیقی مقالہ نویسی کی باقاعدہ تربیت۔ یہ اعلیٰ تحقیقی متون بعد کے تخصص کی سطح ہیں جو اس نصاب میں واضح طور پر شامل نہیں۔",
  years: [
    {
      objectivesUr:
        "عربی کی پکی بنیاد: میزان الصرف اور نحوِ میر کی مکمل ابتدائی تربیت، فارسی کا تمہیدی مطالعہ اور تجوید کی باقاعدہ عملی تربیت۔",
      revisionUnitsUr: REVISION_UNITS("صرفی جداول اور نحوی قواعد کی روزانہ مشق"),
      examinationsUr:
        EXAM_INTERNAL("نصف سالہ عربی جانچ اور تجوید کی عملی قرأت") + " " +
        EXAM_ANNUAL("عربی، صرف، نحو، فارسی و تجوید کے پانچ کاغذات"),
      completionCriteriaUr: COMPLETION("تمام کاغذات میں کم از کم ۵۰٪ + تجوید کی عملی جانچ میں تسلی۔"),
      totalLearningHours: 520,
      subjects: [
        { slug: "arabic-language", objectivesUr: "عربی الفاظ کا وسیع ذخیرہ، جملہ سازی اور ابتدائی محادثہ — سبقِ متن کی مدد کے لیے۔", hours: 110, assessmentUr: "ماہانہ ترجمہ و محادثہ کی جانچ۔", books: [] },
        { slug: "ilm-us-sarf", objectivesUr: "میزان الصرف مکمل: تمام صرفی جداول، اوزان اور اشتقاق پر گرفت۔", hours: 110, assessmentUr: "صرفی جداول کی زبانی و تحریری جانچ۔", books: [{ slug: "mizan-as-sarf", scopeUr: "مکمل کتاب" }] },
        { slug: "ilm-un-nahw", objectivesUr: "نحوِ میر کا پہلا مرحلہ: اعراب، اجزائے جملہ اور بنیادی قواعد۔", hours: 110, assessmentUr: "اعراب کی مشقیں + نصف سالہ جانچ۔", books: [{ slug: "nahw-mir", scopeUr: "پہلا نصف" }] },
        { slug: "persian", objectivesUr: "فارسی کی تمہید: حروف، سادہ جملے اور ابتدائی مطالعہ — بعد کے متون کے لیے۔", hours: 80, assessmentUr: "سالانہ کاغذ۔", books: [] },
        { slug: "quran-tajweed", objectivesUr: "تجوید کے احکام کی مکمل عملی تربیت — باقاعدہ قرأت۔", hours: 110, assessmentUr: "عملی قرأت کی زبانی جانچ۔", books: [] },
      ],
    },
    {
      objectivesUr:
        "نحو کی تکمیل (نحوِ میر مکمل + کافیہ کا آغاز)، فقہ کا باقاعدہ آغاز (قانونِ شریعت + نور الایضاح) اور عقائد میں طحاویہ و نسفیہ کا آغاز۔",
      revisionUnitsUr: REVISION_UNITS("پہلے سال کے صرف و نحو کا مراجعہ + فقہی احکام کی مشق"),
      examinationsUr:
        EXAM_INTERNAL("فقہی مسائل کی وضاحت پر مبنی امتحانات") + " " +
        EXAM_ANNUAL("صرف، نحو، ادب، فقہ و عقائد کے پانچ کاغذات"),
      completionCriteriaUr: COMPLETION("تمام مضامین میں کم از کم ۵۰٪، فقہ میں عملی مسائل کی صحیح وضاحت۔"),
      totalLearningHours: 520,
      subjects: [
        { slug: "ilm-us-sarf", objectivesUr: "صرف کا تطبیقی مرحلہ: مزید و ثلاثی مزید کے جداول اور صرفی تحلیل کی مشق۔", hours: 80, assessmentUr: "صرفی تحلیل کی جانچ۔", prereqs: ["ilm-us-sarf"], books: [{ slug: "mizan-as-sarf", scopeUr: "مراجعہ و اضافی جداول" }] },
        { slug: "ilm-un-nahw", objectivesUr: "نحوِ میر کی تکمیل + کافیہ کے ابتدائی ابواب۔", hours: 100, assessmentUr: "اعراب و انشاء کی جانچ۔", prereqs: ["ilm-un-nahw"], books: [{ slug: "nahw-mir", scopeUr: "دوسرا نصف (مکمل کتاب کی تکمیل)" }] },
        { slug: "arabic-literature", objectivesUr: "عربی نثر کے آسان نصابی نمونے — فہمِ متن کی مشق۔", hours: 80, assessmentUr: "متن کا ترجمہ و تشریح۔", prereqs: ["ilm-un-nahw"], books: [] },
        { slug: "hanafi-fiqh", objectivesUr: "عبادات کا مکمل باب: طہارت تا حج کے احکام قانونِ شریعت اور نور الایضاح سے۔", hours: 140, assessmentUr: "مسائل کی وضاحت + عملی حالتوں کا امتحان۔", books: [{ slug: "qanoon-e-shariat", scopeUr: "عبادات کا حصہ" }, { slug: "noor-ul-idah", scopeUr: "مکمل کتاب" }] },
        { slug: "aqeedah-kalam", objectivesUr: "عقائد کی بنیاد: عقیدہ طحاویہ مکمل + عقائد نسفیہ کا تعارف۔", hours: 120, assessmentUr: "عقائد کے سوالات و جواب۔", books: [{ slug: "aqeedah-tahawiyyah", scopeUr: "مکمل متن" }, { slug: "aqaid-nasafiyyah", scopeUr: "تعارفی مطالعہ" }] },
      ],
    },
    {
      objectivesUr:
        "فقہ میں مراقی اور قدوری کا آغاز، منطق کا باقاعدہ آغاز (اساغوجی)، نحو میں کافیہ کی تکمیل اور تحریری عربی کی تربیت۔",
      revisionUnitsUr: REVISION_UNITS("منطقی اصطلاحات اور فقہی ابواب کا مراجعہ"),
      examinationsUr:
        EXAM_INTERNAL("منطق و انشاء کی تحریری جانچ") + " " +
        EXAM_ANNUAL("فقہ، منطق، نحو، سیرت، تاریخ و انشاء کے چھ کاغذات"),
      completionCriteriaUr: COMPLETION("تمام مضامین میں کم از کم ۵۰٪، منطق میں استدلال کی درست مشق۔"),
      totalLearningHours: 540,
      subjects: [
        { slug: "hanafi-fiqh", objectivesUr: "معاملات کا آغاز: مراقی الفلاح + مختصر القدوری کے ابتدائی ابواب۔", hours: 130, assessmentUr: "فقہی مسائل کی جانچ۔", prereqs: ["hanafi-fiqh"], books: [{ slug: "maraqi-al-falah", scopeUr: "مکمل کتاب" }, { slug: "mukhtasar-al-quduri", scopeUr: "ابتدائی ابواب" }] },
        { slug: "ilm-ul-mantiq", objectivesUr: "منطق کی ابتداء: تصورات و تصدیقات، حد و قیاس — اساغوجی سے۔", hours: 90, assessmentUr: "اصطلاحات و استدلال کی جانچ۔", prereqs: ["ilm-un-nahw"], books: [{ slug: "isaghuji", scopeUr: "مکمل کتاب مع وضاحت" }] },
        { slug: "ilm-un-nahw", objectivesUr: "کافیہ کی تکمیل: نحو کا متوسط مرحلہ مکمل۔", hours: 90, assessmentUr: "اعراب و نحوی تحلیل۔", prereqs: ["ilm-un-nahw"], books: [{ slug: "al-kafiya", scopeUr: "بقیہ منتخب ابواب" }] },
        { slug: "seerah", objectivesUr: "سیرتِ طیبہ کا تفصیلی مطالعہ: مکی و مدنی دونوں ادوار۔", hours: 90, assessmentUr: "سالانہ کاغذ۔", books: [{ slug: "sirat-e-halabiyya", scopeUr: "منتخب ابواب" }] },
        { slug: "islamic-history", objectivesUr: "خلافتِ راشدہ اور تاریخی ادوار کا تفصیلی جائزہ۔", hours: 60, assessmentUr: "سالانہ کاغذ۔", books: [] },
        { slug: "arabic-composition", objectivesUr: "عربی انشاء: خط، مضمون اور سادہ تحریر کی عملی تربیت۔", hours: 80, assessmentUr: "تحریری مشقوں کا مکمل فولیو۔", prereqs: ["arabic-language"], books: [] },
      ],
    },
    {
      objectivesUr:
        "فقہ میں شرح وقایہ اور اصول کا باقاعدہ آغاز (اصول الشاشی + المنار)، بلاغت کا مکمل نصابی مرحلہ اور تفسیر جلالین کی مکمل تکمیل۔",
      revisionUnitsUr: REVISION_UNITS("اصولی و بلاغتی اصطلاحات کا مراجعہ + تفسیری مواد کا اعادہ"),
      examinationsUr:
        EXAM_INTERNAL("تفسیر و اصول کے متون کی زبانی قرأت و ترجمہ") + " " +
        EXAM_ANNUAL("فقہ، اصول، بلاغت، تفسیر و اخلاق کے پانچ کاغذات"),
      completionCriteriaUr: COMPLETION("تمام مضامین میں کم از کم ۵۰٪، تفسیر میں منتخب آیات کی وضاحت۔"),
      totalLearningHours: 520,
      subjects: [
        { slug: "hanafi-fiqh", objectivesUr: "فقہ کا اعلیٰ متوسط مرحلہ: قدوری جاری + شرح وقایہ کے منتخب ابواب۔", hours: 110, assessmentUr: "فقہی مسائل کی جانچ۔", prereqs: ["hanafi-fiqh"], books: [{ slug: "mukhtasar-al-quduri", scopeUr: "بقیہ منتخب ابواب" }, { slug: "sharh-al-waqaya", scopeUr: "منتخب ابواب" }] },
        { slug: "usul-ul-fiqh", objectivesUr: "اصولِ فقہ کی مکمل بنیاد: ادلہ و مجتہد و مقلد — اصول الشاشی + المنار کا تعارفی حصہ۔", hours: 100, assessmentUr: "اصولی اصطلاحات کی جانچ۔", prereqs: ["hanafi-fiqh"], books: [{ slug: "usul-al-shashi", scopeUr: "مکمل کتاب" }, { slug: "al-manar", scopeUr: "منتخب مباحث" }] },
        { slug: "ilm-ul-balagha", objectivesUr: "بلاغت کا مکمل نصابی مرحلہ: معانی، بیان، بدیع — واضحہ + مختصر المعانی کے منتخب مباحث۔", hours: 100, assessmentUr: "مثالوں کی تحلیل کی جانچ۔", prereqs: ["ilm-un-nahw"], books: [{ slug: "balagha-wadihah", scopeUr: "مکمل کتاب" }, { slug: "mukhtasar-al-maani", scopeUr: "منتخب مباحث" }] },
        { slug: "tafsir", objectivesUr: "تفسیر جلالین مکمل + خزائن العرفان کے منتخب ابواب سے تفسیری فہم۔", hours: 120, assessmentUr: "منتخب آیات کی تفسیری وضاحت۔", prereqs: ["ilm-un-nahw"], books: [{ slug: "tafsir-al-jalalayn", scopeUr: "مکمل کتاب" }, { slug: "khazain-ul-irfan", scopeUr: "منتخب ابواب" }] },
        { slug: "tasawwuf-ethics", objectivesUr: "تصوف و اخلاق کا نصابی مطالعہ: تزکیہ، احسان اور معاملاتی اخلاق۔", hours: 90, assessmentUr: "سالانہ کاغذ + عملی رپورٹ۔", books: [] },
      ],
    },
    {
      objectivesUr:
        "حدیث کا مرکزی سال: مشکوٰۃ المصابیح مع مرقاۃ کے منتخب مباحث، اصولِ حدیث و اصولِ تفسیر کی بنیاد اور فرائض و مناظرہ کا تعارفی نصاب۔",
      revisionUnitsUr: REVISION_UNITS("احادیثِ نصابیہ کا مجموعی مراجعہ + اصطلاحاتِ حدیث کا اعادہ"),
      examinationsUr:
        EXAM_INTERNAL("احادیث کی زبانی قرأت و ترجمہ + اسناد کی وضاحت") + " " +
        EXAM_ANNUAL("حدیث، اصولِ حدیث، تفسیر، اصولِ تفسیر، فرائض و مناظرہ کے چھ کاغذات"),
      completionCriteriaUr: COMPLETION(
        "تمام مضامین میں کم از کم ۵۰٪، حدیث و اصولِ تفسیر میں کم از کم ۵۵٪، پانچ سال کا مجموعی جائزہ۔",
      ),
      totalLearningHours: 540,
      subjects: [
        { slug: "hadith", objectivesUr: "مشکوٰۃ المصابیح کے نصابی ابواب مع مرقاۃ المفاتیح کے منتخب مباحث۔", hours: 140, assessmentUr: "احادیث کا ترجمہ، تشریح اور حوالہ۔", prereqs: ["hanafi-fiqh"], books: [{ slug: "mishkat-al-masabih", scopeUr: "نصابی ابواب" }, { slug: "al-mirqat", scopeUr: "منتخب مباحث" }] },
        { slug: "usul-ul-hadith", objectivesUr: "اصولِ حدیث کی بنیاد: صحیح، حسن، ضعیف اور اصطلاحاتِ حدیث۔", hours: 90, assessmentUr: "اصطلاحات کی جانچ + اسناد کا تجزیہ۔", prereqs: ["hadith"], books: [] },
        { slug: "tafsir", objectivesUr: "تفسیر کا دوسرا مرحلہ: نور العرفان سے منتخب سورتوں کی تفصیلی وضاحت۔", hours: 110, assessmentUr: "تفسیری وضاحت کی جانچ۔", prereqs: ["tafsir"], books: [{ slug: "noor-ul-irfan", scopeUr: "منتخب سورتیں" }] },
        { slug: "usul-ul-tafsir", objectivesUr: "اصولِ تفسیر کی بنیاد: الفوز الکبیر مکمل — تفسیری منہج کی تربیت۔", hours: 90, assessmentUr: "اصولی سوالات کی جانچ۔", prereqs: ["tafsir"], books: [{ slug: "al-fawz-al-kabir", scopeUr: "مکمل کتاب" }] },
        { slug: "faraid", objectivesUr: "علمِ فرائض کا تعارفی نصاب: السراجیہ کے بنیادی قواعد۔", hours: 60, assessmentUr: "میراثی مسائل کی جانچ۔", prereqs: ["hanafi-fiqh"], books: [{ slug: "al-sirajiyya", scopeUr: "بنیادی ابواب" }] },
        { slug: "munazara", objectivesUr: "مناظرہ کے آداب و منہج کی عملی تمہید۔", hours: 50, assessmentUr: "عملی مکالمے کی جانچ۔", prereqs: ["ilm-ul-mantiq"], books: [] },
      ],
    },
  ],
};
