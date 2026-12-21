-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'ACTIVE',
    "emailVerifiedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "UserProfile" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "displayName" TEXT NOT NULL,
    "preferredLanguage" TEXT NOT NULL DEFAULT 'ur',
    "theme" TEXT NOT NULL DEFAULT 'emerald',
    "readingMode" TEXT NOT NULL DEFAULT 'day',
    "readerTextSize" INTEGER NOT NULL DEFAULT 1,
    "readerLineHeight" INTEGER NOT NULL DEFAULT 1,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "UserProfile_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Role" (
    "id" TEXT NOT NULL,
    "key" TEXT NOT NULL,
    "nameUr" TEXT NOT NULL,
    "description" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Role_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Permission" (
    "id" TEXT NOT NULL,
    "key" TEXT NOT NULL,
    "nameUr" TEXT NOT NULL,

    CONSTRAINT "Permission_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RolePermission" (
    "id" TEXT NOT NULL,
    "roleId" TEXT NOT NULL,
    "permissionId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "RolePermission_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "UserRole" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "roleId" TEXT NOT NULL,
    "grantedById" TEXT,
    "grantedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "UserRole_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TeacherProfile" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "bioUr" TEXT,
    "visibility" TEXT NOT NULL DEFAULT 'PUBLIC',
    "subjectsCsv" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "TeacherProfile_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "StudentProfile" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "defaultProgramId" TEXT,
    "studyPreferencesUr" TEXT,

    CONSTRAINT "StudentProfile_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Institution" (
    "id" TEXT NOT NULL,
    "nameUr" TEXT NOT NULL,
    "nameEn" TEXT NOT NULL,
    "instType" TEXT NOT NULL,
    "sourceUrl" TEXT,
    "verifiedAt" TIMESTAMP(3),
    "notesUr" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "Institution_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CurriculumAuthority" (
    "id" TEXT NOT NULL,
    "authorityType" TEXT NOT NULL,
    "institutionId" TEXT,
    "evidenceUr" TEXT,

    CONSTRAINT "CurriculumAuthority_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CurriculumProgram" (
    "id" TEXT NOT NULL,
    "familyKey" TEXT NOT NULL,
    "variantKey" TEXT NOT NULL DEFAULT 'STANDARD',
    "titleUr" TEXT NOT NULL,
    "titleEn" TEXT NOT NULL,
    "durationYears" INTEGER NOT NULL,
    "classification" TEXT NOT NULL,
    "recognitionStatusUr" TEXT,
    "descriptionUr" TEXT NOT NULL,
    "structureStatusUr" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "CurriculumProgram_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ProgramVariant" (
    "id" TEXT NOT NULL,
    "programId" TEXT NOT NULL,
    "familyKey" TEXT NOT NULL,
    "variantKey" TEXT NOT NULL,
    "labelUr" TEXT NOT NULL,
    "descriptionUr" TEXT,
    "isSelectable" BOOLEAN NOT NULL DEFAULT true,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "ProgramVariant_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CurriculumVersion" (
    "id" TEXT NOT NULL,
    "programId" TEXT NOT NULL,
    "authorityId" TEXT,
    "versionLabel" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'DRAFT',
    "publishedAt" TIMESTAMP(3),
    "notesUr" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CurriculumVersion_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AcademicStage" (
    "id" TEXT NOT NULL,
    "programId" TEXT NOT NULL,
    "stageKey" TEXT NOT NULL,
    "titleUr" TEXT NOT NULL,
    "orderIndex" INTEGER NOT NULL,
    "descriptionUr" TEXT,

    CONSTRAINT "AcademicStage_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AcademicYear" (
    "id" TEXT NOT NULL,
    "programId" TEXT NOT NULL,
    "stageId" TEXT,
    "yearNumber" INTEGER NOT NULL,
    "titleUr" TEXT NOT NULL,
    "focusUr" TEXT,
    "objectivesUr" TEXT,
    "completionCriteriaUr" TEXT,

    CONSTRAINT "AcademicYear_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Class" (
    "id" TEXT NOT NULL,
    "academicYearId" TEXT NOT NULL,
    "teacherId" TEXT,
    "nameUr" TEXT NOT NULL,
    "sectionLabel" TEXT,
    "status" TEXT NOT NULL DEFAULT 'ACTIVE',
    "startsAt" TIMESTAMP(3),
    "endsAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Class_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Subject" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "nameUr" TEXT NOT NULL,
    "nameAr" TEXT,
    "nameEn" TEXT NOT NULL,
    "groupKey" TEXT NOT NULL,
    "descriptionUr" TEXT NOT NULL,
    "defaultLessonSections" JSONB,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "Subject_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ProgramSubjectMapping" (
    "id" TEXT NOT NULL,
    "academicYearId" TEXT NOT NULL,
    "subjectId" TEXT NOT NULL,
    "objectivesUr" TEXT,
    "learningHours" INTEGER,
    "assessmentRequirementsUr" TEXT,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "ProgramSubjectMapping_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Prerequisite" (
    "id" TEXT NOT NULL,
    "mappingId" TEXT NOT NULL,
    "prerequisiteMappingId" TEXT NOT NULL,
    "type" TEXT NOT NULL DEFAULT 'SUBJECT',
    "noteUr" TEXT,

    CONSTRAINT "Prerequisite_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ProgramBookMapping" (
    "id" TEXT NOT NULL,
    "subjectMappingId" TEXT NOT NULL,
    "bookId" TEXT NOT NULL,
    "isPrimary" BOOLEAN NOT NULL DEFAULT true,
    "orderIndex" INTEGER NOT NULL DEFAULT 0,
    "objectivesUr" TEXT,

    CONSTRAINT "ProgramBookMapping_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MappedChapter" (
    "id" TEXT NOT NULL,
    "bookMappingId" TEXT NOT NULL,
    "bookChapterId" TEXT NOT NULL,
    "orderIndex" INTEGER NOT NULL,
    "lessonsPolicyUr" TEXT,

    CONSTRAINT "MappedChapter_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Author" (
    "id" TEXT NOT NULL,
    "nameAr" TEXT NOT NULL,
    "nameUr" TEXT NOT NULL,
    "nameEn" TEXT,
    "bioUr" TEXT,
    "birthYear" INTEGER,
    "deathYear" INTEGER,
    "deathYearHijri" TEXT,
    "verifiedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "Author_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Publisher" (
    "id" TEXT NOT NULL,
    "nameUr" TEXT NOT NULL,
    "nameEn" TEXT,
    "notesUr" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Publisher_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Book" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "titleAr" TEXT NOT NULL,
    "titleUr" TEXT NOT NULL,
    "titleEn" TEXT,
    "authorId" TEXT NOT NULL,
    "subjectId" TEXT NOT NULL,
    "historicalPeriodUr" TEXT,
    "descriptionUr" TEXT NOT NULL,
    "originalLanguage" TEXT NOT NULL DEFAULT 'ARABIC',
    "copyrightStatus" TEXT NOT NULL DEFAULT 'PUBLIC_DOMAIN',
    "academicImportanceUr" TEXT,
    "verificationStatus" TEXT NOT NULL DEFAULT 'VERIFIED',
    "verificationNoteUr" TEXT,
    "searchTextNormalized" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "Book_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "BookEdition" (
    "id" TEXT NOT NULL,
    "bookId" TEXT NOT NULL,
    "publisherId" TEXT,
    "editionLabel" TEXT NOT NULL,
    "yearPublishedGregorian" INTEGER,
    "yearPublishedHijri" TEXT,
    "volumeCount" INTEGER NOT NULL DEFAULT 1,
    "editionNotesUr" TEXT,
    "sourceReferenceUr" TEXT,
    "licenseStatus" TEXT NOT NULL DEFAULT 'RESEARCHING',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "BookEdition_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "BookSubject" (
    "id" TEXT NOT NULL,
    "bookId" TEXT NOT NULL,
    "subjectId" TEXT NOT NULL,

    CONSTRAINT "BookSubject_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "BookReference" (
    "id" TEXT NOT NULL,
    "editionId" TEXT NOT NULL,
    "referenceType" TEXT NOT NULL,
    "sourceUrl" TEXT,
    "documentNotesUr" TEXT,
    "verificationStatus" TEXT NOT NULL DEFAULT 'RESEARCHING',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "BookReference_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "BookChapter" (
    "id" TEXT NOT NULL,
    "bookId" TEXT NOT NULL,
    "orderIndex" INTEGER NOT NULL,
    "titleAr" TEXT,
    "titleUr" TEXT NOT NULL,
    "verifiedSourceEditionId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "BookChapter_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Module" (
    "id" TEXT NOT NULL,
    "bookId" TEXT NOT NULL,
    "orderIndex" INTEGER NOT NULL,
    "titleUr" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "Module_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Lesson" (
    "id" TEXT NOT NULL,
    "uniqueLessonCode" TEXT NOT NULL,
    "bookId" TEXT NOT NULL,
    "chapterId" TEXT,
    "moduleId" TEXT,
    "subjectId" TEXT NOT NULL,
    "orderIndex" INTEGER NOT NULL,
    "titleUr" TEXT NOT NULL,
    "estimatedDurationMinutes" INTEGER NOT NULL DEFAULT 15,
    "learningObjectivesUr" JSONB,
    "prerequisitesUr" JSONB,
    "academicReviewStatus" TEXT NOT NULL DEFAULT 'PENDING',
    "languageReviewStatus" TEXT NOT NULL DEFAULT 'PENDING',
    "sourceVerificationStatus" TEXT NOT NULL DEFAULT 'PENDING',
    "publicationStatus" TEXT NOT NULL DEFAULT 'DRAFT',
    "searchTextNormalized" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "Lesson_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "LessonBlock" (
    "id" TEXT NOT NULL,
    "lessonId" TEXT NOT NULL,
    "orderIndex" INTEGER NOT NULL,
    "type" TEXT NOT NULL,
    "data" JSONB NOT NULL,
    "dir" TEXT NOT NULL DEFAULT 'rtl',
    "lang" TEXT NOT NULL DEFAULT 'ur',
    "arabicPassageId" TEXT,

    CONSTRAINT "LessonBlock_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "LessonAttachment" (
    "id" TEXT NOT NULL,
    "lessonId" TEXT NOT NULL,
    "fileKey" TEXT NOT NULL,
    "labelUr" TEXT NOT NULL,
    "sizeBytes" INTEGER,
    "licenseStatus" TEXT NOT NULL DEFAULT 'RESEARCHING',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "LessonAttachment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ArabicPassage" (
    "id" TEXT NOT NULL,
    "lessonId" TEXT,
    "editionId" TEXT,
    "textAr" TEXT NOT NULL,
    "volume" TEXT,
    "page" TEXT,
    "chapterRef" TEXT,
    "verificationStatus" TEXT NOT NULL DEFAULT 'PENDING',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ArabicPassage_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "UrduTranslation" (
    "id" TEXT NOT NULL,
    "arabicPassageId" TEXT NOT NULL,
    "textUr" TEXT NOT NULL,
    "translatorNoteUr" TEXT,
    "translationLicense" TEXT NOT NULL DEFAULT 'ACADEMY',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "UrduTranslation_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "GlossaryEntry" (
    "id" TEXT NOT NULL,
    "subjectId" TEXT,
    "termAr" TEXT NOT NULL,
    "urduMeaning" TEXT NOT NULL,
    "urduDefinition" TEXT,
    "englishEquivalent" TEXT,
    "rootLetters" TEXT,
    "grammaticalCategory" TEXT,
    "exampleAr" TEXT,
    "sourceUr" TEXT,
    "searchTextNormalized" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "GlossaryEntry_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ScholarlyReference" (
    "id" TEXT NOT NULL,
    "lessonId" TEXT NOT NULL,
    "authorId" TEXT,
    "bookId" TEXT,
    "editionId" TEXT,
    "volume" TEXT,
    "page" TEXT,
    "chapterRef" TEXT,
    "sourceUrl" TEXT,
    "citationUr" TEXT NOT NULL,
    "copyrightStatus" TEXT NOT NULL DEFAULT 'RESEARCHING',
    "verificationStatus" TEXT NOT NULL DEFAULT 'PENDING',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ScholarlyReference_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "VideoResource" (
    "id" TEXT NOT NULL,
    "youtubeUrl" TEXT NOT NULL,
    "titleUr" TEXT NOT NULL,
    "channelName" TEXT,
    "languageUr" TEXT,
    "subjectId" TEXT,
    "bookId" TEXT,
    "chapterId" TEXT,
    "lessonId" TEXT,
    "addedById" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "VideoResource_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "LessonVersion" (
    "id" TEXT NOT NULL,
    "lessonId" TEXT NOT NULL,
    "versionNumber" INTEGER NOT NULL,
    "editorId" TEXT,
    "changeSummaryUr" TEXT,
    "snapshot" JSONB NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "LessonVersion_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Enrollment" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "curriculumProgramId" TEXT NOT NULL,
    "startYearNumber" INTEGER NOT NULL DEFAULT 1,
    "status" TEXT NOT NULL DEFAULT 'ACTIVE',
    "enrolledAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Enrollment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "LessonProgress" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "lessonId" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'NOT_STARTED',
    "secondsSpent" INTEGER NOT NULL DEFAULT 0,
    "completedExplicitly" BOOLEAN NOT NULL DEFAULT false,
    "completedAt" TIMESTAMP(3),
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "LessonProgress_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ChapterProgress" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "bookChapterId" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'IN_PROGRESS',
    "lessonsCompleted" INTEGER NOT NULL DEFAULT 0,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ChapterProgress_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Bookmark" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "lessonId" TEXT NOT NULL,
    "blockOrderIndex" INTEGER NOT NULL DEFAULT 0,
    "noteUr" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Bookmark_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PersonalNote" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "lessonId" TEXT NOT NULL,
    "blockOrderIndex" INTEGER,
    "bodyUr" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PersonalNote_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "LearningHistory" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "lessonId" TEXT NOT NULL,
    "openedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "lastSeenBlock" INTEGER,
    "secondsSpent" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "LearningHistory_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "StudyGoal" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "targetLessonsPerDay" INTEGER,
    "targetLessonsPerWeek" INTEGER,
    "startDate" TIMESTAMP(3) NOT NULL,
    "endDate" TIMESTAMP(3),
    "streakDays" INTEGER NOT NULL DEFAULT 0,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "StudyGoal_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SavedVocabulary" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "glossaryEntryId" TEXT,
    "wordAr" TEXT NOT NULL,
    "meaningUr" TEXT NOT NULL,
    "rootLetters" TEXT,
    "grammaticalCategory" TEXT,
    "sourceLessonId" TEXT,
    "personalNoteUr" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SavedVocabulary_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Examination" (
    "id" TEXT NOT NULL,
    "scope" TEXT NOT NULL,
    "scopeId" TEXT,
    "curriculumProgramId" TEXT,
    "academicYearId" TEXT,
    "subjectId" TEXT,
    "bookId" TEXT,
    "chapterId" TEXT,
    "lessonId" TEXT,
    "moduleId" TEXT,
    "titleUr" TEXT NOT NULL,
    "timeLimitMinutes" INTEGER NOT NULL,
    "totalMarks" INTEGER NOT NULL,
    "passingScore" INTEGER NOT NULL,
    "retakePolicyUr" TEXT,
    "questionSelection" JSONB,
    "shuffleQuestions" BOOLEAN NOT NULL DEFAULT true,
    "shuffleOptions" BOOLEAN NOT NULL DEFAULT true,
    "status" TEXT NOT NULL DEFAULT 'DRAFT',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Examination_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Question" (
    "id" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "bodyUr" TEXT NOT NULL,
    "bodyAr" TEXT,
    "subjectId" TEXT,
    "bookId" TEXT,
    "chapterId" TEXT,
    "lessonId" TEXT,
    "learningObjectiveUr" TEXT,
    "difficultyLevel" INTEGER NOT NULL DEFAULT 1,
    "gradingMode" TEXT NOT NULL DEFAULT 'AUTO',
    "reviewerId" TEXT,
    "reviewStatus" TEXT NOT NULL DEFAULT 'PENDING',
    "isPublic" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Question_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "QuestionOption" (
    "id" TEXT NOT NULL,
    "questionId" TEXT NOT NULL,
    "orderIndex" INTEGER NOT NULL,
    "optionTextUr" TEXT NOT NULL,
    "optionTextAr" TEXT,
    "isCorrect" BOOLEAN NOT NULL DEFAULT false,
    "matchingKey" TEXT,

    CONSTRAINT "QuestionOption_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AnswerKey" (
    "id" TEXT NOT NULL,
    "questionId" TEXT NOT NULL,
    "correctAnswer" JSONB,
    "rubricUr" TEXT,
    "explanationUr" TEXT NOT NULL,

    CONSTRAINT "AnswerKey_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "StudentAttempt" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "examinationId" TEXT NOT NULL,
    "attemptNumber" INTEGER NOT NULL,
    "startedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "submittedAt" TIMESTAMP(3),
    "score" INTEGER,
    "passed" BOOLEAN,
    "status" TEXT NOT NULL DEFAULT 'IN_PROGRESS',

    CONSTRAINT "StudentAttempt_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "StudentAnswer" (
    "id" TEXT NOT NULL,
    "attemptId" TEXT NOT NULL,
    "questionId" TEXT NOT NULL,
    "answer" JSONB,
    "autoScore" INTEGER,
    "teacherScore" INTEGER,
    "teacherFeedbackUr" TEXT,

    CONSTRAINT "StudentAnswer_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ExaminationResult" (
    "id" TEXT NOT NULL,
    "attemptId" TEXT NOT NULL,
    "finalScore" INTEGER NOT NULL,
    "passed" BOOLEAN NOT NULL,
    "gradedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "gradedById" TEXT,
    "reportJson" JSONB,

    CONSTRAINT "ExaminationResult_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ContentReview" (
    "id" TEXT NOT NULL,
    "lessonId" TEXT NOT NULL,
    "lessonVersionNumber" INTEGER NOT NULL,
    "type" TEXT NOT NULL,
    "reviewerId" TEXT NOT NULL,
    "outcome" TEXT,
    "arabicQuotationVerified" BOOLEAN NOT NULL DEFAULT false,
    "urduTranslationVerified" BOOLEAN NOT NULL DEFAULT false,
    "citationsVerified" BOOLEAN NOT NULL DEFAULT false,
    "copyrightVerified" BOOLEAN NOT NULL DEFAULT false,
    "reviewedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ContentReview_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ReviewAssignment" (
    "id" TEXT NOT NULL,
    "lessonId" TEXT NOT NULL,
    "reviewType" TEXT NOT NULL,
    "assigneeId" TEXT,
    "assignedById" TEXT,
    "status" TEXT NOT NULL DEFAULT 'PENDING',
    "dueAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ReviewAssignment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ReviewComment" (
    "id" TEXT NOT NULL,
    "contentReviewId" TEXT NOT NULL,
    "blockOrderIndex" INTEGER,
    "commentType" TEXT NOT NULL,
    "bodyUr" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ReviewComment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ApprovalHistory" (
    "id" TEXT NOT NULL,
    "lessonId" TEXT NOT NULL,
    "fromStatus" TEXT NOT NULL,
    "toStatus" TEXT NOT NULL,
    "actorId" TEXT,
    "noteUr" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ApprovalHistory_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Session" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "tokenHash" TEXT NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "rotatedFromId" TEXT,
    "ip" TEXT,
    "userAgent" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Session_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PasswordResetToken" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "tokenHash" TEXT NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "usedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PasswordResetToken_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "EmailVerificationToken" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "tokenHash" TEXT NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "usedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "EmailVerificationToken_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AuditLog" (
    "id" TEXT NOT NULL,
    "actorId" TEXT,
    "action" TEXT NOT NULL,
    "entityType" TEXT NOT NULL,
    "entityId" TEXT,
    "detailJson" JSONB,
    "ip" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AuditLog_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE INDEX "User_status_idx" ON "User"("status");

-- CreateIndex
CREATE UNIQUE INDEX "UserProfile_userId_key" ON "UserProfile"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "Role_key_key" ON "Role"("key");

-- CreateIndex
CREATE INDEX "Role_key_idx" ON "Role"("key");

-- CreateIndex
CREATE UNIQUE INDEX "Permission_key_key" ON "Permission"("key");

-- CreateIndex
CREATE INDEX "RolePermission_permissionId_idx" ON "RolePermission"("permissionId");

-- CreateIndex
CREATE UNIQUE INDEX "RolePermission_roleId_permissionId_key" ON "RolePermission"("roleId", "permissionId");

-- CreateIndex
CREATE INDEX "UserRole_roleId_idx" ON "UserRole"("roleId");

-- CreateIndex
CREATE INDEX "UserRole_grantedById_idx" ON "UserRole"("grantedById");

-- CreateIndex
CREATE UNIQUE INDEX "UserRole_userId_roleId_key" ON "UserRole"("userId", "roleId");

-- CreateIndex
CREATE UNIQUE INDEX "TeacherProfile_userId_key" ON "TeacherProfile"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "StudentProfile_userId_key" ON "StudentProfile"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "Institution_nameEn_instType_key" ON "Institution"("nameEn", "instType");

-- CreateIndex
CREATE INDEX "CurriculumAuthority_institutionId_idx" ON "CurriculumAuthority"("institutionId");

-- CreateIndex
CREATE INDEX "CurriculumProgram_durationYears_idx" ON "CurriculumProgram"("durationYears");

-- CreateIndex
CREATE UNIQUE INDEX "CurriculumProgram_familyKey_variantKey_key" ON "CurriculumProgram"("familyKey", "variantKey");

-- CreateIndex
CREATE UNIQUE INDEX "ProgramVariant_programId_key" ON "ProgramVariant"("programId");

-- CreateIndex
CREATE UNIQUE INDEX "ProgramVariant_familyKey_variantKey_key" ON "ProgramVariant"("familyKey", "variantKey");

-- CreateIndex
CREATE INDEX "CurriculumVersion_programId_status_idx" ON "CurriculumVersion"("programId", "status");

-- CreateIndex
CREATE INDEX "CurriculumVersion_authorityId_idx" ON "CurriculumVersion"("authorityId");

-- CreateIndex
CREATE UNIQUE INDEX "CurriculumVersion_programId_versionLabel_key" ON "CurriculumVersion"("programId", "versionLabel");

-- CreateIndex
CREATE INDEX "AcademicStage_orderIndex_idx" ON "AcademicStage"("orderIndex");

-- CreateIndex
CREATE UNIQUE INDEX "AcademicStage_programId_stageKey_key" ON "AcademicStage"("programId", "stageKey");

-- CreateIndex
CREATE INDEX "AcademicYear_stageId_idx" ON "AcademicYear"("stageId");

-- CreateIndex
CREATE UNIQUE INDEX "AcademicYear_programId_yearNumber_key" ON "AcademicYear"("programId", "yearNumber");

-- CreateIndex
CREATE INDEX "Class_academicYearId_idx" ON "Class"("academicYearId");

-- CreateIndex
CREATE INDEX "Class_teacherId_idx" ON "Class"("teacherId");

-- CreateIndex
CREATE UNIQUE INDEX "Subject_slug_key" ON "Subject"("slug");

-- CreateIndex
CREATE INDEX "Subject_groupKey_idx" ON "Subject"("groupKey");

-- CreateIndex
CREATE INDEX "Subject_nameUr_idx" ON "Subject"("nameUr");

-- CreateIndex
CREATE INDEX "Subject_nameEn_idx" ON "Subject"("nameEn");

-- CreateIndex
CREATE INDEX "ProgramSubjectMapping_subjectId_idx" ON "ProgramSubjectMapping"("subjectId");

-- CreateIndex
CREATE UNIQUE INDEX "ProgramSubjectMapping_academicYearId_subjectId_key" ON "ProgramSubjectMapping"("academicYearId", "subjectId");

-- CreateIndex
CREATE INDEX "Prerequisite_prerequisiteMappingId_idx" ON "Prerequisite"("prerequisiteMappingId");

-- CreateIndex
CREATE UNIQUE INDEX "Prerequisite_mappingId_prerequisiteMappingId_key" ON "Prerequisite"("mappingId", "prerequisiteMappingId");

-- CreateIndex
CREATE INDEX "ProgramBookMapping_bookId_idx" ON "ProgramBookMapping"("bookId");

-- CreateIndex
CREATE UNIQUE INDEX "ProgramBookMapping_subjectMappingId_bookId_key" ON "ProgramBookMapping"("subjectMappingId", "bookId");

-- CreateIndex
CREATE INDEX "MappedChapter_bookChapterId_idx" ON "MappedChapter"("bookChapterId");

-- CreateIndex
CREATE UNIQUE INDEX "MappedChapter_bookMappingId_bookChapterId_key" ON "MappedChapter"("bookMappingId", "bookChapterId");

-- CreateIndex
CREATE INDEX "Author_nameUr_idx" ON "Author"("nameUr");

-- CreateIndex
CREATE INDEX "Author_nameAr_idx" ON "Author"("nameAr");

-- CreateIndex
CREATE UNIQUE INDEX "Publisher_nameUr_key" ON "Publisher"("nameUr");

-- CreateIndex
CREATE UNIQUE INDEX "Book_slug_key" ON "Book"("slug");

-- CreateIndex
CREATE INDEX "Book_authorId_idx" ON "Book"("authorId");

-- CreateIndex
CREATE INDEX "Book_subjectId_idx" ON "Book"("subjectId");

-- CreateIndex
CREATE INDEX "Book_titleAr_idx" ON "Book"("titleAr");

-- CreateIndex
CREATE INDEX "Book_titleUr_idx" ON "Book"("titleUr");

-- CreateIndex
CREATE INDEX "Book_searchTextNormalized_idx" ON "Book"("searchTextNormalized");

-- CreateIndex
CREATE INDEX "BookEdition_publisherId_idx" ON "BookEdition"("publisherId");

-- CreateIndex
CREATE UNIQUE INDEX "BookEdition_bookId_editionLabel_key" ON "BookEdition"("bookId", "editionLabel");

-- CreateIndex
CREATE INDEX "BookSubject_subjectId_idx" ON "BookSubject"("subjectId");

-- CreateIndex
CREATE UNIQUE INDEX "BookSubject_bookId_subjectId_key" ON "BookSubject"("bookId", "subjectId");

-- CreateIndex
CREATE INDEX "BookReference_editionId_idx" ON "BookReference"("editionId");

-- CreateIndex
CREATE INDEX "BookChapter_verifiedSourceEditionId_idx" ON "BookChapter"("verifiedSourceEditionId");

-- CreateIndex
CREATE UNIQUE INDEX "BookChapter_bookId_orderIndex_key" ON "BookChapter"("bookId", "orderIndex");

-- CreateIndex
CREATE UNIQUE INDEX "Module_bookId_orderIndex_key" ON "Module"("bookId", "orderIndex");

-- CreateIndex
CREATE UNIQUE INDEX "Lesson_uniqueLessonCode_key" ON "Lesson"("uniqueLessonCode");

-- CreateIndex
CREATE INDEX "Lesson_chapterId_idx" ON "Lesson"("chapterId");

-- CreateIndex
CREATE INDEX "Lesson_moduleId_idx" ON "Lesson"("moduleId");

-- CreateIndex
CREATE INDEX "Lesson_subjectId_idx" ON "Lesson"("subjectId");

-- CreateIndex
CREATE INDEX "Lesson_publicationStatus_subjectId_idx" ON "Lesson"("publicationStatus", "subjectId");

-- CreateIndex
CREATE INDEX "Lesson_searchTextNormalized_idx" ON "Lesson"("searchTextNormalized");

-- CreateIndex
CREATE UNIQUE INDEX "Lesson_bookId_orderIndex_key" ON "Lesson"("bookId", "orderIndex");

-- CreateIndex
CREATE INDEX "LessonBlock_arabicPassageId_idx" ON "LessonBlock"("arabicPassageId");

-- CreateIndex
CREATE UNIQUE INDEX "LessonBlock_lessonId_orderIndex_key" ON "LessonBlock"("lessonId", "orderIndex");

-- CreateIndex
CREATE UNIQUE INDEX "LessonAttachment_lessonId_fileKey_key" ON "LessonAttachment"("lessonId", "fileKey");

-- CreateIndex
CREATE INDEX "ArabicPassage_lessonId_idx" ON "ArabicPassage"("lessonId");

-- CreateIndex
CREATE INDEX "ArabicPassage_editionId_idx" ON "ArabicPassage"("editionId");

-- CreateIndex
CREATE UNIQUE INDEX "UrduTranslation_arabicPassageId_key" ON "UrduTranslation"("arabicPassageId");

-- CreateIndex
CREATE INDEX "GlossaryEntry_subjectId_idx" ON "GlossaryEntry"("subjectId");

-- CreateIndex
CREATE INDEX "GlossaryEntry_searchTextNormalized_idx" ON "GlossaryEntry"("searchTextNormalized");

-- CreateIndex
CREATE UNIQUE INDEX "GlossaryEntry_termAr_subjectId_key" ON "GlossaryEntry"("termAr", "subjectId");

-- CreateIndex
CREATE INDEX "ScholarlyReference_lessonId_idx" ON "ScholarlyReference"("lessonId");

-- CreateIndex
CREATE INDEX "ScholarlyReference_bookId_idx" ON "ScholarlyReference"("bookId");

-- CreateIndex
CREATE INDEX "VideoResource_youtubeUrl_idx" ON "VideoResource"("youtubeUrl");

-- CreateIndex
CREATE INDEX "VideoResource_subjectId_idx" ON "VideoResource"("subjectId");

-- CreateIndex
CREATE INDEX "VideoResource_lessonId_idx" ON "VideoResource"("lessonId");

-- CreateIndex
CREATE UNIQUE INDEX "LessonVersion_lessonId_versionNumber_key" ON "LessonVersion"("lessonId", "versionNumber");

-- CreateIndex
CREATE INDEX "Enrollment_curriculumProgramId_idx" ON "Enrollment"("curriculumProgramId");

-- CreateIndex
CREATE UNIQUE INDEX "Enrollment_userId_curriculumProgramId_key" ON "Enrollment"("userId", "curriculumProgramId");

-- CreateIndex
CREATE INDEX "LessonProgress_userId_updatedAt_idx" ON "LessonProgress"("userId", "updatedAt");

-- CreateIndex
CREATE UNIQUE INDEX "LessonProgress_userId_lessonId_key" ON "LessonProgress"("userId", "lessonId");

-- CreateIndex
CREATE UNIQUE INDEX "ChapterProgress_userId_bookChapterId_key" ON "ChapterProgress"("userId", "bookChapterId");

-- CreateIndex
CREATE INDEX "Bookmark_userId_createdAt_idx" ON "Bookmark"("userId", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "Bookmark_userId_lessonId_blockOrderIndex_key" ON "Bookmark"("userId", "lessonId", "blockOrderIndex");

-- CreateIndex
CREATE INDEX "PersonalNote_userId_updatedAt_idx" ON "PersonalNote"("userId", "updatedAt");

-- CreateIndex
CREATE INDEX "PersonalNote_lessonId_idx" ON "PersonalNote"("lessonId");

-- CreateIndex
CREATE INDEX "LearningHistory_userId_openedAt_idx" ON "LearningHistory"("userId", "openedAt");

-- CreateIndex
CREATE INDEX "LearningHistory_lessonId_idx" ON "LearningHistory"("lessonId");

-- CreateIndex
CREATE INDEX "StudyGoal_userId_active_idx" ON "StudyGoal"("userId", "active");

-- CreateIndex
CREATE INDEX "SavedVocabulary_userId_createdAt_idx" ON "SavedVocabulary"("userId", "createdAt");

-- CreateIndex
CREATE INDEX "Examination_scope_scopeId_idx" ON "Examination"("scope", "scopeId");

-- CreateIndex
CREATE INDEX "Examination_status_idx" ON "Examination"("status");

-- CreateIndex
CREATE INDEX "Examination_subjectId_idx" ON "Examination"("subjectId");

-- CreateIndex
CREATE INDEX "Question_type_reviewStatus_idx" ON "Question"("type", "reviewStatus");

-- CreateIndex
CREATE INDEX "Question_subjectId_idx" ON "Question"("subjectId");

-- CreateIndex
CREATE INDEX "Question_lessonId_idx" ON "Question"("lessonId");

-- CreateIndex
CREATE UNIQUE INDEX "QuestionOption_questionId_orderIndex_key" ON "QuestionOption"("questionId", "orderIndex");

-- CreateIndex
CREATE UNIQUE INDEX "AnswerKey_questionId_key" ON "AnswerKey"("questionId");

-- CreateIndex
CREATE INDEX "StudentAttempt_examinationId_status_idx" ON "StudentAttempt"("examinationId", "status");

-- CreateIndex
CREATE UNIQUE INDEX "StudentAttempt_userId_examinationId_attemptNumber_key" ON "StudentAttempt"("userId", "examinationId", "attemptNumber");

-- CreateIndex
CREATE UNIQUE INDEX "StudentAnswer_attemptId_questionId_key" ON "StudentAnswer"("attemptId", "questionId");

-- CreateIndex
CREATE UNIQUE INDEX "ExaminationResult_attemptId_key" ON "ExaminationResult"("attemptId");

-- CreateIndex
CREATE INDEX "ContentReview_lessonId_idx" ON "ContentReview"("lessonId");

-- CreateIndex
CREATE INDEX "ContentReview_reviewerId_outcome_idx" ON "ContentReview"("reviewerId", "outcome");

-- CreateIndex
CREATE INDEX "ReviewAssignment_lessonId_status_idx" ON "ReviewAssignment"("lessonId", "status");

-- CreateIndex
CREATE INDEX "ReviewAssignment_assigneeId_idx" ON "ReviewAssignment"("assigneeId");

-- CreateIndex
CREATE INDEX "ReviewComment_contentReviewId_idx" ON "ReviewComment"("contentReviewId");

-- CreateIndex
CREATE INDEX "ApprovalHistory_lessonId_createdAt_idx" ON "ApprovalHistory"("lessonId", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "Session_tokenHash_key" ON "Session"("tokenHash");

-- CreateIndex
CREATE INDEX "Session_userId_expiresAt_idx" ON "Session"("userId", "expiresAt");

-- CreateIndex
CREATE UNIQUE INDEX "PasswordResetToken_tokenHash_key" ON "PasswordResetToken"("tokenHash");

-- CreateIndex
CREATE INDEX "PasswordResetToken_userId_idx" ON "PasswordResetToken"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "EmailVerificationToken_tokenHash_key" ON "EmailVerificationToken"("tokenHash");

-- CreateIndex
CREATE INDEX "EmailVerificationToken_userId_idx" ON "EmailVerificationToken"("userId");

-- CreateIndex
CREATE INDEX "AuditLog_actorId_createdAt_idx" ON "AuditLog"("actorId", "createdAt");

-- CreateIndex
CREATE INDEX "AuditLog_entityType_entityId_idx" ON "AuditLog"("entityType", "entityId");

-- CreateIndex
CREATE INDEX "AuditLog_action_createdAt_idx" ON "AuditLog"("action", "createdAt");

-- AddForeignKey
ALTER TABLE "UserProfile" ADD CONSTRAINT "UserProfile_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RolePermission" ADD CONSTRAINT "RolePermission_roleId_fkey" FOREIGN KEY ("roleId") REFERENCES "Role"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RolePermission" ADD CONSTRAINT "RolePermission_permissionId_fkey" FOREIGN KEY ("permissionId") REFERENCES "Permission"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UserRole" ADD CONSTRAINT "UserRole_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UserRole" ADD CONSTRAINT "UserRole_roleId_fkey" FOREIGN KEY ("roleId") REFERENCES "Role"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UserRole" ADD CONSTRAINT "UserRole_grantedById_fkey" FOREIGN KEY ("grantedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TeacherProfile" ADD CONSTRAINT "TeacherProfile_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "StudentProfile" ADD CONSTRAINT "StudentProfile_defaultProgramId_fkey" FOREIGN KEY ("defaultProgramId") REFERENCES "CurriculumProgram"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "StudentProfile" ADD CONSTRAINT "StudentProfile_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CurriculumAuthority" ADD CONSTRAINT "CurriculumAuthority_institutionId_fkey" FOREIGN KEY ("institutionId") REFERENCES "Institution"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProgramVariant" ADD CONSTRAINT "ProgramVariant_programId_fkey" FOREIGN KEY ("programId") REFERENCES "CurriculumProgram"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CurriculumVersion" ADD CONSTRAINT "CurriculumVersion_programId_fkey" FOREIGN KEY ("programId") REFERENCES "CurriculumProgram"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CurriculumVersion" ADD CONSTRAINT "CurriculumVersion_authorityId_fkey" FOREIGN KEY ("authorityId") REFERENCES "CurriculumAuthority"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AcademicStage" ADD CONSTRAINT "AcademicStage_programId_fkey" FOREIGN KEY ("programId") REFERENCES "CurriculumProgram"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AcademicYear" ADD CONSTRAINT "AcademicYear_programId_fkey" FOREIGN KEY ("programId") REFERENCES "CurriculumProgram"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AcademicYear" ADD CONSTRAINT "AcademicYear_stageId_fkey" FOREIGN KEY ("stageId") REFERENCES "AcademicStage"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Class" ADD CONSTRAINT "Class_academicYearId_fkey" FOREIGN KEY ("academicYearId") REFERENCES "AcademicYear"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Class" ADD CONSTRAINT "Class_teacherId_fkey" FOREIGN KEY ("teacherId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProgramSubjectMapping" ADD CONSTRAINT "ProgramSubjectMapping_academicYearId_fkey" FOREIGN KEY ("academicYearId") REFERENCES "AcademicYear"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProgramSubjectMapping" ADD CONSTRAINT "ProgramSubjectMapping_subjectId_fkey" FOREIGN KEY ("subjectId") REFERENCES "Subject"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Prerequisite" ADD CONSTRAINT "Prerequisite_mappingId_fkey" FOREIGN KEY ("mappingId") REFERENCES "ProgramSubjectMapping"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Prerequisite" ADD CONSTRAINT "Prerequisite_prerequisiteMappingId_fkey" FOREIGN KEY ("prerequisiteMappingId") REFERENCES "ProgramSubjectMapping"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProgramBookMapping" ADD CONSTRAINT "ProgramBookMapping_subjectMappingId_fkey" FOREIGN KEY ("subjectMappingId") REFERENCES "ProgramSubjectMapping"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProgramBookMapping" ADD CONSTRAINT "ProgramBookMapping_bookId_fkey" FOREIGN KEY ("bookId") REFERENCES "Book"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MappedChapter" ADD CONSTRAINT "MappedChapter_bookMappingId_fkey" FOREIGN KEY ("bookMappingId") REFERENCES "ProgramBookMapping"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MappedChapter" ADD CONSTRAINT "MappedChapter_bookChapterId_fkey" FOREIGN KEY ("bookChapterId") REFERENCES "BookChapter"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Book" ADD CONSTRAINT "Book_authorId_fkey" FOREIGN KEY ("authorId") REFERENCES "Author"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Book" ADD CONSTRAINT "Book_subjectId_fkey" FOREIGN KEY ("subjectId") REFERENCES "Subject"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "BookEdition" ADD CONSTRAINT "BookEdition_bookId_fkey" FOREIGN KEY ("bookId") REFERENCES "Book"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "BookEdition" ADD CONSTRAINT "BookEdition_publisherId_fkey" FOREIGN KEY ("publisherId") REFERENCES "Publisher"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "BookSubject" ADD CONSTRAINT "BookSubject_bookId_fkey" FOREIGN KEY ("bookId") REFERENCES "Book"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "BookSubject" ADD CONSTRAINT "BookSubject_subjectId_fkey" FOREIGN KEY ("subjectId") REFERENCES "Subject"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "BookReference" ADD CONSTRAINT "BookReference_editionId_fkey" FOREIGN KEY ("editionId") REFERENCES "BookEdition"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "BookChapter" ADD CONSTRAINT "BookChapter_bookId_fkey" FOREIGN KEY ("bookId") REFERENCES "Book"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "BookChapter" ADD CONSTRAINT "BookChapter_verifiedSourceEditionId_fkey" FOREIGN KEY ("verifiedSourceEditionId") REFERENCES "BookEdition"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Module" ADD CONSTRAINT "Module_bookId_fkey" FOREIGN KEY ("bookId") REFERENCES "Book"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Lesson" ADD CONSTRAINT "Lesson_bookId_fkey" FOREIGN KEY ("bookId") REFERENCES "Book"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Lesson" ADD CONSTRAINT "Lesson_chapterId_fkey" FOREIGN KEY ("chapterId") REFERENCES "BookChapter"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Lesson" ADD CONSTRAINT "Lesson_moduleId_fkey" FOREIGN KEY ("moduleId") REFERENCES "Module"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Lesson" ADD CONSTRAINT "Lesson_subjectId_fkey" FOREIGN KEY ("subjectId") REFERENCES "Subject"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LessonBlock" ADD CONSTRAINT "LessonBlock_lessonId_fkey" FOREIGN KEY ("lessonId") REFERENCES "Lesson"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LessonBlock" ADD CONSTRAINT "LessonBlock_arabicPassageId_fkey" FOREIGN KEY ("arabicPassageId") REFERENCES "ArabicPassage"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LessonAttachment" ADD CONSTRAINT "LessonAttachment_lessonId_fkey" FOREIGN KEY ("lessonId") REFERENCES "Lesson"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ArabicPassage" ADD CONSTRAINT "ArabicPassage_lessonId_fkey" FOREIGN KEY ("lessonId") REFERENCES "Lesson"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ArabicPassage" ADD CONSTRAINT "ArabicPassage_editionId_fkey" FOREIGN KEY ("editionId") REFERENCES "BookEdition"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UrduTranslation" ADD CONSTRAINT "UrduTranslation_arabicPassageId_fkey" FOREIGN KEY ("arabicPassageId") REFERENCES "ArabicPassage"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "GlossaryEntry" ADD CONSTRAINT "GlossaryEntry_subjectId_fkey" FOREIGN KEY ("subjectId") REFERENCES "Subject"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ScholarlyReference" ADD CONSTRAINT "ScholarlyReference_lessonId_fkey" FOREIGN KEY ("lessonId") REFERENCES "Lesson"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ScholarlyReference" ADD CONSTRAINT "ScholarlyReference_authorId_fkey" FOREIGN KEY ("authorId") REFERENCES "Author"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ScholarlyReference" ADD CONSTRAINT "ScholarlyReference_bookId_fkey" FOREIGN KEY ("bookId") REFERENCES "Book"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ScholarlyReference" ADD CONSTRAINT "ScholarlyReference_editionId_fkey" FOREIGN KEY ("editionId") REFERENCES "BookEdition"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "VideoResource" ADD CONSTRAINT "VideoResource_subjectId_fkey" FOREIGN KEY ("subjectId") REFERENCES "Subject"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "VideoResource" ADD CONSTRAINT "VideoResource_bookId_fkey" FOREIGN KEY ("bookId") REFERENCES "Book"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "VideoResource" ADD CONSTRAINT "VideoResource_chapterId_fkey" FOREIGN KEY ("chapterId") REFERENCES "BookChapter"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "VideoResource" ADD CONSTRAINT "VideoResource_lessonId_fkey" FOREIGN KEY ("lessonId") REFERENCES "Lesson"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LessonVersion" ADD CONSTRAINT "LessonVersion_lessonId_fkey" FOREIGN KEY ("lessonId") REFERENCES "Lesson"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Enrollment" ADD CONSTRAINT "Enrollment_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Enrollment" ADD CONSTRAINT "Enrollment_curriculumProgramId_fkey" FOREIGN KEY ("curriculumProgramId") REFERENCES "CurriculumProgram"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LessonProgress" ADD CONSTRAINT "LessonProgress_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LessonProgress" ADD CONSTRAINT "LessonProgress_lessonId_fkey" FOREIGN KEY ("lessonId") REFERENCES "Lesson"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ChapterProgress" ADD CONSTRAINT "ChapterProgress_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ChapterProgress" ADD CONSTRAINT "ChapterProgress_bookChapterId_fkey" FOREIGN KEY ("bookChapterId") REFERENCES "BookChapter"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Bookmark" ADD CONSTRAINT "Bookmark_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Bookmark" ADD CONSTRAINT "Bookmark_lessonId_fkey" FOREIGN KEY ("lessonId") REFERENCES "Lesson"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PersonalNote" ADD CONSTRAINT "PersonalNote_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PersonalNote" ADD CONSTRAINT "PersonalNote_lessonId_fkey" FOREIGN KEY ("lessonId") REFERENCES "Lesson"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LearningHistory" ADD CONSTRAINT "LearningHistory_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LearningHistory" ADD CONSTRAINT "LearningHistory_lessonId_fkey" FOREIGN KEY ("lessonId") REFERENCES "Lesson"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "StudyGoal" ADD CONSTRAINT "StudyGoal_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SavedVocabulary" ADD CONSTRAINT "SavedVocabulary_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SavedVocabulary" ADD CONSTRAINT "SavedVocabulary_glossaryEntryId_fkey" FOREIGN KEY ("glossaryEntryId") REFERENCES "GlossaryEntry"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Examination" ADD CONSTRAINT "Examination_curriculumProgramId_fkey" FOREIGN KEY ("curriculumProgramId") REFERENCES "CurriculumProgram"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Examination" ADD CONSTRAINT "Examination_academicYearId_fkey" FOREIGN KEY ("academicYearId") REFERENCES "AcademicYear"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Examination" ADD CONSTRAINT "Examination_subjectId_fkey" FOREIGN KEY ("subjectId") REFERENCES "Subject"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Examination" ADD CONSTRAINT "Examination_bookId_fkey" FOREIGN KEY ("bookId") REFERENCES "Book"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Examination" ADD CONSTRAINT "Examination_chapterId_fkey" FOREIGN KEY ("chapterId") REFERENCES "BookChapter"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Examination" ADD CONSTRAINT "Examination_lessonId_fkey" FOREIGN KEY ("lessonId") REFERENCES "Lesson"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Question" ADD CONSTRAINT "Question_subjectId_fkey" FOREIGN KEY ("subjectId") REFERENCES "Subject"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Question" ADD CONSTRAINT "Question_bookId_fkey" FOREIGN KEY ("bookId") REFERENCES "Book"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Question" ADD CONSTRAINT "Question_chapterId_fkey" FOREIGN KEY ("chapterId") REFERENCES "BookChapter"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Question" ADD CONSTRAINT "Question_lessonId_fkey" FOREIGN KEY ("lessonId") REFERENCES "Lesson"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "QuestionOption" ADD CONSTRAINT "QuestionOption_questionId_fkey" FOREIGN KEY ("questionId") REFERENCES "Question"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AnswerKey" ADD CONSTRAINT "AnswerKey_questionId_fkey" FOREIGN KEY ("questionId") REFERENCES "Question"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "StudentAttempt" ADD CONSTRAINT "StudentAttempt_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "StudentAttempt" ADD CONSTRAINT "StudentAttempt_examinationId_fkey" FOREIGN KEY ("examinationId") REFERENCES "Examination"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "StudentAnswer" ADD CONSTRAINT "StudentAnswer_attemptId_fkey" FOREIGN KEY ("attemptId") REFERENCES "StudentAttempt"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "StudentAnswer" ADD CONSTRAINT "StudentAnswer_questionId_fkey" FOREIGN KEY ("questionId") REFERENCES "Question"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ExaminationResult" ADD CONSTRAINT "ExaminationResult_attemptId_fkey" FOREIGN KEY ("attemptId") REFERENCES "StudentAttempt"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ContentReview" ADD CONSTRAINT "ContentReview_lessonId_fkey" FOREIGN KEY ("lessonId") REFERENCES "Lesson"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ReviewAssignment" ADD CONSTRAINT "ReviewAssignment_lessonId_fkey" FOREIGN KEY ("lessonId") REFERENCES "Lesson"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ReviewComment" ADD CONSTRAINT "ReviewComment_contentReviewId_fkey" FOREIGN KEY ("contentReviewId") REFERENCES "ContentReview"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ApprovalHistory" ADD CONSTRAINT "ApprovalHistory_lessonId_fkey" FOREIGN KEY ("lessonId") REFERENCES "Lesson"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Session" ADD CONSTRAINT "Session_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PasswordResetToken" ADD CONSTRAINT "PasswordResetToken_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EmailVerificationToken" ADD CONSTRAINT "EmailVerificationToken_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AuditLog" ADD CONSTRAINT "AuditLog_actorId_fkey" FOREIGN KEY ("actorId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
