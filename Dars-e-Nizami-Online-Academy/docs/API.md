# API — Dars-e-Nizami Online Academy (M2)

All endpoints are Next.js Route Handlers under `/api`. Responses are uniform:
`{ ok: true, data }` or `{ ok: false, code, errorUr, ... }` (Urdu error
messages, machine-readable codes). Validation errors return 400 with
`issues[]` (Zod field paths).

## Authentication

- Session-based: opaque random token in the `dna_session` httpOnly cookie;
  only its SHA-256 is stored (`Session.tokenHash`). Argon2id password hashing.
- Every auth-dependent route re-verifies the session **server-side** via
  `requireUser` / `requirePermission` (never only frontend conditions).
- `src/proxy.ts` (Next 16 proxy, formerly middleware) additionally redirects
  unauthenticated `/admin` visits to `/login` (UX gate only).

| Method & path | Auth | Permission | Notes |
|---|---|---|---|
| POST `/api/auth/register` | public | — | rate limit 5/10min/IP; STUDENT role auto-assigned |
| POST `/api/auth/login` | public | — | rate limit 10/10min/IP; generic 401 (no user enumeration) |
| POST `/api/auth/logout` | session | — | destroys session row |
| GET `/api/auth/me` | any | — | `{ user: null }` when anonymous |
| POST `/api/auth/password-reset` | public | — | always 200; single-use hashed token (1h) |
| PUT `/api/auth/password-reset` | public | — | invalidates ALL sessions of the user |
| POST/PUT `/api/auth/verify-email` | session / token | — | 48h single-use tokens (where configured) |
| GET `/api/health` | public | — | DB connectivity probe |

## Admin — curriculum

| Method & path | Permission | Purpose |
|---|---|---|
| GET/POST `/api/admin/curriculum/programs` | `curriculum.create` | list / create programmes (unique family+variant) |
| PUT `/api/admin/curriculum/programs` | `curriculum.update` | update comparison fields (entry / depth / completion, Prompt 5) |
| POST `/api/admin/curriculum/years` | `curriculum.create` | academic year (yearNumber ≤ durationYears) |
| PUT `/api/admin/curriculum/years` | `curriculum.update` | year curriculum fields (objectives, revision units, exam structure, hours, completion) |
| POST `/api/admin/curriculum/mappings` | `curriculum.create` | programme-year ↔ subject mapping |
| PATCH `/api/admin/curriculum/mappings` | `curriculum.update` | update mapping objectives / learning hours / assessment |
| PUT `/api/admin/curriculum/mappings` | `curriculum.create` | prerequisite between mappings |
| GET/POST `/api/admin/curriculum/mappings/book` | `curriculum.update` | **shared-book rule**: prescribe a global book with mapping-owned chapter coverage |
| GET/PUT `/api/admin/curriculum/authorities` | `curriculum.create` / `curriculum.update` | source/verification records per programme syllabus (institution, publication, URL, academic year, verification status — Prompt 5 §Validation) |
| GET/POST/PUT `/api/admin/curriculum/stages` | `curriculum.create` / `curriculum.update` | academic stages (unique stageKey per programme; Prompt 6 §2) |
| GET/POST `/api/admin/curriculum/classes` | `curriculum.create` | classes inside an academic year (teacher must hold the TEACHER role) |
| GET `/api/admin/stats` | `users.view` | dashboard aggregates: 12 totals, exam statistics, lessons-by-subject, recent lessons (Prompt 6 §1) |
| POST `/api/admin/import` | per-kind (`subject.create` / `book.create` / `chapter.create`) | bulk JSON import, two-phase: `dry-run` reports row-level errors, `commit` writes valid rows only; existing records skipped, never overwritten (Prompt 6 §7) |

## Admin — catalogue & content

| Method & path | Permission | Purpose |
|---|---|---|
| GET/POST `/api/admin/subjects` | `subject.update` / `subject.create` | subject catalogue |
| POST `/api/admin/authors` | `book.create` | verified author records (no invented dates) |
| GET/POST `/api/admin/books` | `book.update` / `book.create` | global book catalogue |
| PUT `/api/admin/books` | `chapter.create` | canonical chapter list |
| POST `/api/admin/books/editions` | `book.create` | book editions (publisher, volumes, license, source reference — Prompt 6 §3) |
| GET/POST `/api/admin/lessons` | `lesson.update` / `lesson.create` | lessons with typed blocks (pairs validated pre-write; 17 block types incl. IMAGE/ATTACHMENT/MATH) |
| PUT `/api/admin/lessons/[id]` | `lesson.update` | re-write blocks (versions every save; PUBLISHED immutable) |
| POST `/api/admin/lessons/[id]/transition` | `lesson.update` (→ `lesson.publish` for PUBLISHED) | publication state machine |
| POST `/api/admin/lessons/[id]/restore` | `lesson.update` | restore a previous version (writes a NEW version with restore summary; PUBLISHED lessons must go through the correction cycle) |
| GET/POST/DELETE `/api/admin/videos` | `video.create` / `video.delete` | optional YouTube resources |

