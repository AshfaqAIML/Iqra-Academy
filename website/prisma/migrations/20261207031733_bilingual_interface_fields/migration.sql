-- AlterTable
ALTER TABLE "AcademicStage" ADD COLUMN     "titleEn" TEXT;

-- AlterTable
ALTER TABLE "AcademicYear" ADD COLUMN     "titleEn" TEXT;

-- AlterTable
ALTER TABLE "CurriculumProgram" ADD COLUMN     "academicLevelEn" TEXT,
ADD COLUMN     "descriptionEn" TEXT,
ADD COLUMN     "recognitionStatusEn" TEXT,
ADD COLUMN     "targetLearnerEn" TEXT;
