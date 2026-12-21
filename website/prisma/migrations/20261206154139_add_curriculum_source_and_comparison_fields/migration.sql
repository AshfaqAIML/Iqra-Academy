-- AlterTable
ALTER TABLE "AcademicYear" ADD COLUMN     "examinationsUr" TEXT,
ADD COLUMN     "revisionUnitsUr" TEXT,
ADD COLUMN     "totalLearningHours" INTEGER;

-- AlterTable
ALTER TABLE "CurriculumAuthority" ADD COLUMN     "sourceAcademicYear" TEXT,
ADD COLUMN     "sourcePublicationUr" TEXT,
ADD COLUMN     "sourceUrl" TEXT,
ADD COLUMN     "verificationStatus" TEXT NOT NULL DEFAULT 'PENDING',
ADD COLUMN     "verifiedAt" TIMESTAMP(3);

-- AlterTable
ALTER TABLE "CurriculumProgram" ADD COLUMN     "completionRequirementsUr" TEXT,
ADD COLUMN     "depthOfStudyUr" TEXT,
ADD COLUMN     "entryRequirementsUr" TEXT;
