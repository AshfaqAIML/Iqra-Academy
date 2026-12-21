-- AlterTable
ALTER TABLE "CurriculumProgram" ADD COLUMN     "coveredScopeUr" TEXT,
ADD COLUMN     "notCoveredUr" TEXT;

-- AlterTable
ALTER TABLE "VideoPlaylist" ALTER COLUMN "updatedAt" DROP DEFAULT;

-- AlterTable
ALTER TABLE "VideoResource" ALTER COLUMN "updatedAt" DROP DEFAULT;
