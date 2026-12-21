import { prisma } from "@/server/db";
import { handle, ok } from "@/server/http";
import { requirePermission } from "@/server/auth/guards";
import { currentUser } from "@/server/auth/session";

/** GET /api/admin/stats — dashboard aggregates (Prompt 6 §1). */
export async function GET() {
  return handle(async () => {
    await requirePermission(await currentUser(), "users.view");

    const notDeleted = { deletedAt: null } as const;
    const [
      programmes, years, subjects, books, chapters, lessons,
      publishedLessons, draftLessons, submittedLessons, reviewLessons,
      approvedLessons, enrolledStudents, activeTeachers,
    ] = await Promise.all([
      prisma.curriculumProgram.count({ where: notDeleted }),
      prisma.academicYear.count(),
      prisma.subject.count({ where: notDeleted }),
      prisma.book.count({ where: notDeleted }),
      prisma.bookChapter.count({ where: notDeleted }),
      prisma.lesson.count({ where: notDeleted }),
      prisma.lesson.count({ where: { ...notDeleted, publicationStatus: "PUBLISHED" } }),
      prisma.lesson.count({ where: { ...notDeleted, publicationStatus: "DRAFT" } }),
      prisma.lesson.count({ where: { ...notDeleted, publicationStatus: "SUBMITTED_FOR_REVIEW" } }),
      prisma.lesson.count({
        where: {
          ...notDeleted,
          OR: [{ publicationStatus: "ACADEMIC_REVIEW" }, { publicationStatus: "LANGUAGE_REVIEW" }],
        },
      }),
      prisma.lesson.count({ where: { ...notDeleted, publicationStatus: "APPROVED" } }),
      prisma.enrollment.count({ where: { status: "ACTIVE" } }),
      prisma.userRole.count({ where: { role: { key: "TEACHER" } } }),
    ]);

    // examination statistics: attempts, average score, pass rate
    const [attempts, avgAggregate] = await Promise.all([
      prisma.studentAttempt.count(),
      prisma.studentAttempt.aggregate({ _avg: { score: true } }),
    ]);

    const bySubject = await prisma.lesson.groupBy({
      by: ["subjectId"],
      where: notDeleted,
      _count: { _all: true },
    });
    const subjectNames = await prisma.subject.findMany({
      where: notDeleted,
      select: { id: true, nameUr: true },
    });
    const nameById = new Map(subjectNames.map((s) => [s.id, s.nameUr]));
    const lessonsBySubject = bySubject
      .map((g) => ({ name: nameById.get(g.subjectId) ?? g.subjectId, count: g._count._all }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 8);

    const recentLessons = await prisma.lesson.findMany({
      where: notDeleted,
      orderBy: { updatedAt: "desc" },
      take: 8,
      select: {
        id: true, titleUr: true, uniqueLessonCode: true, publicationStatus: true, updatedAt: true,
        book: { select: { titleUr: true } },
      },
    });

    return ok({
      totals: {
        programmes, years, subjects, books, chapters, lessons,
        publishedLessons, draftLessons, submittedLessons, reviewLessons, approvedLessons,
        enrolledStudents, activeTeachers,
      },
      exams: { attempts, averageScore: avgAggregate._avg.score },
      lessonsBySubject,
      recentLessons,
    });
  });
}
