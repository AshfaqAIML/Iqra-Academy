# BACKEND_SCHEMA — Dars-e-Nizami Online Academy (M2)

> Source of truth: [`prisma/schema.prisma`](../prisma/schema.prisma) (61 models).
> Engine: **PostgreSQL** (real PostgreSQL 19 embedded in the sandbox via
> `scripts/pg-ctl.sh`; production: managed PostgreSQL). ORM: **Prisma 7.10.1**
> with the `@prisma/adapter-pg` driver adapter.
> This document maps the Prompt 3 entity catalogue onto the implementation.

## Entity catalogue → models

| Prompt 3 group | Models |
|---|---|
| Users & permissions | `User`, `UserProfile`, `Role`, `Permission`, `RolePermission`, `UserRole`, `TeacherProfile`, `StudentProfile` |
| Curricula | `Institution`, `CurriculumAuthority`, `CurriculumProgram`, `ProgramVariant`, `CurriculumVersion`, `AcademicStage`, `AcademicYear`, `Class`, `Subject`, `ProgramSubjectMapping`, `Prerequisite`, `ProgramBookMapping`, `MappedChapter` |
| Classical books | `Author`, `Publisher`, `Book`, `BookEdition`, `BookSubject`, `BookReference`, `BookChapter` |
| Lessons | `Module`, `Lesson`, `LessonBlock`, `LessonAttachment`, `ArabicPassage`, `UrduTranslation`, `GlossaryEntry`, `ScholarlyReference`, `VideoResource`, `LessonVersion` |
| Learning | `Enrollment`, `LessonProgress`, `ChapterProgress`, `Bookmark`, `PersonalNote`, `LearningHistory`, `StudyGoal`, `SavedVocabulary` |
| Assessments | `Examination`, `Question`, `QuestionOption`, `AnswerKey`, `StudentAttempt`, `StudentAnswer`, `ExaminationResult` |
| Academic review | `ContentReview`, `ReviewAssignment`, `ReviewComment`, `ApprovalHistory` |
| PublicationStatus | Lifecycle **column** on `Lesson` (state machine below) + append-only `ApprovalHistory` |
| Auth infrastructure (§3/§6) | `Session`, `PasswordResetToken`, `EmailVerificationToken`, `AuditLog` |

## Portability rule (status/type columns)

Status and type fields are `String` columns whose allowed values are defined ONCE in
`src/lib/constants/` (`users`, `curriculum`, `content`, `learning`, `assessment`,
`rbac`) and validated by **Zod** at every API boundary. No DB-level enums — the
schema stays portable across PostgreSQL/SQLite (TECHNICAL_ARCHITECTURE §3).

## The shared-book rule (Prompt 3 §2) — implemented as tested

```
Book (ONE global row) ──< ProgramBookMapping (per programme-year-subject)
                              │  isPrimary, orderIndex, objectivesUr
                              └──< MappedChapter (mapping-owned chapter coverage)
```

A book may be prescribed by many programmes; each programme independently
determines the year (via `ProgramSubjectMapping` → `AcademicYear`), the chapters
covered (`MappedChapter`), and its own objectives. Chapter IDs are validated to
belong to the mapped book (cross-book contamination → 400 `CHAPTER_BOOK_MISMATCH`).
Verified by integration test: same `bookId` mapped to the 7-year and 8-year
programmes with 3 vs 2 chapters — zero book duplication.

## Independence of the 7-year / 8-year variants

`CurriculumProgram` is unique on `(familyKey, variantKey)` — `C/SEVEN_YEAR` and
`C/EIGHT_YEAR` are separate rows with their own years, mappings, enrolments and
examinations. Nothing in a mapping table implies inheritance between them.

## Key constraints and indexes

- Unique: `User.email`; `(familyKey, variantKey)`; `(programId, yearNumber)`;
  `(academicYearId, subjectId)` on mappings; `(subjectMappingId, bookId)`;
  `(bookMappingId, bookChapterId)`; `(bookId, orderIndex)` chapters;
  `Lesson.uniqueLessonCode`; `(bookId, orderIndex)` lessons;
  `(lessonId, orderIndex)` blocks; `(userId, lessonId)` progress;
  `(userId, lessonId, blockOrderIndex)` bookmarks; `(attemptId, questionId)` answers;
  `Session.tokenHash`; `PasswordResetToken.tokenHash`.
- FKs with explicit `onDelete` (Cascade / Restrict / SetNull) — student history
  never dangles; catalogue rows use `Restrict` where deletion must be deliberate.
- Indexes: FK indexes, `titleUr/titleAr` + `searchTextNormalized` (normalised
  Arabic/Urdu search — originals never modified), `(publicationStatus, subjectId)`
  for lesson lists, `(userId, updatedAt)` for progress lists.
- Soft deletes (`deletedAt`) on catalogue/content entities.

## Publication state machine (Lesson.publicationStatus)

```
DRAFT → SUBMITTED_FOR_REVIEW → ACADEMIC_REVIEW → LANGUAGE_REVIEW → APPROVED → PUBLISHED → RETIRED
  ▲            │                    │ (assignment)        │ (assignment)         │
  └────────────┴────────────────────┴─────────────────────┴──────────────────────┘
                       (corrections → new draft version; PUBLISHED stays live)
```

- Transitions are validated in `src/server/services/publish.ts` + Zod.
- `APPROVED` requires `academicReviewStatus`; `PUBLISHED` additionally requires
  `languageReviewStatus` (both approvals — DATABASE_ARCHITECTURE §4).
- Every save snapshots blocks into `LessonVersions`; PUBLISHED lessons are
  immutable (409 `PUBLISHED_IMMUTABLE`) — corrections create a new draft.
- Every transition appends `ApprovalHistory` + `AuditLog`.

## Privacy model (database level)

`PersonalNote`, `Bookmark`, `LearningHistory`, `SavedVocabulary`, `StudentAttempt`,
`StudentAnswer` are queried exclusively through ownership-scoped code paths
(`userId: sessionUser.id` in every query). No API path enumerates another
student's private rows — verified by integration tests (student B cannot see or
delete student A's note: 404 / empty list).
