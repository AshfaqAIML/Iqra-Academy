import type { Chapter } from "@/lib/types";

/**
 * Proposed chapter division of the demo book (میزان الصرف). The complete
 * verified table of contents is populated through the CMS in the curriculum
 * phase — every row is labelled `proposed` until then.
 */
export const CHAPTERS: Record<string, readonly Chapter[]> = {
  "mizan-as-sarf": [
    {
      order: 1,
      titleUr: "باب اول: تعارفِ علمِ صرف",
      proposed: true,
      plannedLessons: 6,
      implementedLessonSlugs: ["mizan-as-sarf-01", "mizan-as-sarf-02"],
    },
    {
      order: 2,
      titleUr: "باب دوم: تصریفِ افعال کا آغاز",
      proposed: true,
      plannedLessons: 8,
      implementedLessonSlugs: [],
    },
    {
      order: 3,
      titleUr: "باب سوم: اسم، فعل اور حرف کی صرفی احوال",
      proposed: true,
      plannedLessons: 6,
      implementedLessonSlugs: [],
    },
  ],
};

export function chaptersOfBook(bookSlug: string): readonly Chapter[] {
  return CHAPTERS[bookSlug] ?? [];
}