## Admin — review, users, assessments, audit

| Method & path | Permission | Purpose |
|---|---|---|
| GET/POST/PUT `/api/admin/reviews` | `review.assign` (outcome: `review.academic`/`review.language`) | assignment + outcome with verification checklist (Arabic quotation / Urdu translation / citations / copyright) |
| GET/PUT/POST `/api/admin/users` | `users.view` / `users.manage` | list / grant role / change status (suspension kills sessions) |
| POST/PUT/PATCH `/api/admin/exams` | `exam.create` | question bank (options + hashed answer key), examination configuration, status |
| POST `/api/admin/grade` | `exam.grade` | RUBRIC teacher grading; finalises attempt results |
| GET `/api/admin/audit` | `audit.view` | append-only audit trail |

## Student (ownership-scoped)

| Method & path | Purpose |
|---|---|
| GET/POST/PUT `/api/enrollments` | own enrolments; self-enrol (multi-programme, idempotent) |
| POST `/api/progress/complete` | **explicit** completion only + chapter roll-up; where an ACTIVE chapter examination is configured it must be passed first (Prompt 8 §4 — response carries `chapter.requiresAssessment`) |
| PUT `/api/progress/complete` | reading progress (not completion, lastSeenBlock → resume) |
| GET `/api/progress/overview` | the student's multi-level rollup — programme → year → subject → book → chapter → lesson, recent lessons, pending/next, exams, goal (Prompt 8 §3–4) |
| GET `/api/progress/student?userId=` | teacher-facing progress summary — **requires `progress.view.others`**; progress counts only, never private note/vocabulary contents (Prompt 8 §8) |
| GET/POST/DELETE `/api/notes` | private notes (own rows only) |
| GET/POST/DELETE `/api/bookmarks` | private bookmarks (own rows only; `kind` = BOOKMARK \| HIGHLIGHT \| REVISION — Prompt 7 §7 highlights, Prompt 8 §5 revision list) |
| GET/POST/PUT/DELETE `/api/vocabulary` | Arabic vocabulary notebook — word, Urdu/English meaning, root letters, grammatical category, source lesson, personal note (Prompt 8 §6) |
| GET/POST/PUT `/api/goals` | study planner — active goal upsert, computed streak + today/week statistics, deactivate (Prompt 8 §7) |
| GET/PATCH `/api/auth/me` | session user; self-service profile management (name, language, theme, reading prefs, learning preferences, selected programme — Prompt 8 §1) |
| GET `/api/reader/[code]` | one round trip: progress + bookmarks + highlights + revision + notes + lastSeenBlock for a lesson |
| GET `/api/books/[slug]/search?q=` | **public** in-book search over published lessons (normalized column, excerpt) |
| GET `/api/books/[slug]/progress` | completed lessons + total + last lesson (continue reading) for a book |
| GET `/api/lessons/[id]` | PUBLISHED lessons only (drafts → 404) |
| GET `/api/exams/[id]` | ACTIVE exam + own attempts |
| POST `/api/exams/[id]` | start attempt (answer key never sent; one open attempt) |
| PUT `/api/exams/[id]` | submit answers → auto-grading |

- POST `/api/auth/register` accepts an optional `initialEnrollment`
  (`curriculumProgramId` + `startYearNumber`) and `studyPreferencesUr`; account,
  STUDENT role, StudentProfile and the enrolment are created in one
  transaction (Prompt 8 §1–2).

## Public

- GET `/api/search?q=` — catalogue search with Arabic/Urdu normalisation
  (diacritics stripped, alef/yaa/taa variants unified) over `searchTextNormalized`.
- POST `/api/contact` — public contact form (Prompt 4): Zod-validated, rate
  limit 3/hour/IP, stored in `ContactMessage` (never exposed publicly);
  returns 201 with a short reference id.

## Error codes (selection)

`VALIDATION_ERROR` (400) · `INVALID_JSON` (400) · `INVALID_CREDENTIALS` (401) ·
`UNAUTHENTICATED` (401) · `FORBIDDEN` (403) · `NOT_FOUND` (404) ·
`METHOD_NOT_ALLOWED` · `ALREADY_EXISTS` / `EMAIL_TAKEN` (409) ·
`ILLEGAL_TRANSITION` (409) · `PUBLISHED_IMMUTABLE` (409) · `ORPHAN_TRANSLATION` (400) ·
`CHAPTER_BOOK_MISMATCH` (400) · `YEAR_OUT_OF_RANGE` (400) · `APPROVAL_MISSING` (409) ·
`RATE_LIMITED` (429, with `retryAfterSec`) · `INTERNAL` (500).

## Conventions

- Zod validation at every boundary (`src/lib/validation/*`); Urdu error strings.
- Rate limiting (in-memory sliding window; swap for Redis in multi-instance
  production): login 10/10min, register 5/10min, reset 3/h, attempts 20/h per user.
- Pagination on all list endpoints: `?page=&limit=` (max 100).
- Audit log for every sensitive action (`src/server/audit.ts`).
