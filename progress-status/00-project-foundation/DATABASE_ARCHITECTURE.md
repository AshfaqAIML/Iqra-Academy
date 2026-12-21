# DATABASE_ARCHITECTURE — Dars-e-Nizami Online Academy

> Database engine, entity catalogue, integrity rules and migration policy.
> Provider rule: **PostgreSQL in production, SQLite in the development sandbox**, portable Prisma
> schema (see `TECHNICAL_ARCHITECTURE.md` §3). Status/type fields are `String` columns whose
> allowed values are defined once in `src/lib/constants/` and validated by Zod at every boundary.

---

## 1. Design principles

1. **A book is shared; a mapping is programme-specific.** Books, Authors, Chapters and Lessons
   are global catalogue entities. Everything programme-specific (which year a book is studied,
   which chapters are covered, which lessons are assigned, learning objectives, assessment
   requirements) lives in curriculum **mapping** entities. A book is never duplicated because
   two programmes use it.
2. **The four programme families and the 7/8-year variants are structurally independent** —
   separate `CurriculumPrograms` records; nothing in a mapping table implies inheritance between
   a seven-year and an eight-year programme.
3. **Opening a lesson is not completing it.** Progress writes happen only on explicit student
   action (or a passed assessment where configured).
4. **No hard-coded sample records substitute for architecture.** The schema is the source of
   truth; seed scripts exist only for roles/permissions, reference taxonomies and (clearly
   marked) development data.
5. **Everything reviewable is versioned.** Lessons keep `LessonVersions`; approvals keep
   `ApprovalHistory`; no silent overwrites of published content.
6. Soft deletes (`deletedAt`) for catalogue and content entities so student history never
   dangles; referential integrity enforced by foreign keys with explicit cascade rules.
7. Urdu, Arabic and transliteration fields are separate columns (`titleUr`, `titleAr`,
   `titleEn`) — never overloaded into one column or JSON.

## 2. Entity groups (Prompt 3 catalogue)

### 2.1 Users and permissions

| Entity | Purpose / key fields | Relationships |
|---|---|---|
| `Users` | `email` (unique), `passwordHash`, `status`, `emailVerifiedAt` | 1-1 `UserProfile`; 1-N `UserRoles` |
| `UserProfiles` | `displayName`, `preferredLanguageUr|en`, `theme`, defaults | 1-1 `User` |
| `Roles` | `key` (9 roles: `SUPER_ADMIN`, `ACADEMIC_DIRECTOR`, `CURRICULUM_ADMIN`, `SUBJECT_AUTHOR`, `ARABIC_PROOFREADER`, `URDU_EDITOR`, `ACADEMIC_REVIEWER`, `TEACHER`, `STUDENT`), `nameUr`, `description` | M-N `Permissions` |
| `Permissions` | `key` (`curriculum.create`, `lesson.publish`, `exam.grade`, …), `nameUr` | M-N `Roles` |
| `UserRoles` | granted-by, granted-at | `User` ↔ `Role` |
| `TeacherProfiles` | `bioUr`, `subjects`, `visibility` | 1-1 `User` (public teacher directory source) |
| `StudentProfiles` | `studyPreferences`, `defaultProgramme` | 1-1 `User` |

### 2.2 Curricula (programmes, stages, years, subjects, mappings)

