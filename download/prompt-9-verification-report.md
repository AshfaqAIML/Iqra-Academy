# Prompt 9 — Complete Examination & Assessment System: Verification Report

**Date:** 2026-12-07 · **Scope:** PDF "Prompt 9 — Examinations, exercises and academic assessment" (M8, Phase 4) · **Codebase:** `Dars-e-Nizami-Online-Academy/` on real PostgreSQL 19 (embedded sandbox instance, `scripts/pg-ctl.sh`)

## What was built

| Layer | Delivered |
|---|---|
| **Schema** | Migration `20261207060142_prompt9_exam_system_certificates` (additive, reversible): `Examination.slug` (unique public URL) + `maxAttempts` (0 = unlimited), `Question.curriculumProgramId`/`academicYearId`, `StudentAttempt.questionOrder` (per-attempt randomisation snapshot) + `expiresAt` (server-enforced deadline), new **`Certificate`** model with public-verifiable serials. 63 user tables + `_prisma_migrations` |
| **Services** | `exams.ts` (attempt lifecycle: start/resume, retake policy, timer + 90 s grace, autosave, lazy expiry finalisation, key-stripped student payloads), `grading.ts` (AUTO grading per question marks, teacher grading → idempotent finalisation with `ExaminationResult`, certificate hook), `reports.ts` (class/student/subject-wise, question difficulty statistics, common mistakes, weak topics, revision recommendations), `certificates.ts` (auto-issue on FINAL/SUBJECT/BOOK passes, idempotent, revocation, public verify by serial) |
| **APIs** | `GET/POST/PATCH/PUT /api/exams/[idOrSlug]` (exam view, start/resume, autosave, submit), `GET /api/exams`, `POST /api/admin/grading`, `POST/PATCH /api/admin/certificates`, `PATCH /api/admin/exams/questions` (academic review), extended `POST/PUT /api/admin/exams` (question create with programme/year linkage, exam create with slug/marks/maxAttempts/status, MATCHING position→id pair resolution) |
| **Admin CMS** | `/admin/questions` (filterable bank, per-type create forms, review approve/reject), `/admin/exams` (builder with APPROVED-question picker, marks editor, status), `/admin/grading` (teacher queue, marks-bounded scores, Urdu feedback), `/admin/reports` (all six §6 report types), `/admin/certificates` (issue/revoke, disclaimer) — all bilingual |
| **Student UI** | Rewritten `/exam/[slug]` + `ExamPlayer` (16 type renderers, server-clock countdown with auto-submit, debounced autosave with saved-at indicator, resume, question navigator, results with correct answers + explanations + teacher feedback), `/study/exams` (list + attempt history), `/certificates` + printable certificate view, **public** `/verify/[serial]`. Demo exam data (`src/data/exam.ts`) removed |
| **Content** | `prisma/seed-exams.ts` (idempotent, re-runnable): **16 questions derived strictly from the published lesson `SARF-MZ-CH01-L01`** — hard-fails if lesson material is missing; nothing invented (no Hadith/Quran references fabricated; QURANIC_VOCABULARY deliberately skipped and substituted). 11 AUTO (MCQ×3, TRUE_FALSE×2, MULTI_SELECT, FILL_BLANK×3, MATCHING verb↔مصدر, fixed-phrase AR→UR translation) + 5 RUBRIC (passage translation, UR→AR, تصرِیف completion, grammatical analysis, مصدر definition). Exam live at **`/exam/mizan-as-sarf-01`**: 33 marks, pass 18 (55 %), 20 min, 3 attempts, CHAPTER scope — the reader's completion gate resolves against it |

## Compliance with the permanent project rules

- **Rule 11 (never invent religious content):** every question traces to the published lesson's verb forms, definitions and glossary; the seed asserts all 25 lesson tokens before writing.
- **Rule 19 (never mark unreviewed material complete):** exam assembly **rejects non-APPROVED questions** (`QUESTION_MISSING`), and attempts refuse to start from selections without approved questions (`NO_APPROVED_QUESTIONS`).
- **§4 (no automatic authoritative grades for complex answers):** all descriptive types are teacher-graded; attempts finalise only when every answer is scored.
- **§7 (certificates):** every certificate view + the public verification page carries the bilingual disclaimer — platform learning-completion record, **not** a recognised sanad, degree or Ijazah; no accreditation claimed. CHAPTER-scope passes correctly issue **no** certificate.
- **Security:** answer keys and `isCorrect` are stripped server-side before any pre-submission payload reaches the client (leak-guard asserted in tests); per-student attempt isolation; rate-limited attempt starts; audit-logged admin actions.

## Verification results

| Suite | Result |
|---|---|
| `scripts/verify-prompt9.mjs` — full workflow through real APIs + UI (registration → start → autosave persistence → submit → auto-grading → teacher grading → finalisation → results persistence → retakes → admin ×4 → student ×2 → timer → certificates → public verify) | **36/36 PASS** (0 skip) — `download/prompt-9-verification-results.json` |
| `next build` (production) | **PASS** |
| Type check `tsc --noEmit` | **0 errors** |
| Dictionary parity (`node scripts/i18n-build.mjs`) | **1785 keys, EN/UR complete, 29 modules** |
| Curl matrix × `en`/`ur` (public 200; guests 307→login on all private incl. the 5 new admin sections; logged-in student 200 on exam/player/history/certificates; dev-admin 200 on all admin sections) | **All expected** |

### Issues found and fixed during verification
1. **`AUTO_GRADED_QUESTION_TYPES` was missing `TRANSLATION_AR_UR`/`QURANIC_VOCABULARY`** although the grading engine had branches for them — an AUTO-mode fixed-phrase translation question was silently treated as teacher-graded (0 auto-score + a phantom 6th pending rubric answer). Set fixed in `src/lib/constants/assessment.ts`; every consumer (validation refine, services, admin pages, grading queue filter) reads the single set.
2. **Answer-key leak in the attempt-start payload** (Prompt-3 code returned option `isCorrect`); now stripped server-side with an automated leak-guard.
3. `finaliseAttempt` ignored `teacherScore` in the completion check — fixed and covered by the smoke + workflow suites.
4. Prerender blockers on the new per-request pages (`certificates/[serial]`, `verify/[serial]`, `exam/[slug]`) — resolved with the codebase's `export const instant = false` pattern / Suspense boundaries (admin pages already conformed).

### Deliberately NOT done (honest scope)
- No FINAL-scope programme examination exists yet — programme-level exams need the full multi-year content that arrives with M10/M11; a FINAL pass is the only path to a `PROGRAM` certificate (auto-issue is implemented and unit-exercised via the SUBJECT-scope path in the workflow suite, then cleaned up).
- `QURANIC_VOCABULARY` and `ESSAY` questions are not seeded for CH1 (not authentic for this lesson's material — substituted with a glossary FILL_BLANK; ESSAY skipped as instructed by the content plan). The types are fully implemented and admin-creatable.

## Artifacts

- Report: `download/prompt-9-verification-report.md` (this file) · Raw results: `download/prompt-9-verification-results.json` · Screenshots: `download/prompt-9-screenshots/`
- Seed: `prisma/seed-exams.ts` — re-run any time: `env DATABASE_URL=… npx tsx prisma/seed-exams.ts` (idempotent, deletes + recreates its 16 questions, configures the CH1 exam)

**Status: Prompt 9 (M8 — Examinations) COMPLETE and verified. 36/36.**
