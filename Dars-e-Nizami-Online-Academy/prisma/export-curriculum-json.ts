/**
 * Exports the full curriculum (Populated by Prompt 5) from PostgreSQL to JSON
 * for the XLSX workbook builder (scripts/build-curriculum-xlsx.py).
 *
 * Run: npx tsx prisma/export-curriculum-json.ts
 */
import "dotenv/config";
import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const prisma = new PrismaClient({
  adapter: new PrismaPg({
    connectionString: process.env.DATABASE_URL ?? "postgresql://z@127.0.0.1:5433/darsacademy",
  }),
});

async function main() {
  const programmes = await prisma.curriculumProgram.findMany({
    where: { deletedAt: null },
    orderBy: [{ familyKey: "asc" }, { variantKey: "asc" }],
    include: {
      variant: true,
      stages: { orderBy: { orderIndex: "asc" } },
      years: {
        orderBy: { yearNumber: "asc" },
        include: {
          stage: true,
          mappings: {
            include: {
              subject: true,
              prerequisites: {
                include: {
                  prerequisiteMapping: {
                    include: { subject: true, academicYear: { select: { yearNumber: true } } },
                  },
                },
              },
              bookMappings: {
                include: {
                  book: {
                    include: {
                      author: true,
                      subject: true,
                      editions: { include: { publisher: true } },
                    },
                  },
                  chapters: {
                    include: {
                      bookChapter: { select: { orderIndex: true, titleAr: true, titleUr: true } },
                    },
                    orderBy: { orderIndex: "asc" },
                  },
                },
                orderBy: { orderIndex: "asc" },
              },
            },
            orderBy: { sortOrder: "asc" },
          },
        },
      },
      versions: {
        include: { authority: { include: { institution: true } } },
        orderBy: { createdAt: "asc" },
      },
    },
  });

  const payload = {
    generatedAt: new Date().toISOString(),
    programmes: programmes.map((p) => ({
      titleUr: p.titleUr,
      titleEn: p.titleEn,
      durationYears: p.durationYears,
      recognitionStatusUr: p.recognitionStatusUr,
      entryRequirementsUr: p.entryRequirementsUr,
      depthOfStudyUr: p.depthOfStudyUr,
      coveredScopeUr: p.coveredScopeUr,
      notCoveredUr: p.notCoveredUr,
      completionRequirementsUr: p.completionRequirementsUr,
      stages: p.stages.map((s) => ({ titleUr: s.titleUr, years: p.years.filter((y) => y.stageId === s.id).map((y) => y.yearNumber) })),
      years: p.years.map((y) => ({
        yearNumber: y.yearNumber,
        titleUr: y.titleUr,
        stageTitleUr: y.stage?.titleUr ?? null,
        objectivesUr: y.objectivesUr,
        revisionUnitsUr: y.revisionUnitsUr,
        examinationsUr: y.examinationsUr,
        completionCriteriaUr: y.completionCriteriaUr,
        totalLearningHours: y.totalLearningHours,
        subjects: y.mappings.map((m) => ({
          subjectNameUr: m.subject.nameUr,
          subjectSlug: m.subject.slug,
          objectivesUr: m.objectivesUr,
          learningHours: m.learningHours,
          assessmentRequirementsUr: m.assessmentRequirementsUr,
          prerequisites: m.prerequisites.map((p2) => ({
            subject: p2.prerequisiteMapping.subject.nameUr,
            year: p2.prerequisiteMapping.academicYear.yearNumber,
          })),
          books: m.bookMappings.map((b) => ({
            titleUr: b.book.titleUr,
            titleAr: b.book.titleAr,
            bookSlug: b.book.slug,
            author: b.book.author.nameUr,
            scopeUr: b.objectivesUr,
            subject: b.book.subject.nameUr,
            verificationStatus: b.book.verificationStatus,
            edition: b.book.editions[0]
              ? {
                  editionLabel: b.book.editions[0].editionLabel,
                  publisher: b.book.editions[0].publisher?.nameUr ?? null,
                  volumes: b.book.editions[0].volumeCount,
                  yearPublishedHijri: b.book.editions[0].yearPublishedHijri,
                }
              : null,
            chapters: b.chapters.map((c) => ({
              order: c.bookChapter.orderIndex,
              titleAr: c.bookChapter.titleAr,
              titleUr: c.bookChapter.titleUr,
            })),
            lessonsPolicyUr: b.chapters[0]?.lessonsPolicyUr ?? null,
          })),
        })),
      })),
      versions: p.versions.map((v) => ({
        versionLabel: v.versionLabel,
        status: v.status,
        authority: v.authority
          ? {
              authorityType: v.authority.authorityType,
              sourcePublicationUr: v.authority.sourcePublicationUr,
              sourceUrl: v.authority.sourceUrl,
              sourceAcademicYear: v.authority.sourceAcademicYear,
              verificationStatus: v.authority.verificationStatus,
              evidenceUr: v.authority.evidenceUr,
              institution: v.authority.institution
                ? { nameUr: v.authority.institution.nameUr, nameEn: v.authority.institution.nameEn, sourceUrl: v.authority.institution.sourceUrl, notesUr: v.authority.institution.notesUr }
                : null,
            }
          : null,
      })),
    })),
  };

  const out = "/home/z/my-project/scripts/curriculum-export.json";
  const fs = await import("node:fs");
  fs.writeFileSync(out, JSON.stringify(payload, null, 2), "utf-8");
  console.log(`exported ${payload.programmes.length} programmes → ${out}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