| Entity | Purpose / key fields | Relationships |
|---|---|---|
| `Institutions` | verified institution records (`nameUr`, `nameEn`, `type`: university/board/madrasa, `verifiedAt`, source URL/document) | 1-N `CurriculumVersions` |
| `CurriculumAuthorities` | who defines a curriculum version (institution vs Academy) with evidence | N-1 `Institutions` (nullable for Academy-designed) |
| `CurriculumPrograms` | one row per selectable programme — 3-year, 5-year, 7-year, 8-year, 15-year; `family` (A/B/C/D), `titleUr/En`, `durationYears`, `classification` (`INSTITUTIONAL_VERIFIED` / `BOARD_PRESCRIBED` / `ACADEMY_DESIGNED`), `recognitionStatusUr` | 1-N `ProgramVariants`, `AcademicYears`, versions |
| `ProgramVariants` | variant metadata inside a family — `family C: SEVEN_YEAR` vs `EIGHT_YEAR`; each variant resolves to its **own** `CurriculumProgram` record (independence rule) | N-1 family record |
| `AcademicStages` | stage ladder for staged programmes (15-year: `PREPARATORY, PRIMARY, SECONDARY, ALIMIYYAH, FAZILAT`) — configurable, ordered | N-1 `CurriculumProgram`; 1-N `AcademicYears` |
| `AcademicYears` | `programId`, `stageId?`, `yearNumber` (1..N), `objectivesUr`, `completionCriteriaUr` | 1-N `ProgramSubjectMappings` |
| `Classes` | class/group records within a year (teacher assignment) | N-1 `AcademicYear`; 1-N `Enrollments` |
| `Subjects` | global 22-subject taxonomy (Quran & Tajweed → research methodology); `nameUr/Ar/En`, `slug`, `descriptionUr`, `defaultLessonSections` (JSON — configurable sections per subject) | M-N books via `BookSubjects`; 1-N `ProgramSubjectMappings` |
| `ProgramSubjectMappings` | **the core mapping entity**: programme-year ↔ subject; `yearId`, `subjectId`, `objectivesUr`, `learningHours`, `prerequisiteMappingId?`, `assessmentRequirements` | 1-N `ProgramBookMappings` (see §3) |
| `Prerequisites` | subject/lesson-level prerequisites across mappings | links mappings |

Uniqueness: one mapping per (year, subject); `CurriculumProgram` uniqueness on
`(family, variantKey)`. Subjects are never copied per programme — only mapped.

### 2.3 Classical books (catalogue — shared, global)

