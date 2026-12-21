import type { ProgrammeSpec } from "./types";
import { EXAM_ANNUAL, EXAM_INTERNAL, REVISION_UNITS, COMPLETION } from "./types";

/**
 * PROGRAMME A — Three-Year Dars-e-Nizami (تین سالہ درسِ نظامی).
 * Academy-designed condensed pathway: foundational Arabic and Islamic
 * sciences → selected intermediate texts → advanced introductory studies.
 * This is NOT an Alimiyyah equivalent — the depth statement says so.
 */
export const threeYear: ProgrammeSpec = {
  slug: "three-year",
  entryRequirementsUr:
    "بنیادی اردو مطالعہ روانی، قرآنِ کریم کی ناظرہ قرأت کی ابتدائی مہارت اور روزانہ کم از کم تین گھنٹے مطالعے کی گنجائش۔",
  depthOfStudyUr:
    "بنیادی عربی علوم (صرف و نحو) کی مکمل تمہید، فقہِ حنفی میں نور الایضاح اور مختصر القدوری کے منتخب ابواب، عقائد میں عقیدہ طحاویہ، اصول میں اصول الشاشی، تفسیر و حدیث کا تعارفی مطالعہ۔ اعلیٰ متون (الہدایہ، دورۂ حدیث، رد المحتار، مطول و تلویح) شامل نہیں — یہ نصاب روایتی عالمیت کا متبادل یا مساوی نہیں، بلکہ منظم بنیادی تیاری ہے۔",
  completionRequirementsUr:
    "ہر سال کے تمام مضامین کا سالانہ امتحان کم از کم ۵۰٪ نمبروں سے پاس، ہر سبق کی مشقیں مکمل، اور تیسرے سال کے اختتام پر مجموعی جائزہ۔ کامیابی پر اکیڈمی کا تین سالہ تکمیلی سرٹیفکیٹ (عالمیت کا دعویٰ نہیں)۔",
  coveredScopeUr:
    "یہ راہِ تعلیم جو کچھ شامل کرتی ہے: میزان الصرف مکمل، نحوِ میر کے بنیادی منتخب ابواب، الکافیہ کے منتخب ابواب، فقہِ حنفی میں قانونِ شریعت (طہارت تا نماز) اور نور الایضاح کے منتخب ابواب، مختصر القدوری کے منتخب ابوابِ بیوع و نکاح، عقیدہ طحاویہ مکمل متن، اصول الشاشی مکمل، تفسیر جلالین کی منتخب سورتیں مع کنز الایمان کا ترجمہ، اربعین نوویہ مکمل متن، البلاغۃ الواضحہ کے منتخب مباحث، تجوید کی عملی تربیت اور سیرت و تاریخ کا تعارفی مطالعہ۔",
  notCoveredUr:
    "یہ راہِ تعلیم جو کچھ شامل نہیں کرتی (مقررہ بجا طور پر): الہدایہ، فتاویٰ عالمگیری، رد المحتار و فتاویٰ رضویہ جیسے تفصیلی فقہی متون؛ میراقی و شرح وقایہ کا مکمل سلسلہ؛ موطأین و مشکوٰۃ المصابیح جیسے تفصیلی حدیثی متون؛ صحاح و سنن کا دورۂ حدیث؛ شرح عقائد نسفیہ و مطول و تلویح و حسامی و سلم العلوم جیسے اعلیٰ متون؛ مقاماتِ حریری، فارسی اور تحقیقی منہج کی باقاعدہ تربیت۔ لہٰذا یہ نصاب روایتی عالمیت (درسِ نظامی مکمل) کا متبادل یا مساوی نہیں — اس کی حیثیت منظم بنیادی تیاری کی ہے اور سند بھی یہی کہاتی ہے۔",
  years: [
    {
      objectivesUr:
        "عربی زبان کی بنیادی تربیت: صرف و نحو کے ابتدائی قواعد کا فہم، قرآنی قرأت کی درستی اور دینی تاریخ کا عمومی تعارف۔ سال کے آخر تک طالبِ علم سادہ عربی جملے پڑھ اور سمجھ سکے۔",
      revisionUnitsUr: REVISION_UNITS("صرفی جداول اور نحوی قواعد کی بار بار مشق"),
      examinationsUr:
        EXAM_INTERNAL("نصف سالہ اصطلاحاتی جانچ اور صرفی جداول کی زبانی جانچ") + " " +
        EXAM_ANNUAL("عربی، صرف، نحو، تجوید و تاریخ کے چار کاغذات"),
      completionCriteriaUr: COMPLETION(
        "تمام سالانہ کاغذات میں کم از کم ۵۰٪ اور تجوید کی عملی جانچ میں تسلی بخش قرأت۔",
      ),
      totalLearningHours: 460,
      subjects: [
        {
          slug: "arabic-language",
          objectivesUr: "عربی ذخیرۂ الفاظ، سادہ جملوں کی ساخت اور بنیادی محادثہ — سبق کے عربی متن کو سہارے کے بغیر پڑھنے کی صلاحیت۔",
          hours: 100,
          assessmentUr: "مہینہ وار ترجمہ و اعراب کی جانچ + سالانہ تحریری کاغذ۔",
          books: [],
        },
        {
          slug: "ilm-us-sarf",
          objectivesUr: "میزان الصرف کی تکمیل سے تصریفِ افعال، اوزان اور ثلاثی مجرد کے قواعد پر مکمل گرفت۔",
          hours: 110,
          assessmentUr: "صرفی جداول کی زبانی و تحریری جانچ + سالانہ کاغذ۔",
          books: [{ slug: "mizan-as-sarf", scopeUr: "مکمل کتاب" }],
        },
        {
          slug: "ilm-un-nahw",
          objectivesUr: "نحوِ میر کے بنیادی ابواب سے اعراب، جملے کے اجزا اور بابِ إضافة و توابع کا فہم۔",
          hours: 110,
          assessmentUr: "اعراب کی مشقوں کی جانچ + سالانہ کاغذ۔",
          books: [{ slug: "nahw-mir", scopeUr: "منتخب ابواب (بنیادی نحو)" }],
        },
        {
          slug: "quran-tajweed",
          objectivesUr: "تجوید کے احکام (مخارج، صفات، مدود، غنّہ) کے علمی و عملی اطلاق سے درست قرأت۔",
          hours: 80,
          assessmentUr: "عملی قرأت کی زبانی جانچ + احکامِ تجوید کا تحریری کاغذ۔",
          books: [],
        },
        {
          slug: "islamic-history",
          objectivesUr: "نبوی عہد، خلفائے راشدین اور اموی و عباسی ادوار کا اصولی تعارف۔",
          hours: 60,
          assessmentUr: "سالانہ تحریری کاغذ۔",
          books: [],
        },
      ],
    },
    {
      objectivesUr:
        "صرف و نحو کا انتقال اعلیٰ بنیادی سطح پر (کافیہ کے منتخب ابواب)، فقہِ حنفی کا آغاز (نور الایضاح)، عقائد کی بنیاد (عقیدہ طحاویہ) اور سیرت و ادب کا تعارفی مطالعہ۔",
      revisionUnitsUr: REVISION_UNITS("پہلے سال کے صرف و نحو کا مراجعہ + نئے فقہی ابواب کی مشق"),
      examinationsUr:
        EXAM_INTERNAL("فقہی مسائل کے زبانی امتحانات") + " " +
        EXAM_ANNUAL("صرف، نحو، فقہ، عقائد، ادب و سیرت کے چھ کاغذات"),
      completionCriteriaUr: COMPLETION(
        "تمام مضامین میں کم از کم ۵۰٪، فقہ کے عملی سوالات (طہارت و نماز) کی صحیح وضاحت۔",
      ),
      totalLearningHours: 500,
      subjects: [
        {
          slug: "ilm-us-sarf",
          objectivesUr: "پہلے سال کے صرفی قواعد کا اطلاق: مزید و اوزان، ثلاثی مزید اور جامد و مشتق کی مشق۔",
          hours: 60,
          assessmentUr: "صرفی اشتقاق کی جانچ + سالانہ کاغذ۔",
          prereqs: ["ilm-us-sarf"],
          books: [{ slug: "mizan-as-sarf", scopeUr: "مراجعہ و تطبیقی مشقیں" }],
        },
        {
          slug: "ilm-un-nahw",
          objectivesUr: "نحو کا متوسط مرحلہ: الکافیہ کے منتخب ابواب سے ساخت کی گہری سمجھ۔",
          hours: 110,
          assessmentUr: "اعراب و انشاء کی جانچ + سالانہ کاغذ۔",
          prereqs: ["ilm-un-nahw"],
          books: [{ slug: "al-kafiya", scopeUr: "منتخب ابواب" }],
        },
        {
          slug: "hanafi-fiqh",
          objectivesUr: "فقہِ حنفی کا عملی آغاز: طہارت، نماز، روزہ کے احکام قانونِ شریعت اور نور الایضاح سے۔",
          hours: 120,
          assessmentUr: "مسائل کی وضاحت + عملی سوالوں کی جانچ۔",
          books: [
            { slug: "qanoon-e-shariat", scopeUr: "منتخب ابواب (طہارت تا نماز)" },
            { slug: "noor-ul-idah", scopeUr: "منتخب ابواب" },
          ],
        },
        {
          slug: "aqeedah-kalam",
          objectivesUr: "اہلِ سنت وجماعت کے بنیادی عقائد عقیدہ طحاویہ سے واضح الفاظ میں۔",
          hours: 90,
          assessmentUr: "عقائد کے سوالات و جواب + سالانہ کاغذ۔",
          books: [{ slug: "aqeedah-tahawiyyah", scopeUr: "مکمل متن مع اردو وضاحت" }],
        },
        {
          slug: "arabic-literature",
          objectivesUr: "سادہ کلاسیکی عربی نثر و نظم کے نمونے — ترجمہ و فہم کی مشق۔",
          hours: 60,
          assessmentUr: "متن کا ترجمہ و تشریح۔",
          prereqs: ["ilm-un-nahw"],
          books: [],
        },
        {
          slug: "seerah",
          objectivesUr: "سیرتِ طیبہ کے اہم مراحل کا تعارفی مطالعہ۔",
          hours: 60,
          assessmentUr: "سالانہ کاغذ۔",
          books: [{ slug: "sirat-e-halabiyya", scopeUr: "تعارفی منتخب مضامین" }],
        },
      ],
    },
    {
      objectivesUr:
        "اعلیٰ تمہیدی مطالعہ: فقہ میں مختصر القدوری کے منتخب ابواب، اصولِ فقہ کی بنیاد (اصول الشاشی)، تفسیر و حدیث کا باقاعدہ تعارف اور بلاغت کی ابتدائی تربیت۔",
      revisionUnitsUr: REVISION_UNITS("فقہی و حدیثی اصطلاحات کا مجموعی مراجعہ"),
      examinationsUr:
        EXAM_INTERNAL("تفسیری و حدیثی متون کی زبانی قرأت و ترجمہ") + " " +
        EXAM_ANNUAL("فقہ، اصول، تفسیر، حدیث، بلاغت و اخلاق کے چھ کاغذات"),
      completionCriteriaUr: COMPLETION(
        "تمام مضامین میں کم از کم ۵۰٪ + تیسرے سال کا مجموعی جائزہ (شفاہی و تحریری)۔",
      ),
      totalLearningHours: 490,
      subjects: [
        {
          slug: "hanafi-fiqh",
          objectivesUr: "معاملات کے منتخب احکام: مختصر القدوری کے ابوابِ بیوع و نکاح کا تمہیدی فہم۔",
          hours: 110,
          assessmentUr: "فقہی مسائل کی وضاحت + سالانہ کاغذ۔",
          prereqs: ["hanafi-fiqh"],
          books: [{ slug: "mukhtasar-al-quduri", scopeUr: "منتخب ابواب" }],
        },
        {
          slug: "usul-ul-fiqh",
          objectivesUr: "اصولِ فقہ کی بنیاد: ادلہ، اجتہاد و تقلید کے مباحث اصول الشاشی سے۔",
          hours: 90,
          assessmentUr: "اصطلاحات اصولیہ کی جانچ + سالانہ کاغذ۔",
          prereqs: ["hanafi-fiqh"],
          books: [{ slug: "usul-al-shashi", scopeUr: "مکمل کتاب" }],
        },
        {
          slug: "tafsir",
          objectivesUr: "تفسیر کا تعارفی مطالعہ: منتخب سورتوں کا تفسیر جلالین اور کنز الایمان کے ترجمے سے۔",
          hours: 80,
          assessmentUr: "منتخب آیات کی تفسیری وضاحت۔",
          prereqs: ["ilm-un-nahw"],
          books: [
            { slug: "tafsir-al-jalalayn", scopeUr: "منتخب سورتیں" },
            { slug: "kanz-ul-iman", scopeUr: "ترجمے کے ساتھ مطالعہ" },
          ],
        },
        {
          slug: "hadith",
          objectivesUr: "حدیث کا تعارفی نصاب: اربعین نوویہ مع اردو تشریح اور احادیثِ احکام کے نمونے۔",
          hours: 90,
          assessmentUr: "احادیث کا ترجمہ و تشریح + سالانہ کاغذ۔",
          prereqs: ["ilm-un-nahw"],
          books: [{ slug: "arbaeen-nawawiyyah", scopeUr: "مکمل متن مع تشریح" }],
        },
        {
          slug: "ilm-ul-balagha",
          objectivesUr: "بلاغت کی ابتدائی تربیت: تشبیہ، استعارہ اور مجاز کی بنیادی پہچان۔",
          hours: 60,
          assessmentUr: "مثالوں کی وضاحت + سالانہ کاغذ۔",
          prereqs: ["ilm-un-nahw"],
          books: [{ slug: "balagha-wadihah", scopeUr: "منتخب مباحث" }],
        },
        {
          slug: "tasawwuf-ethics",
          objectivesUr: "اخلاقی تربیت: ذکر، شکر، صبر اور معاشرتی اخلاق کے اصولی مباحث۔",
          hours: 60,
          assessmentUr: "سالانہ کاغذ + عملی رپورٹ۔",
          books: [],
        },
      ],
    },
  ],
};
