import type { Exam } from "@/lib/types";

/**
 * Sample assessment for the demonstration lesson — objective questions built
 * from generic grammar material only. The full question bank with rubrics,
 * difficulty levels and reviewer attribution arrives in the examination phase.
 */
export const EXAMS: readonly Exam[] = [
  {
    slug: "mizan-as-sarf-01",
    titleUr: "علمِ صرف — ابتدائی جانچ (نمونہ امتحان)",
    lessonSlug: "mizan-as-sarf-01",
    subjectSlug: "ilm-us-sarf",
    durationMinutes: 10,
    questions: [
      {
        id: "q1",
        type: "mcq",
        promptUr: "«ضَرَبَ» کس قسم کا فعل ہے؟",
        options: ["فعل ماضی", "فعل مضارع", "فعل امر", "مصدر"],
        answerIndex: 0,
        answerUr: "فعل ماضی",
        explanationUr: "ضَرَبَ کا مفہوم «اُس نے مارا» ہے — گزرا ہوا کام، اس لیے فعل ماضی ہے۔",
      },
      {
        id: "q2",
        type: "mcq",
        promptUr: "مادہ ف-ت-ح کا فعل مضارع کون سا ہے؟",
        options: ["فَتَحَ", "يَفْتَحُ", "اُفْتَحْ", "فَتْحاً"],
        answerIndex: 1,
        answerUr: "يَفْتَحُ",
        explanationUr: "مضارع حال/مستقبل کے کام پر دلالت کرتا ہے: «وہ کھولتا ہے»۔",
      },
      {
        id: "q3",
        type: "truefalse",
        promptUr: "مصدر اسم کی ایک قسم ہے، فعل کی نہیں۔",
        answerUr: "درست",
        explanationUr: "مصدر اگرچہ فعل کے مادے سے بنتا ہے، مگر وہ اسمِ کام ہے — اسی لیے اعراب اسم والا لیتا ہے۔",
      },
      {
        id: "q4",
        type: "fill",
        promptUr: "مکمل کیجیے: نَصَرَ — يَنْصُرُ — ـــــــ (مصدر)",
        answerUr: "نَصْراً",
        explanationUr: "مادہ ن-ص-ر کا مصدر «نَصْراً» (مدد کرنا) ہے۔",
      },
      {
        id: "q5",
        type: "translate",
        promptUr: "مندرجہ ذیل عربی فعل کا اردو ترجمہ لکھیے:",
        arabic: "يَنْصُرُ",
        answerUr: "وہ مدد کرتا ہے",
        explanationUr: "يَنْصُرُ فعل مضارع ہے — مفہوم: حال کا کام «مدد کرنا»۔",
      },
      {
        id: "q6",
        type: "translate",
        promptUr: "اردو مفہوم کے مطابق عربی فعل لکھیے: «اُس نے کھولا»",
        answerUr: "فَتَحَ",
        explanationUr: "گزرے ہوئے کام کے لیے ماضی آتا ہے: فَتَحَ۔",
      },
    ],
  },
];

export function examBySlug(slug: string): Exam | undefined {
  return EXAMS.find((e) => e.slug === slug);
}

export function examsOfLesson(lessonSlug: string): Exam[] {
  return EXAMS.filter((e) => e.lessonSlug === lessonSlug);
}