| Entity | Purpose / key fields | Relationships |
|---|---|---|
| `Authors` | `nameAr/Ur/En`, scholarly background, **verified life dates only** (`birthYear?`, `deathYear?`, `verifiedAt`) — never invented | 1-N `Books` |
| `Publishers` | publisher records for editions | 1-N `BookEditions` |
| `Books` | `titleAr/Ur/En`, `authorId`, `subjectId` (primary), `historicalPeriod`, `descriptionUr`, `originalLanguage`, `copyrightStatus`, `academicImportanceUr` | 1-N `BookEditions`, `BookChapters`; M-N `Subjects` via `BookSubjects` |
| `BookEditions` | `publisherId`, `year`, `volumeCount`, `editionNotes`, `sourceReference`, `licenseStatus` | 1-N `BookReferences` |
| `BookSubjects` | secondary subject classification | `Book` ↔ `Subject` |
| `BookReferences` | provenance for each edition (document/URL, verification status) | N-1 `BookEdition` |
| `BookChapters` | `bookId`, `orderIndex`, `titleAr/Ur`, `verifiedSource` (which edition's TOC this came from) | 1-N module/lesson links |

### 2.4 Lessons (content)

| Entity | Purpose / key fields | Relationships |
|---|---|---|
| `Modules` | grouping inside a book for long courses (`bookId`, `orderIndex`, `titleUr`) | 1-N `Lessons` |
| `Lessons` | `chapterId?`, `moduleId?`, `orderIndex`, `titleUr`, `estimatedDurationMinutes`, `learningObjectivesUr` (JSON), `prerequisites`, `academicReviewStatus`, `languageReviewStatus`, `sourceVerificationStatus`, `publicationStatus`, `uniqueLessonCode` (stable ID, e.g. `SARF-MZ-CH01-L03`) | 1-N `LessonBlocks`, `LessonVersions` |
| `LessonBlocks` | ordered typed content blocks: `type` (`ARABIC_PASSAGE`, `URDU_TRANSLATION`, `EXPLANATION_UR`, `EXAMPLE`, `TABLE`, `DEFINITION`, `EXERCISE`, `GLOSSARY`, `FOOTNOTE`, `REFERENCE`, `EDITOR_NOTE`, `VIDEO`), `orderIndex`, `data` (JSON payload per type), `dir`/`lang` | N-1 `Lesson`; pair key `arabicPassageId` links a translation block to its Arabic block |
| `ArabicPassages` | normalised storage of Arabic source text: `textAr` (with diacritics), `volume`, `page`, `chapter`, `editionId`, `verificationStatus` | referenced by blocks; 1-1 `UrduTranslations` |
| `UrduTranslations` | `textUr`, `translator`, `translationLicense` | N-1 `ArabicPassages` |
| `GlossaryEntries` | `termAr`, `urduMeaning`, `urduDefinition`, `englishEquivalent?`, `rootLetters`, `grammaticalCategory`, `subjectId`, `example`, `relatedTerms`, `source` | global dictionary; linked from lessons |
| `ScholarlyReferences` | `lessonId`, `authorId?`, `bookId?`, `editionId?`, `volume`, `page`, `chapter`, `sourceUrl?`, `copyrightStatus`, `verificationStatus` — **only verified records** | N-1 `Lesson` |
| `VideoResources` | `youtubeUrl`, `titleUr`, `channelName`, `thumbnailUrl`, `language`, `subjectId`, `bookId?`, `chapterId?`, `lessonId?` | optional supplements |
| `LessonAttachments` | files (S3 keys), license metadata | N-1 `Lesson` |
| `LessonVersions` | full block snapshots: `versionNumber`, `editorId`, `editedAt`, `changeSummaryUr`, `snapshot` (JSON) | N-1 `Lesson` |

### 2.5 Learning (student activity)

| Entity | Purpose / key fields | Relationships |
|---|---|---|
| `Enrollments` | `userId`, `curriculumProgramId`, `startYearNumber`, `status` (active/completed/paused) — multi-programme enrolment permitted | 1-N progress |
| `LessonProgress` | `userId`, `lessonId`, `status` (not_started/in_progress/completed), `completedAt`, `secondsSpent`, **`completedExplicitly`** flag | unique (user, lesson) |
| `ChapterProgress` / module/subject level | rolled-up states computed + persisted for reporting | keyed by scope |
| `Bookmarks` | `userId`, `lessonId`, `blockOrderIndex`, `note?` | private per user |
| `PersonalNotes` | `userId`, `lessonId`, `blockOrderIndex?`, `bodyUr` | private per user |
| `LearningHistory` | `userId`, `lessonId`, `openedAt`, `lastSeenBlock` (continue-where-stopped) | private per user |
| `StudyGoals` | `userId`, `targetLessonsPerDay/Week`, time-boxed, streak counters | — |
| `SavedVocabulary` | `userId`, `glossaryEntryId?` or inline (`wordAr`, `meaningUr`, `rootLetters`, `grammaticalCategory`, `sourceLessonId`, `personalNote`) | personal notebook |

### 2.6 Assessments

| Entity | Purpose / key fields | Relationships |
|---|---|---|
| `Examinations` | `scope` (LESSON/CHAPTER/MODULE/SUBJECT/BOOK/YEAR/FINAL), `scopeId`, `questionSelection` (bank size, randomisation seed policy), `timeLimitMinutes`, `totalMarks`, `passingScore`, `retakePolicy`, `shuffle` flags | 1-N `StudentAttempts` |
| `Questions` | `type` (16 types: MCQ, multi-select, true/false, fill-blank, matching, short, long, Arabic translation, Urdu translation, Arabic grammatical analysis, i'rab, Sarf conjugation, Fiqh problem-solving, Hadith explanation, Quranic vocabulary, essay), `bodyUr` (+`bodyAr` where the prompt is Arabic), links to programme/year/subject/book/chapter/lesson, `learningObjectiveUr`, `difficultyLevel`, `gradingMode` (AUTO/RUBRIC), `reviewerId`, `reviewStatus` | 1-N `QuestionOptions` |
| `QuestionOptions` | MCQ/matching option payloads, correctness flags | N-1 `Question` |
| `AnswerKeys` | correct answer / rubric (`rubricUr` for teacher grading), `explanationUr` | N-1 `Question` |
| `StudentAttempts` | `userId`, `examinationId`, `startedAt`, `submittedAt`, `score`, `passed`, attempt number | 1-N `StudentAnswers` |
| `StudentAnswers` | `attemptId`, `questionId`, `answer` (JSON), `autoScore?`, `teacherScore?`, `teacherFeedbackUr` | N-1 attempt |
| `ExaminationResults` | finalised results per attempt + reporting rollups (subject/class statistics) | N-1 attempt |

### 2.7 Academic review & publication

| Entity | Purpose / key fields | Relationships |
|---|---|---|
| `PublicationStatus` | lesson lifecycle states (see §4 state machine) — stored on `Lessons`; history in `ApprovalHistory` | — |
| `ContentReviews` | review instance per lesson version: `type` (`ACADEMIC` / `LANGUAGE_AR` / `LANGUAGE_UR`), `reviewerId`, `outcome` (APPROVED/REJECTED/CORRECTIONS_REQUESTED), `reviewedAt` | 1-N `ReviewComments` |
| `ReviewAssignments` | routing lessons to eligible reviewers by role/subject | review queue source |
| `ReviewComments` | comments anchored to `blockOrderIndex`, `type` (translation check, quotation check, citation check, copyright check) | N-1 `ContentReviews` |
| `ApprovalHistory` | append-only log: `lessonId`, `fromStatus`, `toStatus`, `actorId`, `timestamp` | audit trail |

## 3. The shared-book rule (worked example)

**Noor-ul-Idah** (نور الإضاح) is prescribed in the 5-year programme (Year 3), the 8-year
programme (Year 4) and the 15-year programme (Alimiyyah stage, Year 9):

```
Books            → ONE row: { titleAr: "نور الإضاح", authorId: Zakariyya al-Ansari, subjectId: HANAFI_FIQH }
BookChapters     → ONE canonical chapter list (per verified edition)
ProgramSubjectMappings:
  5-year  Y3  Fiqh  ┐
  8-year  Y4  Fiqh  ├─ each row points at the SAME book, but carries its own:
  15-year Y9  Fiqh  ┘   chaptersCovered[], lessonsAssigned[], objectivesUr, assessmentRequirements
```

Chapter coverage is stored as mapping-owned link rows (`ProgramBookMappings` →
`MappedChapters`), not by copying chapters. If the 8-year programme covers fewer chapters, only
its mapping rows change — the book catalogue is untouched.

## 4. Publication state machine (lesson lifecycle)

```
DRAFT → SUBMITTED_FOR_REVIEW → ACADEMIC_REVIEW → LANGUAGE_REVIEW → APPROVED → PUBLISHED
                 ▲                    │ (rejections / corrections)        │
                 └────────────────────┴───────────────────────────────────┘
                          (new draft version; PUBLISHED stays live until replaced)
```

Separate academic and language approvals are **both required where configured**; reviewers may
approve, reject, request corrections and comment per passage; Arabic quotation, Urdu translation
and citation verification are explicit checklist fields on `ContentReviews`. Only `PUBLISHED`
lessons are visible to students. Published content is never silently overwritten — corrections
produce a new version that re-enters review.

## 5. Constraints, indexes, performance

- **Unique constraints:** user email; `(family, variantKey)` on programmes; `(yearId, subjectId)` on mappings; `(userId, lessonId)` on `LessonProgress`; `(attemptId, questionId)` on `StudentAnswers`; lesson `uniqueLessonCode`.
- **Check constraints (app-level, cross-provider):** ordered `orderIndex ≥ 1`; year numbers within programme duration; marks/scores non-negative; status values within allowed lists.
- **Indexes:** every FK; `titleUr/titleAr/titleEn` + description columns for search; `slug` unique on subjects/books; `(publicationStatus, subjectId)` lesson lists; `(userId, updatedAt)` progress lists; Arabic normalised search column (`searchTextNormalized`) maintained alongside originals (originals never modified).
- **Performance:** paginated endpoints everywhere; lesson blocks fetched per page (`blockOrderIndex` ranges) for very long lessons — order preserved, typography unaffected; reporting rollups persisted rather than recomputed.

## 6. Migration, seeding and backup policy

1. Schema history via `prisma migrate`; every migration reviewed for reversibility before merge; destructive changes require a documented data-preservation plan (Prompt 3 §7).
2. Seed scripts limited to: roles/permissions, the 22-subject taxonomy, institutional records **only with verified sources**, and clearly flagged development fixtures (never a substitute for real curriculum population — Prompt 11 does that through the CMS).
3. Backup documentation: pre-migration snapshot, scheduled backups in production, restore rehearsal.
4. Student progress and content data are never reset in any migration; test runs use disposable databases.

## 7. Privacy model (database level)

All private rows (`PersonalNotes`, `Bookmarks`, `LearningHistory`, `SavedVocabulary`,
`StudentAttempts`, `StudentAnswers`) are queried through ownership-scoped repository methods —
no API path exists that enumerates another student's private data. Teacher access to student
progress is granted per class through `Classes` membership only. Administrative reads of
student records are audit-logged.
