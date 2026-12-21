-- AlterTable
ALTER TABLE "SavedVocabulary" ADD COLUMN     "meaningEn" TEXT;

-- CreateIndex
CREATE INDEX "SavedVocabulary_sourceLessonId_idx" ON "SavedVocabulary"("sourceLessonId");

-- AddForeignKey
ALTER TABLE "SavedVocabulary" ADD CONSTRAINT "SavedVocabulary_sourceLessonId_fkey" FOREIGN KEY ("sourceLessonId") REFERENCES "Lesson"("id") ON DELETE SET NULL ON UPDATE CASCADE;
