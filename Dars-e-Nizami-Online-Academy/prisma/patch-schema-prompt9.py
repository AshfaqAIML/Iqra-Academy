#!/usr/bin/env python3
"""Prompt 9 — apply schema edits for the examination system + certificates."""
import re

SCHEMA = "prisma/schema.prisma"
s = open(SCHEMA, encoding="utf-8").read()
orig = s

# 1. Examination: public slug + configurable retake limit
s = s.replace(
    """  shuffleQuestions   Boolean  @default(true)
  shuffleOptions     Boolean  @default(true)
  status             String   @default("DRAFT") // DRAFT | ACTIVE | ARCHIVED""",
    """  shuffleQuestions   Boolean  @default(true)
  shuffleOptions     Boolean  @default(true)
  maxAttempts        Int      @default(0) // 0 = unlimited (Prompt 9 §4 retakes)
  status             String   @default("DRAFT") // DRAFT | ACTIVE | ARCHIVED
  slug               String?  @unique // public URL, e.g. mizan-as-sarf-01""",
)

# 2. Examination: certificates back-relation
s = s.replace(
    """  lesson  Lesson?          @relation(fields: [lessonId], references: [id], onDelete: SetNull)
  attempts StudentAttempt[]""",
    """  lesson  Lesson?          @relation(fields: [lessonId], references: [id], onDelete: SetNull)
  attempts StudentAttempt[]
  certificates Certificate[]""",
)

# 3. Question: explicit programme + academic-year association (Prompt 9 §5)
s = s.replace(
    """  subjectId          String?
  bookId             String?
  chapterId          String?
  lessonId           String?
  learningObjectiveUr String?""",
    """  subjectId          String?
  bookId             String?
  chapterId          String?
  lessonId           String?
  curriculumProgramId String?
  academicYearId      String?
  learningObjectiveUr String?""",
)
s = s.replace(
    """  subject Subject?         @relation(fields: [subjectId], references: [id], onDelete: SetNull)
  book    Book?            @relation(fields: [bookId], references: [id], onDelete: SetNull)
  chapter BookChapter?     @relation(fields: [chapterId], references: [id], onDelete: SetNull)
  lesson  Lesson?          @relation(fields: [lessonId], references: [id], onDelete: SetNull)""",
    """  subject Subject?         @relation(fields: [subjectId], references: [id], onDelete: SetNull)
  book    Book?            @relation(fields: [bookId], references: [id], onDelete: SetNull)
  chapter BookChapter?     @relation(fields: [chapterId], references: [id], onDelete: SetNull)
  lesson  Lesson?          @relation(fields: [lessonId], references: [id], onDelete: SetNull)
  program CurriculumProgram? @relation(fields: [curriculumProgramId], references: [id], onDelete: SetNull)
  year    AcademicYear?      @relation(fields: [academicYearId], references: [id], onDelete: SetNull)""",
)
s = s.replace(
    """  @@index([type, reviewStatus])
  @@index([subjectId])
  @@index([lessonId])""",
    """  @@index([type, reviewStatus])
  @@index([subjectId])
  @@index([lessonId])
  @@index([curriculumProgramId])
  @@index([academicYearId])""",
)

# 4. StudentAttempt: shuffled question order snapshot + server-side deadline
s = s.replace(
    """  attemptNumber  Int
  startedAt      DateTime  @default(now())
  submittedAt    DateTime?""",
    """  attemptNumber  Int
  startedAt      DateTime  @default(now())
  expiresAt      DateTime? // startedAt + timeLimitMinutes (+ grace) — server-enforced
  questionOrder  Json?     // shuffled question ids for THIS attempt (Prompt 9 §4)
  submittedAt    DateTime?""",
)

# 5. User: certificates back-relation
s = s.replace(
    """  savedVocabulary SavedVocabulary[]
  attempts        StudentAttempt[]""",
    """  savedVocabulary SavedVocabulary[]
  attempts        StudentAttempt[]
  certificates    Certificate[]""",
)

# 6. CurriculumProgram: certificates back-relation
s = s.replace(
    """  years           AcademicYear[]""",
    """  years           AcademicYear[]
  certificates    Certificate[]""",
    1,
)

# 7. New Certificate model — platform learning-completion certificates
#    (Prompt 9 §7). Clearly NOT a sanad/degree/ijazah — the disclaimer text
#    lives in the certificates dictionary module and on every certificate view.
CERTIFICATE = '''
// ============================================================================
// Group 6b — Certificates (Prompt 9 §7)
// Platform learning-completion certificates only. These are NOT recognised
// institutional sanads, degrees or Ijazah — every certificate view and the
// verification page carry the explicit disclaimer (certificates module,
// disclaimer key). Serials are public-verifiable via /verify/[serial].
// ============================================================================

model Certificate {
  id                  String    @id @default(cuid())
  serial              String    @unique // DNA-<year>-<seq> — public verification
  userId              String
  scopeType           String // PROGRAM | SUBJECT | BOOK (constants/assessment)
  curriculumProgramId String?
  subjectId           String?
  bookId             String?
  examinationId      String? // the qualifying examination, when applicable
  titleUr             String
  titleEn             String
  studentNameUr       String // frozen at issue time
  studentNameEn       String
  programmeTitleUr    String?
  programmeTitleEn    String?
  issuedAt            DateTime  @default(now())
  revokedAt           DateTime?
  issuedById          String

  user        User               @relation(fields: [userId], references: [id], onDelete: Cascade)
  program     CurriculumProgram? @relation(fields: [curriculumProgramId], references: [id], onDelete: SetNull)
  subject     Subject?           @relation(fields: [subjectId], references: [id], onDelete: SetNull)
  book        Book?              @relation(fields: [bookId], references: [id], onDelete: SetNull)
  examination Examination?       @relation(fields: [examinationId], references: [id], onDelete: SetNull)

  @@index([userId])
  @@index([scopeType])
  @@index([issuedAt])
}

'''
s = s.replace(
    """// ============================================================================
// Group 7 — Academic review & publication""",
    CERTIFICATE.lstrip("\n") + """// ============================================================================
// Group 7 — Academic review & publication""",
)

# 8. Subject + Book: certificates back-relations (required by Prisma)
s = s.replace(
    """  subject Subject?           @relation(fields: [subjectId], references: [id], onDelete: SetNull)
  book    Book?              @relation(fields: [bookId], references: [id], onDelete: SetNull)
  examination Examination?       @relation(fields: [examinationId], references: [id], onDelete: SetNull)""",
    """  subject Subject?           @relation(fields: [subjectId], references: [id], onDelete: SetNull)
  book    Book?              @relation(fields: [bookId], references: [id], onDelete: SetNull)
  examination Examination?       @relation(fields: [examinationId], references: [id], onDelete: SetNull)""",
)

# Subject back-relation: find Subject model's relation list — add certificates
s = re.sub(
    r"(model Subject \{[^}]*?)(\n  @@)",
    r"\1  certificates Certificate[]\n\2",
    s,
    count=1,
)
# Book back-relation
s = re.sub(
    r"(model Book \{[^}]*?)(\n  @@)",
    r"\1  certificates Certificate[]\n\2",
    s,
    count=1,
)

assert s != orig, "no changes applied?!"
open(SCHEMA, "w", encoding="utf-8").write(s)
print("schema edits applied")
