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
    "ساختی مدت جامعہ اشرفیہ کے شائع شدہ خاکے کے مطابق رکھی گئی ہے: اطفال ایک سال، ابتدائی پانچ سال، ثانوی پانچ سال، عالمیت دو سال اور فضیلت دو سال۔ Years 1–4 میں Nursery اور Primary I/II/III کی ترتیب اکیڈمی کی مرتب کردہ ہے۔ Years 2–4 کے بارہ Primary domains سرکاری summary میں درج subject list سے aligned ہیں، مگر ہر سال کی تقسیم، ساعات، assessment اور کتابیں اکیڈمی کی provisional تجاویز ہیں؛ Years 5–15 کا yearwise mapping مرحلہ وار audit کے منتظر ہے۔",
  completionRequirementsUr:
    "Year 1 میں تکمیل بچے کی انفرادی پیش رفت، استاد کے مشاہدے، زبانی شرکت اور portfolio سے دیکھی جائے گی؛ Nursery کے لیے percentage یا تحریری امتحان مقرر نہیں۔ Years 2–15 کے موجودہ امتحانی معیار اور کامیابی کی شرائط اکیڈمی کے provisional rules ہیں اور مرحلہ وار academic review کے بعد منظور ہوں گی۔",
  coveredScopeUr:
    "ساختی crosswalk: اطفال/Nursery (سال ۱)، ابتدائی/Primary (سال ۲–۶)، ثانوی/Secondary (سال ۷–۱۱)، عالمیت (سال ۱۲–۱۳)، فضیلت (سال ۱۴–۱۵)۔ یہ تقسیم صرف سرکاری صفحے پر شائع شدہ مرحلہ جاتی مدت سے اخذ کی گئی ہے؛ D-15 کے Years 2–15 کے مضامین، کتابوں، editions، ساعات، امتحانات اور prerequisites کی exact yearwise allocation ابھی اکیڈمی کا مجوزہ نقشہ ہے، Ashrafia کی ثابت شدہ تقسیم نہیں۔",
  notCoveredUr:
    "سرکاری summary میں Nursery کے لیے الگ subjects، books، hours، age-band یا exam rubric شائع نہیں؛ اس لیے Year 1 Academy-designed ہے۔ Years 2–4 میں بارہ Primary domains کو تعارفی، ترقی یافتہ اور اطلاقی سطحوں پر Academy mapping کے طور پر رکھا گیا ہے؛ یہ سرکاری yearwise assignment نہیں۔ Years 5–6 کے سابقہ Arabic/Farsi/Sarf/Nahw/Fiqh allocations legacy drafts ہیں اور Primary domains کے مطابق reallocation باقی ہے۔ Hours، books اور assessment کی institutional yearwise verification نہیں ہوئی۔ موجودہ D-15 کو کسی ادارے کے ساتھ مساوی یا منظور شدہ نصاب نہیں کہا جاتا۔ تخصص فی الفقہ/الافتاء یا بعد از فضیلت postgraduate study اس پندرہ سالہ ڈھانچے سے الگ ہے.",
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
        { slug: "diniyat", objectivesUr: "ابتدائی دینیات: اللہ تعالیٰ، ایمان کے بنیادی تصورات، انبیاء، قرآن اور عبادت کے ماحول سے سادہ تعارف؛ فنی علمِ کلام نہیں۔", hours: 80, assessmentUr: "تصویری شناخت، سادہ گفتگو، کہانی اور روزمرہ سرگرمیوں میں شرکت۔", books: [] },
        { slug: "seerah", objectivesUr: "رسول اللہ ﷺ سے تعارف اور ماخذ سے جانچے گئے مختصر واقعات کے ذریعے رحمت، سچائی اور حسنِ سلوک کی مثالیں۔", hours: 70, assessmentUr: "کہانی کا زبانی اعادہ، تصویری ترتیب اور ایک واضح اخلاقی سبق کی شناخت۔", books: [] },
        { slug: "tasawwuf-ethics", objectivesUr: "Nursery سطح کے آداب و اخلاق: سلام، احترام، صفائی، نرم گفتگو، تعاون، ذمہ داری اور محفوظ طریقے سے مدد مانگنا؛ روحانی درجے کی جانچ نہیں۔", hours: 100, assessmentUr: "قابلِ مشاہدہ عادات، teacher feedback اور بچے کے portfolio کا جائزہ۔", books: [] },
      ],
    },
    {
      objectivesUr:
        "ابتدائی/Primary کا پہلا سال (سال ۲): جامعہ اشرفیہ کی published Primary scope کے بارہ مضامین کا تعارفی مطالعہ؛ یہ subject-level alignment ہے، official Year 2 book allocation نہیں۔",
      revisionUnitsUr: REVISION_UNITS("قرآن، دینیات، زبانوں، حساب، سائنس اور معاشرتی مشاہدات کے مختصر اعادے"),
      examinationsUr: "اکیڈمی کا مجوزہ assessment: ہر مضمون میں formative جائزہ، term review، زبانی مطالعہ، بنیادی تحریر، عددی مشق اور portfolio؛ سرکاری summary کسی مقررہ paper count یا percentage کو بیان نہیں کرتی۔",
      completionCriteriaUr: "سال کی تکمیل: بارہ Primary subject areas میں grade-appropriate بنیادی پیش رفت کے شواہد، learner portfolio اور استاد کی نظرِ ثانی؛ 390 اوقات provisional ہیں اور کوئی Ashrafia pass threshold فرض نہیں کیا گیا۔",
      totalLearningHours: 390,
      subjects: [
        { slug: "quran-tajweed", objectivesUr: "ناظرہ قرأت، قرآن سے تعلق، بنیادی قواعد کا عملی اطلاق اور انفرادی reading progression۔", hours: 80, assessmentUr: "oral recitation sample، سبق کی روانی، اصلاح کے بعد تکرار اور portfolio۔", prereqs: ["quran-tajweed"], books: [] },
        { slug: "diniyat", objectivesUr: "اللہ تعالیٰ، ایمان، نبوت، قرآن، عبادت اور اسلامی زندگی کے بنیادی تصورات؛ فنی علمِ کلام یا تفصیلی فقہی متن نہیں۔", hours: 35, assessmentUr: "زبانی سوال و جواب، تصویری شناخت، مختصر خلاصہ اور روزمرہ مثالیں۔", prereqs: ["diniyat"], books: [] },
        { slug: "tasawwuf-ethics", objectivesUr: "اخلاق: سچائی، امانت، احترام، ہمدردی، ذمہ داری اور تعاون کی قابلِ مشاہدہ تربیت؛ باطنی مرتبے کی جانچ نہیں۔", hours: 25, assessmentUr: "عملی مشاہدہ، classroom scenarios اور reflective portfolio۔", prereqs: ["tasawwuf-ethics"], books: [] },
        { slug: "social-studies", objectivesUr: "معاشرت: خاندان، مدرسہ، محلہ، خدمت، باہمی حقوق اور مشترک جگہوں کی ذمہ داریاں۔", hours: 25, assessmentUr: "زبانی گفتگو، مقامی نقشہ/تصویری چارٹ اور group activity۔", books: [] },
        { slug: "urdu-language", objectivesUr: "اردو سماعت، گفتگو، ابتدائی مطالعہ، فہم اور رہنمائی میں سادہ تحریر۔", hours: 40, assessmentUr: "reading sample، گفتگو، مختصر عبارت فہمی اور writing portfolio۔", books: [] },
        { slug: "hindi-language", objectivesUr: "ہندی زبان اور دیوناگری رسم الخط، بنیادی آوازیں، مانوس الفاظ اور ابتدائی جملے۔", hours: 20, assessmentUr: "حروف/الفاظ کی شناخت، listening response اور مختصر reading/writing sample۔", books: [] },
        { slug: "science", objectivesUr: "جاندار/بے جان، پودے، جانور، انسانی جسم، صحت، پانی، ہوا اور موسمی مشاہدہ۔", hours: 30, assessmentUr: "مشاہداتی worksheet، درجہ بندی، زبانی وضاحت اور محفوظ عملی سرگرمی۔", books: [] },
        { slug: "mathematics", objectivesUr: "عدد شناسی، ترتیب، مقامی قدر، ابتدائی جمع/تفریق، اشکال، پیمائش اور وقت۔", hours: 45, assessmentUr: "concrete problem-solving، written practice، oral explanation اور activity portfolio۔", books: [] },
        { slug: "geography", objectivesUr: "گھر، مدرسہ، محلہ، سمتیں، آسان نقشے، قدرتی و تعمیر شدہ ماحول۔", hours: 20, assessmentUr: "سادہ نقشہ، مقام/علامت کی شناخت اور مقامی ماحول کی وضاحت۔", books: [] },
        { slug: "urdu-grammar", objectivesUr: "لفظ، جملہ، نام اور کام بتانے والے الفاظ، واحد/جمع، مذکر/مونث اور بنیادی رموز۔", hours: 25, assessmentUr: "جملہ سازی، لفظی درجہ بندی، مختصر exercise اور تحریری نمونہ۔", books: [] },
        { slug: "basic-english", objectivesUr: "بنیادی greetings، classroom language، alphabet، ابتدائی آوازیں اور سادہ phrases۔", hours: 20, assessmentUr: "oral vocabulary check، حرف/آواز شناخت اور تصویری phrase matching۔", books: [] },
        { slug: "general-knowledge", objectivesUr: "اپنی دنیا، خاندان، مقامی کمیونٹی، قدرت، وقت، موسم، حفاظت اور بنیادی شہری آگاہی۔", hours: 25, assessmentUr: "گفتگو، picture cards، observation chart اور محفوظ صورتِ حال کی شناخت۔", books: [] },
      ],
    },
    {
      objectivesUr:
        "ابتدائی/Primary کا دوسرا سال (سال ۳): Year 2 میں متعارف بارہ Primary domains کو زیادہ روانی، فہم، اظہار، عددی مسئلہ حل، سائنسی مشاہدے اور سماجی ذمہ داری کے ساتھ آگے بڑھانا۔ یہ Academy-designed progression ہے، سرکاری Ashrafia Year 3 allocation نہیں۔",
      revisionUnitsUr: REVISION_UNITS("قرآن، زبانوں، حساب، سائنس، نقشہ خوانی اور معاشرتی فہم کا cumulative review"),
      examinationsUr: "اکیڈمی کا مجوزہ assessment: بارہ مضامین میں formative assessment، زبانی/تحریری نمونے، عملی سرگرمیاں، term review اور سالانہ portfolio review؛ Ashrafia summary کسی مقررہ paper count یا pass percentage کی تصدیق نہیں کرتی۔",
      completionCriteriaUr: "سال کی تکمیل: ہر مضمون میں grade-appropriate مہارت کے شواہد، طالب علم کا portfolio، استاد کی تحریری رائے اور support plan؛ 400 ساعات provisional Academy estimate ہیں۔",
      totalLearningHours: 400,
      subjects: [
        { slug: "quran-tajweed", objectivesUr: "مسلسل ناظرہ، بنیادی تجوید/وقف کا عملی اطلاق، قرأت portfolio اور منتخب عبارت کا ابتدائی فہم۔", hours: 70, assessmentUr: "استاد کے سامنے قرأت، تلفظ/روانی کا ریکارڈ، سماعت اور فہم کے سوالات۔", prereqs: ["quran-tajweed"], books: [] },
        { slug: "diniyat", objectivesUr: "ایمان کے بنیادی تصورات، نبوت و وحی، قرآن کی رہنمائی اور عبادت/اسلامی تقویم کا عمر کے مطابق تعارف۔", hours: 35, assessmentUr: "زبانی وضاحت، ماخذ سے جانچا ہوا واقعہ، بنیادی اصطلاح اور عملی سرگرمی کا مشاہدہ۔", prereqs: ["diniyat"], books: [] },
        { slug: "tasawwuf-ethics", objectivesUr: "سچائی، امانت، حقوق، ہمدردی، ضبطِ نفس اور غلطی کی اصلاح جیسی قابلِ مشاہدہ اخلاقی عادات۔", hours: 25, assessmentUr: "فرضی صورتِ حال، classroom observation اور reflective portfolio؛ باطنی مرتبے کی جانچ نہیں۔", prereqs: ["tasawwuf-ethics"], books: [] },
        { slug: "social-studies", objectivesUr: "خاندان، مدرسہ، محلہ، عوامی خدمات، مشترک وسائل اور ابتدائی شہری ذمہ داری کی سمجھ۔", hours: 25, assessmentUr: "نقشہ/چارٹ، زبانی گفتگو، ادارے اور خدمت کی شناخت، گروہی سرگرمی۔", prereqs: ["social-studies"], books: [] },
        { slug: "urdu-language", objectivesUr: "روان مطالعہ، عبارت فہمی، کہانی/واقعہ کا زبانی اعادہ اور مربوط پیراگراف/خط نویسی۔", hours: 40, assessmentUr: "قرأت، comprehension response، زبانی پیشکش اور writing portfolio۔", prereqs: ["urdu-language"], books: [] },
        { slug: "hindi-language", objectivesUr: "دیوناگری مطالعہ و املا، مختصر عبارت کی فہم، روزمرہ گفتگو اور guided writing۔", hours: 25, assessmentUr: "reading/writing samples، لفظی شناخت اور مختصر زبانی مکالمہ۔", prereqs: ["hindi-language"], books: [] },
        { slug: "science", objectivesUr: "پودے/جانور/مسکن، انسانی جسم و صحت مند عادات، مادّے، پانی/ہوا اور محفوظ سادہ تحقیق۔", hours: 35, assessmentUr: "مشاہداتی worksheet، درجہ بندی، محفوظ demonstration اور نتیجے کی وضاحت۔", prereqs: ["science"], books: [] },
        { slug: "mathematics", objectivesUr: "مقامی قدر، جمع/تفریق، ضرب/تقسیم، بنیادی کسر، پیمائش، جیومیٹری اور سادہ data۔", hours: 50, assessmentUr: "تحریری/عملی مسائل، concrete models، زبانی reasoning اور غلطی کی اصلاح۔", prereqs: ["mathematics"], books: [] },
        { slug: "geography", objectivesUr: "سمتیں، نقشے کی علامات، زمینی شکلیں، پانی، موسم اور مقامی سے قومی جغرافیے کا تعارف۔", hours: 25, assessmentUr: "نقشہ خوانی، علامات کی شناخت، مشاہداتی chart اور جغرافیائی مثال۔", prereqs: ["geography"], books: [] },
        { slug: "urdu-grammar", objectivesUr: "اسم، ضمیر، فعل، واحد/جمع، مذکر/مونث، جملہ سازی، رموزِ اوقاف اور بنیادی تدوین۔", hours: 25, assessmentUr: "لفظی درجہ بندی، جملہ سازی، proofreading اور تحریری نمونہ۔", prereqs: ["urdu-grammar"], books: [] },
        { slug: "basic-english", objectivesUr: "روزمرہ vocabulary، oral interaction، سادہ پیراگراف کی قرأت اور رہنمائی میں جملہ/پیراگراف نویسی۔", hours: 25, assessmentUr: "زبانی vocabulary، read-aloud، comprehension اور مختصر writing task۔", prereqs: ["basic-english"], books: [] },
        { slug: "general-knowledge", objectivesUr: "وقت و تقویم، سماجی ادارے، ہندوستانی جغرافیائی/ثقافتی تنوع، ٹیکنالوجی اور معلوماتی حفاظت۔", hours: 20, assessmentUr: "تقویم/نقشہ سے معلومات، ادارے اور خدمت کی matching، source-awareness سوالات۔", prereqs: ["general-knowledge"], books: [] },
      ],
    },
    {
      objectivesUr:
        "ابتدائی/Primary کا تیسرا سال (سال ۴): Year 2 کے تعارفی اور Year 3 کے روانی/اطلاقی مرحلے کے بعد بارہ Primary domains میں خودمختار فہم، منظم اظہار، سائنسی مشاہدہ، نقشہ خوانی اور multi-step مسئلہ حل کو مضبوط کرنا۔ یہ Academy-designed Primary III progression ہے، official Ashrafia Year 4 timetable نہیں۔",
      revisionUnitsUr: REVISION_UNITS("قرآن، زبانوں، حساب، سائنس، نقشہ خوانی، source-checking اور معاشرتی ذمہ داری کا cumulative review"),
      examinationsUr: "اکیڈمی کا مجوزہ assessment: بارہ مضامین میں formative assessment، زبانی/تحریری نمونے، محفوظ عملی سرگرمیاں، term review اور سالانہ portfolio review؛ official summary کسی مقررہ paper count یا pass percentage کی تصدیق نہیں کرتی۔",
      completionCriteriaUr: "سال کی تکمیل: ہر مضمون میں grade-appropriate مہارت کے شواہد، learner portfolio، استاد کی تحریری رائے اور support plan؛ 400 ساعات provisional Academy estimate ہیں۔",
      totalLearningHours: 400,
      subjects: [
        { slug: "quran-tajweed", objectivesUr: "مسلسل قرأت، تجوید/وقف کا نئے مقامات میں اطلاق اور مستند ترجمے سے منتخب موضوعاتی فہم۔", hours: 60, assessmentUr: "عملی تلاوت، استاد کی اصلاح کے بعد ادائیگی اور منتخب مفہوم کی وضاحت۔", prereqs: ["quran-tajweed"], books: [] },
        { slug: "diniyat", objectivesUr: "بنیادی عقائد، عبادت کے معمولات، اسلامی تقویم اور روزمرہ دینی ذمہ داری کا مربوط تعارف۔", hours: 30, assessmentUr: "تصور/مثال، ماخذ کی شناخت اور supervised practice۔", prereqs: ["diniyat"], books: [] },
        { slug: "tasawwuf-ethics", objectivesUr: "گفتگو کے آداب، اختلاف، صبر، خود ضبط، حقوق اور غلطی کی تلافی۔", hours: 20, assessmentUr: "فرضی case، role-play اور قابلِ مشاہدہ احترام/حفاظت کا جائزہ۔", prereqs: ["tasawwuf-ethics"], books: [] },
        { slug: "social-studies", objectivesUr: "مقامی ادارے، عوامی خدمات، مشترک وسائل، کمیونٹی تنوع اور تعاون۔", hours: 20, assessmentUr: "ادارے/خدمت کی شناخت، چارٹ/نقشہ اور گروہی مسئلے کا حل۔", prereqs: ["social-studies"], books: [] },
        { slug: "urdu-language", objectivesUr: "طویل متن کی فہم، استنباط، زبانی پیشکش، نوٹ سازی، خلاصہ اور رپورٹ/خط نویسی۔", hours: 35, assessmentUr: "قرأت، comprehension، نوٹس، زبانی پیشکش اور تحریری rubric۔", prereqs: ["urdu-language"], books: [] },
        { slug: "hindi-language", objectivesUr: "دیوناگری عبارت خوانی، مختصر فہم، افعال/صفات اور مربوط مکالمہ/پیراگراف۔", hours: 20, assessmentUr: "reading sample، comprehension سوالات اور تحریری/زبانی نمونہ۔", prereqs: ["hindi-language"], books: [] },
        { slug: "science", objectivesUr: "ماحولیاتی نظام، مواد/آمیزے، تبدیلیاں، روشنی، آواز اور محفوظ تحقیق۔", hours: 35, assessmentUr: "مشاہداتی sheet، محفوظ سرگرمی، evidence-based result اور زبانی وضاحت۔", prereqs: ["science"], books: [] },
        { slug: "mathematics", objectivesUr: "بڑے اعداد کے عملیات، کثیر مرحلہ مسائل، کسور/اعشاریات، پیمائش، محیط/رقبہ اور data۔", hours: 55, assessmentUr: "تحریری/عملی مسائل، مراحل، units اور جواب کی جانچ۔", prereqs: ["mathematics"], books: [] },
        { slug: "geography", objectivesUr: "نقشے کا پیمانہ و grid، ہندوستان کے طبعی خطے، آبی نظام، موسم اور وسائل۔", hours: 25, assessmentUr: "نقشہ/چارٹ سے معلومات اخذ کرنے اور ماخذ کی شناخت کا task۔", prereqs: ["geography"], books: [] },
        { slug: "urdu-grammar", objectivesUr: "جملے کی ساخت، لفظی کردار، فعل کے زمانے، مطابقت، نفی، رموز اور proofreading۔", hours: 25, assessmentUr: "لفظی/جملاتی شناخت، editing task اور نظرثانی شدہ تحریر۔", prereqs: ["urdu-grammar"], books: [] },
        { slug: "basic-english", objectivesUr: "کہانی/معلوماتی متن کی فہم، بنیادی زمانے، prepositions، connectors اور paragraph/letter writing۔", hours: 35, assessmentUr: "reading comprehension، vocabulary، oral response اور writing rubric۔", prereqs: ["basic-english"], books: [] },
        { slug: "general-knowledge", objectivesUr: "ہندوستان/دنیا کا تعارف، timelines، ایجادات، ادارے، ماخذ کی جانچ اور digital safety۔", hours: 40, assessmentUr: "timeline/source card، معلوماتی تقابل اور source-check سوالات۔", prereqs: ["general-knowledge"], books: [] },
      ],
    },
    {
      objectivesUr:
        "ابتدائی/Primary کا چوتھا سال (سال ۵): Primary IV میں بارہ بنیادی مضامین کے اندر طویل متن، منظم تحریر و گفتگو، کثیر مرحلہ ریاضی، محفوظ سائنسی تحقیق، نقشہ و ماخذ خوانی اور ذمہ دارانہ شہری/ڈیجیٹل شرکت کو مربوط کرنا۔ یہ Academy-designed progression ہے، سرکاری Ashrafia yearwise timetable نہیں۔",
      revisionUnitsUr: REVISION_UNITS("قرآن و دینیات، زبانوں، ریاضی، سائنس، نقشہ خوانی، معلوماتی ماخذ اور سماجی ذمہ داری کا cumulative review"),
      examinationsUr: "اکیڈمی کا مجوزہ assessment: بارہ مضامین میں formative checks، محفوظ عملی/زبانی کام، تحریری نمونے، term-wise portfolio اور سالانہ مجموعی review؛ official summary کسی مقررہ paper count یا pass percentage کی تصدیق نہیں کرتی۔",
      completionCriteriaUr: "سال کی تکمیل: ہر مضمون کے grade-appropriate outcomes کے شواہد، learner portfolio، استاد کی تحریری رائے اور ضرورت کے مطابق support plan؛ 420 ساعات provisional Academy estimate ہیں۔",
      totalLearningHours: 420,
      subjects: [
        { slug: "quran-tajweed", objectivesUr: "روانی اور درستگی کے ساتھ خودمختار تلاوت، پہلے پڑھے ہوئے قواعدِ تجوید کا مسلسل اطلاق، منتخب قرآنی موضوعات کی مستند ترجمے کے ساتھ فہم اور ذمہ دارانہ مطالعہ۔", hours: 60, assessmentUr: "منتخب تلاوت کا نمونہ، استاد کی اصلاح کا ریکارڈ اور نظرثانی شدہ ادائیگی۔؛ مختصر فہم نوٹ، کلیدی الفاظ کی فہرست اور سیاق کے ساتھ زبانی وضاحت۔؛ تلاوتی portfolio، آخری قرأت اور ماخذ شناختی سرگرمی۔", prereqs: ["quran-tajweed"], books: [] },
        { slug: "diniyat", objectivesUr: "ایمان کے بنیادی مضامین، عبادت کے مقصد و عملی ترتیب، دینی ذمہ داری اور روزمرہ زندگی میں بنیادی اسلامی آداب کی سمجھ کو مربوط کرنا؛ غیر ضروری مناظرانہ یا تخصصی مباحث شامل نہیں۔", hours: 35, assessmentUr: "تصوراتی نقشہ، مختصر زبانی وضاحت اور سوالات کی تحریری فہرست۔؛ عملی مشاہدہ checklist، مختصر تحریری وضاحت اور اصلاح کے بعد دوبارہ demonstration۔؛ کیلنڈر سرگرمی، scenario response اور استاد کی مشاہداتی رائے۔", prereqs: ["diniyat"], books: [] },
        { slug: "tasawwuf-ethics", objectivesUr: "امانت، انصاف، اختلاف کے پُرامن حل، خدمت، گفتگو اور ڈیجیٹل ذمہ داری کو قابلِ مشاہدہ مہارتوں کے طور پر مضبوط کرنا؛ کسی کے باطن یا نیت پر نمبر نہیں دیے جائیں گے۔", hours: 25, assessmentUr: "scenario حل، عملی ذمہ داری کا ریکارڈ اور مختصر reflection۔؛ مشاہداتی rubric، group reflection اور خدمت کا مختصر record۔؛ ڈیجیٹل safety checklist اور scenario-based assessment۔", prereqs: ["tasawwuf-ethics"], books: [] },
        { slug: "social-studies", objectivesUr: "شہری و مقامی اداروں، حقوق و ذمہ داریوں، مشترک وسائل، ماحول اور اجتماعی تعاون کی فہم کو مشاہدے اور چھوٹے منصوبوں کے ذریعے وسعت دینا۔", hours: 25, assessmentUr: "اداروں کا نقشہ، سوالنامہ اور مختصر وضاحت۔؛ مشاہداتی sheet، گروہی تجویز اور reflection۔؛ گروہی کام کا rubric، poster اور زبانی وضاحت۔", prereqs: ["social-studies"], books: [] },
        { slug: "urdu-language", objectivesUr: "طویل اور متنوع متن کا تنقیدی فہم، مصنف کے نقطۂ نظر کی شناخت، مؤثر زبانی اظہار، خلاصہ، رپورٹ اور مربوط تحریر کی صلاحیت بڑھانا۔", hours: 40, assessmentUr: "فہم کے جوابات، evidence map اور مطالعے کا خلاصہ۔؛ زبانی presentation rubric، outline اور feedback کے بعد اصلاح۔؛ تین تحریری نمونے اور final revised portfolio۔", prereqs: ["urdu-language"], books: [] },
        { slug: "hindi-language", objectivesUr: "دیوناگری میں رواں مطالعہ، عبارت کے مرکزی خیال و استنباط، مناسب قواعدی استعمال اور آزاد پیراگراف نویسی کو مضبوط کرنا۔", hours: 25, assessmentUr: "reading sample، comprehension answers اور vocabulary notebook۔؛ قواعدی worksheet، corrected sentences اور oral explanation۔؛ پیراگراف، مکالمہ اور revised letter portfolio۔", prereqs: ["hindi-language"], books: [] },
        { slug: "science", objectivesUr: "جاندار و غیر جاندار نظام، مادّہ، توانائی اور ماحول کے باہمی تعلقات کو مشاہدے، محفوظ تجربے، ریکارڈنگ اور شواہد پر مبنی نتیجے کے ذریعے سمجھنا۔", hours: 35, assessmentUr: "مشاہداتی چارٹ، model اور شواہد پر مبنی وضاحت۔؛ classification table، observation notes اور مختصر نتیجہ۔؛ سرکٹ diagram، محفوظ سرگرمی checklist اور نتیجہ/شواہد۔", prereqs: ["science"], books: [] },
        { slug: "mathematics", objectivesUr: "کثیر مرحلہ حساب، کسور و اعشاریات، تناسبی سوچ، پیمائش، جیومیٹری اور ڈیٹا کے استعمال میں درست طریقۂ حل اور جواب کی معقولیت جانچنا۔", hours: 55, assessmentUr: "حل کے مراحل، mental estimate اور غلطی کی اصلاح۔؛ تصویری ماڈل، حسابی سوالات اور units کی درستگی۔؛ geometry portfolio، worked solutions اور graph interpretation۔", prereqs: ["mathematics"], books: [] },
        { slug: "geography", objectivesUr: "ہندوستان کے نقشوں، طبعی خطوں، پانی/موسم، آبادی و وسائل کے بنیادی تعلقات اور نقشہ جاتی معلومات کے ذمہ دارانہ استعمال کی مہارت پیدا کرنا۔", hours: 25, assessmentUr: "labelled map، direction task اور map source note۔؛ خطوں کا تقابلی چارٹ، نقشہ اور water stewardship plan۔؛ موسمی چارٹ، case response اور source/date note۔", prereqs: ["geography"], books: [] },
        { slug: "urdu-grammar", objectivesUr: "مرکب و جملہ، الفاظ کے باہمی تعلق، فعل و زمانہ، محاوراتی استعمال، رموزِ اوقاف اور تدوین کو اپنی معیاری تحریر میں درست طور پر استعمال کرنا۔", hours: 25, assessmentUr: "جملہ سازی worksheet اور تدوین شدہ پیراگراف۔؛ editing test، جملوں کا مجموعہ اور مختصر پیراگراف۔؛ پہلا مسودہ، تدوینی نشان اور آخری revised version۔", prereqs: ["urdu-grammar"], books: [] },
        { slug: "basic-english", objectivesUr: "انگریزی میں نسبتاً طویل متن کا فہم، روزمرہ و تعلیمی گفتگو، بنیادی grammar in context اور مربوط پیراگراف، خط یا مختصر رپورٹ لکھنے کی مہارت بڑھانا۔", hours: 35, assessmentUr: "reading response، summary اور vocabulary notebook۔؛ grammar-in-context task، dialogue اور short written response۔؛ writing portfolio، speaking rubric اور نظرثانی شدہ متن۔", prereqs: ["basic-english"], books: [] },
        { slug: "general-knowledge", objectivesUr: "ہندوستان اور دنیا کی بنیادی جغرافیائی و تاریخی آگاہی، اداروں و ایجادات کی سمجھ، معلوماتی ماخذ کی جانچ اور محفوظ ڈیجیٹل عادتیں پیدا کرنا۔", hours: 35, assessmentUr: "annotated map، timeline اور source/date درج معلوماتی کارڈ۔؛ مختصر تحقیقی کارڈ، system diagram اور presentation۔؛ source evaluation sheet، claim comparison اور digital safety response۔", prereqs: ["general-knowledge"], books: [] },
      ],
    },
    {
      objectivesUr:
        "ابتدائی/Primary کا پانچواں اور آخری سال (سال ۶): بارہ Primary domains میں بنیادی مہارتوں کا استحکام، آزاد مطالعہ، evidence-based اظہار، محفوظ تحقیق، عددی و جغرافیائی استدلال اور Secondary مرحلے کی تیاری۔ یہ Academy-designed Primary V progression ہے، official Ashrafia yearwise timetable نہیں۔",
      revisionUnitsUr: REVISION_UNITS("قرآن و دینیات، زبانوں، ریاضی، سائنس، جغرافیہ، شہری آگاہی اور معلوماتی ماخذ کا cumulative Primary review"),
      examinationsUr: "Academy-proposed assessment: بارہ مضامین میں formative checks، عملی/زبانی کام، تحریری نمونے، cumulative portfolio اور Primary-to-Secondary transition review؛ Ashrafia summary میں Year 6 paper count یا pass percentage متعین نہیں۔",
      completionCriteriaUr: "تکمیل کے شواہد: مضمون وار outcomes، learner portfolio، استاد کی نظرِ ثانی اور ضرورت کے مطابق support/transition plan؛ 380 hours provisional Academy estimate ہیں۔",
      totalLearningHours: 380,
      subjects: [
        { slug: "quran-tajweed", objectivesUr: "خودمختار درست تلاوت، مجموعی تجوید، وقف و اصلاح اور منتخب قرآنی مضامین کی مستند ترجمے کے ساتھ فہم۔", hours: 60, assessmentUr: "تلاوت کا نمونہ، اصلاحی log؛ قواعد و وقف کی مشق؛ مستند ترجمہ اور reading portfolio۔", prereqs: ["quran-tajweed"], books: [] },
        { slug: "diniyat", objectivesUr: "بنیادی عقائد، عبادات کی عمومی سمجھ، روزمرہ دینی ذمہ داری اور اسلامی آداب؛ تخصصی فقہ نہیں۔", hours: 30, assessmentUr: "تصوراتی نقشہ، سوال card؛ عملی checklist؛ scenario response اور مراجعہ۔", prereqs: ["diniyat"], books: [] },
        { slug: "tasawwuf-ethics", objectivesUr: "دیانت، انصاف، اختلاف کا پُرامن حل، خدمت اور digital responsibility؛ باطن کی grading نہیں۔", hours: 20, assessmentUr: "scenario analysis؛ conflict-resolution activity؛ privacy checklist۔", prereqs: ["tasawwuf-ethics"], books: [] },
        { slug: "social-studies", objectivesUr: "عوامی ادارے، شہری ذمہ داریاں، مشترک وسائل، ماحول اور تنوع کا مشاہداتی مطالعہ۔", hours: 20, assessmentUr: "institution map؛ resources chart؛ community project اور presentation۔", prereqs: ["social-studies"], books: [] },
        { slug: "urdu-language", objectivesUr: "آزاد مطالعہ، متن سے شواہد، منظم دلیل و گفتگو اور رپورٹ/مضمون/خط۔", hours: 35, assessmentUr: "reading response؛ speaking rubric؛ writing portfolio اور revised draft۔", prereqs: ["urdu-language"], books: [] },
        { slug: "hindi-language", objectivesUr: "دیوناگری میں آزاد مطالعہ، استنباط، vocabulary، بنیادی قواعد اور تحریر۔", hours: 20, assessmentUr: "reading sample؛ grammar/editing task؛ paragraph/dialogue portfolio۔", prereqs: ["hindi-language"], books: [] },
        { slug: "science", objectivesUr: "سائنسی سوال، fair test، variables، data، مادّہ/توانائی، جاندار نظام اور محفوظ عمل۔", hours: 40, assessmentUr: "investigation plan، data table، graph؛ matter/energy task؛ ecosystem project۔", prereqs: ["science"], books: [] },
        { slug: "mathematics", objectivesUr: "کثیر مرحلہ عملیات، عوامل، کسور/اعشاریات، تناسب، پیمائش، جیومیٹری اور data۔", hours: 55, assessmentUr: "worked solutions؛ fraction/ratio/measurement models؛ geometry/data portfolio۔", prereqs: ["mathematics"], books: [] },
        { slug: "geography", objectivesUr: "اٹلس، پیمانہ، سمت، ہندوستان کے خطے، پانی، موسم اور وسائل کا مطالعہ۔", hours: 25, assessmentUr: "labelled map، scale task؛ region comparison؛ sustainable-settlement map۔", prereqs: ["geography"], books: [] },
        { slug: "urdu-grammar", objectivesUr: "جملہ ساخت، فقرے، فعل/زمان، مطابقت، ربط، محاورہ اور proofreading۔", hours: 25, assessmentUr: "sentence analysis؛ verb/agreement task؛ proofread draft اور editing portfolio۔", prereqs: ["urdu-grammar"], books: [] },
        { slug: "basic-english", objectivesUr: "graded reading، contextual vocabulary، grammar، prepositions، تحریر اور speaking۔", hours: 25, assessmentUr: "reading comprehension؛ grammar in context؛ writing samples and speaking rubric۔", prereqs: ["basic-english"], books: [] },
        { slug: "general-knowledge", objectivesUr: "ہندوستان/دنیا، تاریخ، ادارے، ٹیکنالوجی، ماخذ خوانی اور digital safety۔", hours: 25, assessmentUr: "annotated map/timeline؛ invention fact sheet؛ source evaluation اور transition plan۔", prereqs: ["general-knowledge"], books: [] },
      ],
    },
    // ---------- ثانوی / Secondary (y7–11) — existing draft entries ----------
    {
      objectivesUr:
        "ثانوی/Secondary کا پہلا سال (سال ۷): Primary V کے بعد منتخب فقہی عباداتی مباحث کا آغاز، العقیدۃ الطحاویۃ، اساغوجی اور کنز الایمان کے منتخب قرآنی مطالعے کی بنیاد۔ Year 6 میں نور الایضاح یا الکافیہ کا active مطالعہ نہیں؛ اساغوجی میں Arabic-reading readiness support شامل ہے۔",
      revisionUnitsUr: REVISION_UNITS("Primary V کی عمومی دینیات/قرآن کی بنیاد، فقہی اصطلاحات، عقائدی متن، عربی قرأت، منطقی اصطلاحات اور قرآنی ترجمہ خوانی کا مراجعہ"),
      examinationsUr: "اکیڈمی کا مجوزہ assessment: دو داخلی جائزے اور سالانہ چار کاغذات (فقہ، عقائد، منطق اور تفسیر)؛ Ashrafia کا شائع شدہ Year 7 exam schedule نہیں۔",
      completionCriteriaUr: "چار Academy-proposed papers میں کم از کم ۵۰٪ provisional completion threshold ہے؛ Ashrafia کا سرکاری pass mark نہیں اور academic approval کے تابع ہے۔",
      totalLearningHours: 420,
      subjects: [
        { slug: "hanafi-fiqh", objectivesUr: "Primary V کے بعد نور الایضاح کے منتخب ابتدائی عباداتی مباحث سے متن خوانی شروع؛ مراقی الفلاح کے 50-hour selected introductory passages، مکمل کتاب نہیں۔", hours: 130, assessmentUr: "فقہی اصطلاحات، عبادات کے source-based مسائل، متن/شرح کا فرق اور selected passage analysis۔", prereqs: ["diniyat"], books: [{ slug: "noor-ul-idah", scopeUr: "منظور شدہ edition کے منتخب ابتدائی عباداتی مباحث؛ مکمل کتاب نہیں" }, { slug: "maraqi-al-falah", scopeUr: "50-hour تعارفی selected passages؛ مکمل کتاب نہیں" }] },
        { slug: "aqeedah-kalam", objectivesUr: "العقیدۃ الطحاویۃ کا متنی مطالعہ اور بنیادی عقائد کی source-aware تفہیم۔", hours: 100, assessmentUr: "متن خوانی، اصطلاحی سوالات، اردو مفہوم اور source-aware جواب۔", prereqs: ["diniyat"], books: [{ slug: "aqeedah-tahawiyyah", scopeUr: "مکمل متن؛ approved edition اور phrase coverage map pending" }] },
        { slug: "ilm-ul-mantiq", objectivesUr: "اساغوجی کے بنیادی مباحث؛ Arabic-reading diagnostic اور ضرورت کے مطابق foundational support؛ Year 6 al-Kafiya completion فرض نہیں۔", hours: 90, assessmentUr: "Arabic-readiness check، اصطلاحات، تصور/تصدیق، کلیات، تعریف اور استدلال۔", books: [{ slug: "isaghuji", scopeUr: "مکمل کتاب کا Academy target؛ edition-based coverage audit pending" }] },
        { slug: "tafsir", objectivesUr: "کنز الایمان کے ترجمے کے ساتھ approved selected surahs/passages کا پہلا مطالعہ؛ supplementary tafsir الگ source attribution کے ساتھ۔", hours: 100, assessmentUr: "قرآنی متن و ترجمہ، vocabulary، context map اور source card۔", prereqs: ["quran-tajweed"], books: [{ slug: "kanz-ul-iman", scopeUr: "منتخب سورتوں/آیات کا ترجمہ؛ فہرست اور edition approval pending" }] },
      ],
    },
    {
      objectivesUr:
        "ثانوی/Secondary کا دوسرا سال (سال ۸): Year 7 کے منتخب عباداتی فقہ اور ابتدائی منطق کے بعد مختصر القدوری کے منتخب معاملات، اصول الشاشی، البلاغۃ الواضحۃ اور السیرۃ الحلبیۃ کی منتخب عبارتوں کا مطالعہ۔ یہ Academy-designed Secondary II map ہے؛ advanced Arabic grammar کی سابقہ تکمیل فرض نہیں۔",
      revisionUnitsUr: REVISION_UNITS("Year 7 کی فقہی اصطلاحات/عبادات، منطقی بنیاد، عربی عبارت خوانی، اصولی دلالات، بلاغی اصطلاحات اور ماخذی سیرت کا مراجعہ"),
      examinationsUr: "Academy-proposed assessment: دو داخلی امتحانات اور سالانہ چار papers (فقہ، اصول، بلاغت، سیرت)؛ یہ کسی ادارے کا شائع شدہ Year 8 exam schedule نہیں۔",
      completionCriteriaUr: "تمام چار سالانہ papers میں کم از کم ۵۰٪ Academy-proposed provisional threshold ہے؛ اسے جامعہ اشرفیہ کا سرکاری pass mark نہ سمجھا جائے۔",
      totalLearningHours: 410,
      subjects: [
        { slug: "hanafi-fiqh", objectivesUr: "Year 7 کے منتخب عباداتی مطالعے کے بعد مختصر القدوری کے ابتدائی منتخب معاملات/بیوع کی عبارت خوانی؛ Year 9 میں منظور شدہ باقی selection جاری ہوگی۔", hours: 130, assessmentUr: "مبیع، ثمن، عقد، شرط اور selected sale passages کا source-based analysis۔", prereqs: ["hanafi-fiqh"], books: [{ slug: "mukhtasar-al-quduri", scopeUr: "ابتدائی منتخب معاملات/بیوع؛ exact Year 8/9 passage boundary pending" }] },
        { slug: "usul-ul-fiqh", objectivesUr: "اصول الشاشی کے حنفی اصولی مباحث کا منظم مطالعہ، Year 7 logic foundation کے ساتھ۔", hours: 100, assessmentUr: "اصولی اصطلاحات، ادلہ، دلالات اور متن سے استدلال کی جانچ۔", prereqs: ["hanafi-fiqh", "ilm-ul-mantiq"], books: [{ slug: "usul-al-shashi", scopeUr: "Academy target: مکمل کتاب؛ approved edition اور passage checklist pending" }] },
        { slug: "ilm-ul-balagha", objectivesUr: "البلاغۃ الواضحۃ کے معانی، بیان اور بدیع کے مطالعے کا Academy target؛ عربی reading diagnostic اور remedial support لازم۔", hours: 100, assessmentUr: "فصاحت، معانی، بیان، بدیع اور source-based text analysis۔", prereqs: ["ilm-ul-mantiq"], books: [{ slug: "balagha-wadihah", scopeUr: "Academy target: مکمل کتاب؛ contents mapping and specialist review pending" }] },
        { slug: "seerah", objectivesUr: "السیرۃ الحلبیۃ کے منظور شدہ منتخب passages کی عربی/اردو close reading اور روایت/تاریخ/شرح کی source identification۔", hours: 80, assessmentUr: "source card، selected passage reading، روایتوں کا محتاط تقابل اور portfolio۔", prereqs: ["seerah"], books: [{ slug: "sirat-e-halabiyya", scopeUr: "منظور شدہ منتخب ابواب؛ edition, volume and overlap register pending" }] },
      ],
    },
    {
      objectivesUr:
        "ثانوی/Secondary کا تیسرا سال (سال ۹): پانچ سالہ Secondary band کا تیسرا سال — قدوری کے منتخب بقیہ مباحث، مختصر المعانی، فرائض/سراجیہ، نئے منتخب مقاماتِ حریری اور مناظرہ۔ Years 10–11 ابھی Secondary IV/V ہیں۔",
      revisionUnitsUr: REVISION_UNITS("فقہی معاملات + میراثی مسائل کا مراجعہ"),
      examinationsUr: "Academy-proposed assessment: دو داخلی reviews اور سالانہ پانچ papers — فقہ، بلاغت، فرائض، ادب اور مناظرہ؛ یہ Ashrafia کا published Year 9 exam schedule نہیں۔",
      completionCriteriaUr: COMPLETION("تمام پانچ papers میں کم از کم ۵۰٪ Academy-proposed provisional Year 9 threshold؛ Secondary stage کی تکمیل نہیں، Years 10–11 باقی ہیں۔"),
      totalLearningHours: 450,
      subjects: [
        { slug: "hanafi-fiqh", objectivesUr: "قدوری کے بقیہ ابواب جاری۔", hours: 130, assessmentUr: "مسائل کی وضاحت۔", prereqs: ["hanafi-fiqh"], books: [{ slug: "mukhtasar-al-quduri", scopeUr: "بقیہ منتخب ابواب" }] },
        { slug: "ilm-ul-balagha", objectivesUr: "مختصر المعانی کے ابتدائی مباحث — بلاغت کا متوسط مرحلہ۔", hours: 100, assessmentUr: "تحلیلِ مثالوں۔", prereqs: ["ilm-ul-balagha"], books: [{ slug: "mukhtasar-al-maani", scopeUr: "ابتدائی مباحث" }] },
        { slug: "faraid", objectivesUr: "السراجیہ کے بنیادی ابواب — میراثی مسائل کا آغاز۔", hours: 90, assessmentUr: "میراثی مسائل کی جانچ۔", prereqs: ["hanafi-fiqh"], books: [{ slug: "al-sirajiyya", scopeUr: "بنیادی ابواب" }] },
        { slug: "arabic-literature", objectivesUr: "مقاماتِ حریری کے نئے approved selected passages؛ Arabic reading diagnostic، vocabulary/nahw support لازم۔ D-15 Year 6 کا سابقہ draft archive ہے، سابقہ تدریس فرض نہیں۔", hours: 70, assessmentUr: "ترجمہ، parsing، ادبی تجزیہ اور non-overlap portfolio۔", books: [{ slug: "maqamat-al-hariri", scopeUr: "C-8 Year 3/4 selections اور D-15 archive سے overlap audit کے بعد نئے منتخب مقامات" }] },
        { slug: "munazara", objectivesUr: "مناظرہ کی بنیاد: آداب و منہج۔", hours: 60, assessmentUr: "عملی مکالمہ۔", prereqs: ["ilm-ul-mantiq"], books: [] },
      ],
    },
    // ---------- عالمیت / Alimiyat (y12–13); y10–11 remain Secondary ----------
    {
      objectivesUr:
        "ثانوی/Secondary کا چوتھا سال (سال ۱۰): Secondary IV؛ حدیث و اصولِ حدیث کا D-15 میں پہلا سال، اربعین نوویہ و ریاض الصالحین کے منتخب مباحث، جلالین/خزائن العرفان کے منتخب مقامات، اور الفوز الکبیر کے ابتدائی اصولِ تفسیر مباحث۔ Secondary V Year 11 کے بعد عالمیت Year 12 سے شروع ہوگی۔",
      revisionUnitsUr: REVISION_UNITS("احادیثِ نصابیہ + اصطلاحاتِ حدیث کا مراجعہ"),
      examinationsUr: "Academy-proposed assessment: دو داخلی reviews (حدیث کی قرأت و ترجمہ سمیت) اور سالانہ چار papers — حدیث، اصولِ حدیث، تفسیر، اصولِ تفسیر؛ یہ Ashrafia کا published Year 10 exam schedule نہیں۔",
      completionCriteriaUr: COMPLETION("تمام چار papers میں ۵۵٪ Academy-proposed provisional Year 10 threshold؛ کسی ادارے کا سرکاری pass mark نہیں۔"),
      totalLearningHours: 410,
      subjects: [
        { slug: "hadith", objectivesUr: "D-15 کا پہلا حدیثی سال: اربعین نوویہ کے 42 احادیث پر higher-level reading اور ریاض الصالحین کے منظور شدہ منتخب ابواب؛ A-3 materials کو reference سمجھیں، D-15 سابقہ تکمیل نہیں۔", hours: 130, assessmentUr: "ترجمہ، تشریح، مصدر شناسی، اختلافِ الفاظ اور فقہ الحدیث۔", prereqs: [], books: [{ slug: "arbaeen-nawawiyyah", scopeUr: "مکمل متن" }, { slug: "riyad-us-saliheen", scopeUr: "منتخب ابواب" }] },
        { slug: "usul-ul-hadith", objectivesUr: "حدیث کے ساتھ متوازی بنیاد: اصطلاحات، سند/متن کی شناخت اور ابتدائی تخریج؛ یہ اسی سال کے Hadith course کا concurrent companion ہے، سابقہ Hadith prerequisite نہیں۔", hours: 90, assessmentUr: "اصطلاحات، sanad mapping اور source-tracing کی جانچ؛ independent grading نہیں۔", prereqs: [], books: [] },
        { slug: "tafsir", objectivesUr: "تفسیر جلالین کا آغاز + خزائن العرفان کے منتخب ابواب۔", hours: 110, assessmentUr: "تفسیری وضاحت۔", prereqs: ["tafsir"], books: [{ slug: "tafsir-al-jalalayn", scopeUr: "ابتدائی منتخب سورتیں" }, { slug: "khazain-ul-irfan", scopeUr: "منتخب ابواب" }] },
        { slug: "usul-ul-tafsir", objectivesUr: "الفوز الکبیر کا آغاز — اصولِ تفسیر کی تربیت۔", hours: 80, assessmentUr: "اصولی سوالات۔", prereqs: ["tafsir"], books: [{ slug: "al-fawz-al-kabir", scopeUr: "ابتدائی مباحث" }] },
      ],
    },
    {
      objectivesUr:
        "ثانوی پنجم / Secondary V (سال ۱۱): پانچ سالہ Secondary stage کا آخری سال؛ مشکوٰۃ المصابیح کے منتخب ابتدائی ابواب اور انہی منظور شدہ متون سے متعلق مرقاۃ کے منتخب شرحی مباحث، المنار و نور الانوار، شرح العقائد اور نور العرفان۔ اس crosswalk میں عالمیت Year 12 سے شروع ہوتی ہے۔",
      revisionUnitsUr: REVISION_UNITS("حدیثی و اصولی متون کا مراجعہ"),
      examinationsUr: "Academy-proposed assessment: سال میں دو داخلی جائزے (متون کی زبانی قرأت و ترجمہ سمیت) اور سالانہ چار papers — حدیث، اصولِ فقہ، عقائد اور تفسیر؛ یہ کسی ادارے کا published examination schedule نہیں.",
      completionCriteriaUr: COMPLETION("تمام مضامین میں ۵۵٪ Academy-proposed provisional threshold؛ کسی ادارے کا سرکاری pass mark نہیں۔"),
      totalLearningHours: 450,
      subjects: [
        { slug: "hadith", objectivesUr: "مشکوٰۃ المصابیح کے منظور شدہ ابتدائی منتخب ابواب + انہی متون سے متعلق مرقاۃ کے منتخب شرحی مباحث؛ Year 10 کے اربعین/ریاض مطالعے سے الگ اور Year 12 کے بقیہ مشکوٰۃ سے واضح crosswalk کے ساتھ۔", hours: 140, assessmentUr: "ترجمہ و تشریح۔", prereqs: ["hadith"], books: [{ slug: "mishkat-al-masabih", scopeUr: "ابتدائی ابواب" }, { slug: "al-mirqat", scopeUr: "منتخب مباحث" }] },
        { slug: "usul-ul-fiqh", objectivesUr: "المنار + نور الانوار کے منتخب مباحث — اصول کا متوسط مرحلہ۔", hours: 110, assessmentUr: "اصولی جانچ۔", prereqs: ["usul-ul-fiqh"], books: [{ slug: "al-manar", scopeUr: "منتخب مباحث" }, { slug: "noor-ul-anwar", scopeUr: "منتخب مباحث" }] },
        { slug: "aqeedah-kalam", objectivesUr: "شرح العقائد کے منتخب مباحث — عقائد کا متوسط مرحلہ۔", hours: 100, assessmentUr: "عقائد کی جانچ۔", prereqs: ["aqeedah-kalam"], books: [{ slug: "sharh-al-aqaid", scopeUr: "منتخب مباحث" }] },
        { slug: "tafsir", objectivesUr: "نور العرفان سے منتخب سورتوں کی تفصیلی وضاحت۔", hours: 100, assessmentUr: "تفسیری وضاحت۔", prereqs: ["tafsir"], books: [{ slug: "noor-ul-irfan", scopeUr: "منتخب سورتیں" }] },
      ],
    },
    {
      objectivesUr:
        "عالمیت اول / Alimiyat I (سال ۱۲): دو سالہ عالمیت مرحلے کا پہلا سال؛ مشکوٰۃ کے منظور شدہ بقیہ ابواب، موطأ امام محمد کے منتخب ابواب، تحقیقی منہج، اختلافِ روایت اور مناظرہ۔ ۴۲۰ annual hours are provisional Academy planning estimates.",
      revisionUnitsUr: REVISION_UNITS("حدیثی متون + تحقیقی حوالوں کا مراجعہ"),
      examinationsUr: "Academy-proposed assessment: ہر یونٹ کے بعد داخلی جانچ، سال میں دو داخلی reviews (متونِ حدیث کی قرأت و ترجمہ سمیت) اور سالانہ چار papers — حدیث، تحقیق، اصولِ حدیث اور مناظرہ؛ یہ کسی ادارے کا published examination schedule نہیں.",
      completionCriteriaUr: COMPLETION("تمام مضامین میں ۵۵٪ Academy-proposed provisional Year 12 threshold؛ کسی ادارے کا سرکاری pass mark یا certificate rule نہیں۔"),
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
        "عالمیت دوم / Alimiyat II (سال ۱۳): دو سالہ عالمیت مرحلے کا دوسرا سال؛ موطأ امام مالک اور نامزد سنن کے منتخب ابواب، شرح معانی الآثار کے تطبیقی مباحث اور تفسیر نعیمی۔ ۴۰۰ annual hours are provisional Academy planning estimates.",
      revisionUnitsUr: REVISION_UNITS("دورۂ حدیث کی تیاری + تفسیری مواد کا مراجعہ"),
      examinationsUr: "Academy-proposed internal written/oral reviews and recitation assessments; four annual papers are proposed, with subject allocation and rubric still pending approval; this is not an institutional examination schedule.",
      completionCriteriaUr: COMPLETION("تمام مضامین میں ۵۵٪ Academy-proposed provisional Year 13 threshold؛ کسی ادارے کا سرکاری pass mark یا certificate rule نہیں۔"),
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
