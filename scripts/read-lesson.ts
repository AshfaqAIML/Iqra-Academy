import { PrismaClient } from "/home/z/my-project/Dars-e-Nizami-Online-Academy/src/generated/prisma/client";
import { PrismaPg } from "/home/z/my-project/Dars-e-Nizami-Online-Academy/node_modules/@prisma/adapter-pg";

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: "postgresql://z@127.0.0.1:5433/darsacademy" }),
});

async function main() {
  const lesson = await prisma.lesson.findUnique({
    where: { uniqueLessonCode: "SARF-MZ-CH01-L01" },
    include: { subject: { select: { id: true, nameUr: true } }, chapter: { select: { titleUr: true } } },
  });
  if (!lesson) { console.log("LESSON NOT FOUND"); return; }
  console.log("TITLE_UR:", lesson.titleUr);
  console.log("STATUS:", lesson.publicationStatus);
  console.log("SUBJECT:", lesson.subject?.id, lesson.subject?.nameUr);
  console.log("CHAPTER:", lesson.chapter?.titleUr);
  const blocks = await prisma.lessonBlock.findMany({ where: { lessonId: lesson.id }, orderBy: { orderIndex: "asc" } });
  console.log("BLOCK_COUNT:", blocks.length);
  for (const b of blocks) {
    console.log(`\n===== BLOCK ${b.orderIndex} type=${b.blockType} =====`);
    console.log(JSON.stringify(b.data, null, 1));
  }
}
main().catch((e) => { console.error(e); process.exit(1); }).finally(() => prisma.$disconnect());
