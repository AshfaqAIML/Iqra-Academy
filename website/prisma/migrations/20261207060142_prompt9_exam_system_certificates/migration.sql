-- AlterTable
ALTER TABLE "Examination" ADD COLUMN     "maxAttempts" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "slug" TEXT;

-- AlterTable
ALTER TABLE "Question" ADD COLUMN     "academicYearId" TEXT,
ADD COLUMN     "curriculumProgramId" TEXT;

-- AlterTable
ALTER TABLE "StudentAttempt" ADD COLUMN     "expiresAt" TIMESTAMP(3),
ADD COLUMN     "questionOrder" JSONB;

-- CreateTable
CREATE TABLE "Certificate" (
    "id" TEXT NOT NULL,
    "serial" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "scopeType" TEXT NOT NULL,
    "curriculumProgramId" TEXT,
    "subjectId" TEXT,
    "bookId" TEXT,
    "examinationId" TEXT,
    "titleUr" TEXT NOT NULL,
    "titleEn" TEXT NOT NULL,
    "studentNameUr" TEXT NOT NULL,
    "studentNameEn" TEXT NOT NULL,
    "programmeTitleUr" TEXT,
    "programmeTitleEn" TEXT,
    "issuedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "revokedAt" TIMESTAMP(3),
    "issuedById" TEXT NOT NULL,

    CONSTRAINT "Certificate_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Certificate_serial_key" ON "Certificate"("serial");

-- CreateIndex
CREATE INDEX "Certificate_userId_idx" ON "Certificate"("userId");

-- CreateIndex
CREATE INDEX "Certificate_scopeType_idx" ON "Certificate"("scopeType");

-- CreateIndex
CREATE INDEX "Certificate_issuedAt_idx" ON "Certificate"("issuedAt");

-- CreateIndex
CREATE UNIQUE INDEX "Examination_slug_key" ON "Examination"("slug");

-- CreateIndex
CREATE INDEX "Question_curriculumProgramId_idx" ON "Question"("curriculumProgramId");

-- CreateIndex
CREATE INDEX "Question_academicYearId_idx" ON "Question"("academicYearId");

-- AddForeignKey
ALTER TABLE "Question" ADD CONSTRAINT "Question_curriculumProgramId_fkey" FOREIGN KEY ("curriculumProgramId") REFERENCES "CurriculumProgram"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Question" ADD CONSTRAINT "Question_academicYearId_fkey" FOREIGN KEY ("academicYearId") REFERENCES "AcademicYear"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Certificate" ADD CONSTRAINT "Certificate_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Certificate" ADD CONSTRAINT "Certificate_curriculumProgramId_fkey" FOREIGN KEY ("curriculumProgramId") REFERENCES "CurriculumProgram"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Certificate" ADD CONSTRAINT "Certificate_subjectId_fkey" FOREIGN KEY ("subjectId") REFERENCES "Subject"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Certificate" ADD CONSTRAINT "Certificate_bookId_fkey" FOREIGN KEY ("bookId") REFERENCES "Book"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Certificate" ADD CONSTRAINT "Certificate_examinationId_fkey" FOREIGN KEY ("examinationId") REFERENCES "Examination"("id") ON DELETE SET NULL ON UPDATE CASCADE;

