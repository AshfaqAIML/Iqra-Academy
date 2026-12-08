# MIGRATIONS_AND_BACKUPS — Dars-e-Nizami Online Academy (M2)

## Migration history

| Migration | Contents |
|---|---|
| `prisma/migrations/20261205062650_init/` | Full initial schema — 61 tables, FK constraints, unique constraints, indexes |
| `prisma/migrations/20261206141243_add_contact_messages/` | `ContactMessage` (public contact form storage) |
| `prisma/migrations/20261206141341_add_programme_public_fields/` | public programme presentation fields (entry requirements, depth, completion) |
| `prisma/migrations/20261206154139_add_curriculum_source_and_comparison_fields/` | curriculum source/validation + comparison fields |
| `prisma/migrations/20261207093000_reader_sections_and_highlights/` | reader section structure + passage highlights |
| `prisma/migrations/20261207021038_prompt8_student_learning/` | Prompt 8 — `SavedVocabulary.meaningEn` + `sourceLessonId` FK (SetNull) + index; reversible (drop FK, index, column) |
| `prisma/migrations/20261207031733_bilingual_interface_fields/` | Bilingual platform — `CurriculumProgram` English admin fields, `AcademicStage.titleEn`, `AcademicYear.titleEn` (nullable; backfill: `npx tsx prisma/backfill-english.ts`) |
| `prisma/migrations/20261207060142_prompt9_exam_system_certificates/` | Prompt 9 — examination system + certificates: `Examination.slug` (unique) + `maxAttempts`, `Question.curriculumProgramId`/`academicYearId` (programme/year association), `StudentAttempt.questionOrder` (per-attempt randomisation snapshot) + `expiresAt` (server-enforced time limit), new `Certificate` model (public-verifiable serials); purely additive, reversible |
| `prisma/migrations/20261207120000_prompt10_library_resources/` | Prompt 10 — library & resource centre: `Author.slug` (unique, backfilled from nameEn in-migration), `GlossaryEntry.category`/`exampleUr`/`relatedTermIds` (the 8 classical-science categories + cross-links), `VideoPlaylist` model, `VideoResource` full metadata (titleEn, thumbnail, language enum, description, playlist + position, externalUrl, copyright + publication status, updatedAt; `languageUr` replaced — 0 rows existed). RBAC: new `glossary.manage` permission + `video.create`/`video.delete` granted to TEACHER; purely additive, reversible |
| `prisma/migrations/20261208042053_prompt11_curriculum_coverage_fields/` | Prompt 11 — `CurriculumProgram.coveredScopeUr`/`notCoveredUr` (§6 covered/not-covered statements for the five variants) |
| `prisma/migrations/20261208060000_prompt12_lesson_production_engine/` | Prompt 12 — production engine: `BookChapter.requiredTopicsUr` + `Lesson.coveredTopicsUr` (Part 7 topic coverage; purely additive, reversible) |

- Managed by `prisma migrate` (`prisma.config` in `prisma7.config.ts`,
  `DATABASE_URL` from `.env`).
- Applied and verified on **real PostgreSQL 19** (sandbox) — 65 tables including
  `_prisma_migrations` (64 user tables).
- Prisma shadow database is created automatically by the superuser of the
  embedded instance during `migrate dev`.

## Reversibility

- The initial migration is fully reversible (`DROP TABLE` in dependency order —
  reviewed in the generated SQL). Policy: every future migration is reviewed for
  reversibility before merge; destructive changes require a documented
  data-preservation plan (roadmap gate).
- Student progress and content data are **never reset** in any migration; test
  runs use disposable databases (below).

## Sandbox PostgreSQL (real engine, not SQLite)

ADR-2 amendment: the development sandbox now runs a REAL embedded PostgreSQL 19
(better than the originally planned SQLite dev path — same engine as production).

```bash
/home/z/my-project/scripts/pg-ctl.sh init       # once — initdb the data dir
/home/z/my-project/scripts/pg-ctl.sh start      # start on 127.0.0.1:5433
/home/z/my-project/scripts/pg-ctl.sh stop
/home/z/my-project/scripts/pg-ctl.sh createdb darsacademy
/home/z/my-project/scripts/pg-ctl.sh sql darsacademy "SELECT 1"
```

- Data dir `pgenv/data` persists across sandbox sessions; the process must be
  restarted with `start` in any session that needs the database.
- Local trust auth (sandbox-only); production uses managed PostgreSQL with
  proper credentials/TLS.

## Routine workflow

```bash
# main database (already migrated + seeded)
npm run build
DATABASE_URL=postgresql://z@127.0.0.1:5433/darsacademy npx tsx prisma/seed.ts

# schema change
#   1. edit prisma/schema.prisma
#   2. npx prisma migrate dev --name <descriptive_name>
#   3. review generated SQL for reversibility
#   4. npx prisma generate && npm run build
```

Seed scope (DATABASE_ARCHITECTURE §6.2, enforced): roles + permissions matrix,
the 22-subject taxonomy, and one env-driven dev super-admin fixture
(`DEV_SUPERADMIN_EMAIL` / `DEV_SUPERADMIN_PASSWORD`). Nothing else — real
curriculum population arrives through the CMS (Prompt 6/11).

### 20261207031733_bilingual_interface_fields

Bilingual platform (Urdu + English interface):

- New nullable English columns for STRUCTURAL/ADMINISTRATIVE catalogue
  fields only (scholarly prose is intentionally NOT translated):
  `CurriculumProgram.{descriptionEn, recognitionStatusEn, targetLearnerEn,
  academicLevelEn}`, `AcademicStage.titleEn`, `AcademicYear.titleEn`
  (`Book.titleEn`, `Author.nameEn` already existed).
- Backfill: `npx tsx prisma/backfill-english.ts` — curated English values
  (established transliterations; traditional attributions keep their
  qualification). Idempotent; run after `populate-catalog` /
  `populate-curriculum` on fresh environments.
- Interface translations live in the dictionaries (`messages/src/{en,ur}`),
  never in the database; see docs/I18N_ARCHITECTURE.md.

## Backups & restore

Production policy (documented, executed by ops on the managed instance):

1. **Pre-migration snapshot** — take a database snapshot before every
   `migrate deploy`.
2. **Scheduled backups** — managed provider automated backups (daily) +
   `pg_dump -Fc` weekly to object storage.
3. **Restore rehearsal** — quarterly: restore the latest dump into a staging
   database, run `node scripts/verify-api.mjs` (65 integration checks) against it.
4. Sandbox equivalent (no `pg_dump` binary in the embedded distribution):
   SQL-level export via the `pg` driver, e.g.
   `scripts/pg-ctl.sh sql darsacademy "COPY ... TO STDOUT"` or a full
   `SELECT pg_backup_start(...)`/filesystem copy of `pgenv/data` while stopped.

## Test database (disposable — DB doc §6.4)

`node scripts/verify-api.mjs`:
drops & recreates `darsacademy_test`, runs `prisma migrate deploy` +
seed, runs the 65-check integration suite against `next start`, then
drops the test database. The main `darsacademy` database is never touched by tests.
