# IQRA Academy — اقرا اکیڈمی

[![Next.js 16](https://img.shields.io/badge/Next.js%2016-App%20Router-000000?logo=nextdotjs&logoColor=white)](https://nextjs.org)
[![TypeScript 5](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![PostgreSQL 19](https://img.shields.io/badge/PostgreSQL-19-4169E1?logo=postgresql&logoColor=white)](https://www.postgresql.org)
[![Prisma 7](https://img.shields.io/badge/Prisma-7-2D3748?logo=prisma&logoColor=white)](https://www.prisma.io)
[![next-intl](https://img.shields.io/badge/i18n-next--intl%20ur%20%C2%B7%20en-2D3748)](https://next-intl.dev)
[![Playwright](https://img.shields.io/badge/Playwright-UI%20%2B%20integration-2EAD33?logo=playwright&logoColor=white)](https://playwright.dev)

A complete online Islamic educational institution for the Sunni Hanafi Ahl-e-Sunnat
(Barelvi) tradition — digital madrasa, Islamic library, reading engine, examination
system and educational publishing platform in one codebase. **Urdu is the primary
instructional language**; every Arabic source text is rendered with its Urdu
translation immediately beneath it. This is a purpose-built Islamic academy
platform, not a generic LMS.

> **Repository layout** — the deployable application lives in
> [`website/`](./website) (see its
> [DEPLOYMENT.md](./website/DEPLOYMENT.md)). The repo root
> additionally holds the embedded database runtime, document pipeline and
> delivery artifacts. [Architecture documents](./progress-status) · [Academic integrity charter](./progress-status/07-governance-and-safeguarding/ACADEMIC_INTEGRITY.md)

---

## Contents

- [Key features](#key-features)
- [Product metrics](#product-metrics)
- [System architecture](#system-architecture)
- [Content production pipeline](#content-production-pipeline)
- [Editorial workflow & quality gates](#editorial-workflow--quality-gates)
- [Data model](#data-model)
- [Academic programmes](#academic-programmes)
- [Tech stack](#tech-stack)
- [Repository layout](#repository-layout)
- [Getting started](#getting-started)
- [Pipeline operations](#pipeline-operations)
- [Verification & testing](#verification--testing)
- [Academic integrity framework](#academic-integrity-framework)
- [Release status](#release-status)
- [License](#license)

---

## Key features

- **Complete Dars-e-Nizami curriculum platform** — five programme families
  (3-year, 5-year, 7-year, 8-year, 15-year), each with its own year-by-year
  structure, assessment and completion criteria. The 7-year and 8-year variants
  are *genuinely independent* (different sequencing and دورۂ حدیث placement,
  verified by test), not cosmetic copies.
- **A reading engine, not a page dump** — every lesson renders as a 19-section
  textbook page: fully vocalised Naskh Arabic with فقرہ numbering and
  provenance cards, Urdu translation visually distinct immediately beneath each
  passage, glossary, tables, examples, exercises with answer keys, plus
  server-persisted bookmarks, highlights, notes and continue-reading.
- **Academic publishing with teeth** — a four-way review gate (academic,
  language, citations, copyright) runs before anything can be published; version
  snapshots on every save; corrections always create a new version, never
  in-place edits; every transition is audit-logged.
- **Code-first content pipeline** — curriculum and lessons are typed TypeScript
  data files applied by idempotent production scripts through the *same*
  publication workflow the CMS uses. Every batch is reviewable, reproducible
  and separately measurable against the syllabus.
- **The whole institution is managed without code** — 12 admin CMS screens
  cover curriculum, library, lesson block editing, the review desk and bulk
  JSON import with dry-run reports.
- **RTL-first i18n** — Urdu primary / English supplementary via locale-prefixed
  routing; self-hosted Nastaliq (Urdu) and Naskh (Arabic) fonts; three
  selectable themes (Emerald, Navy, Parchment) and a night reading mode.
- **Examinations and student lifecycle** — enrollment, lesson/chapter progress,
  examinations, attempts and certificates are first-class domain models.
- **Integrity as schema, not policy** — verification statuses, provenance and
  recognition fields are first-class database citizens; a 20-rule academic
  charter is enforced across every development round.

## Product metrics

All figures below are read live from the database (not marketing numbers), last
verified with the current release build: **693 static pages, build exit 0**,
full UI suite **298/298**, backend suite **114/114**.

| Area | Count | Notes |
|---|---:|---|
| Programmes | **5** | 3y, 5y, 7y, 8y, 15y — the 7y and 8y variants are genuinely independent |
| Subjects | **22** | across all programme families |
| Books (catalogue) | **50** | only works with certain/verifiable authorship — no edition claims |
| Book chapters | **192** | with required-topic inventories (`requiredTopicsUr`) |
| Curriculum versions | **16** | versioned curricula per programme (`CurriculumVersion`) |
| Programme-specific coverage rows | **371** | `MappedChapter` — a chapter's role differs per programme variant |
| Lessons | **102** | **102 PUBLISHED** (63 Release 1 + 39 Release 2) · **0 DRAFT** — نحوِ میر complete |
| Lesson content blocks | **2257** | 17 typed block types, 19-section lesson structure |
| Arabic passages → Urdu translations | **123** | every passage paired, provenance-tracked |

![Release-1 lesson production status](progress-status/00-project-foundation/diagrams/release1-production-status.png)

## System architecture

RTL-first Next.js application with server-side rendering, incremental static
regeneration for published lessons, and a fully database-driven catalogue — no
hard-coded curriculum data in components.

```mermaid
flowchart TB
  U["Students · Teachers · Admins"] --> W["Next.js 16 · App Router<br/>SSR + ISR · next-intl (ur / en)"]

  subgraph APP["Application — src/app"]
    direction TB
    PUB["Public site & catalogue<br/>+ Student area & Reader"]
    CMS["Admin CMS — 12 screens<br/>curriculum · lessons · reviews · import"]
    API["API — 55 route files<br/>Zod-validated · RBAC · rate-limited · audited"]
  end

  subgraph CORE["Domain core — src/server · src/lib"]
    direction TB
    QRY["Cached catalogue queries"]
    AUTH["Session auth<br/>Argon2id + hashed tokens"]
    WFLOW["Publication state machine"]
  end

  W --> PUB & CMS --> API
  API --> QRY
  API --> AUTH
  QRY --> WFLOW
  QRY & AUTH --> ORM["Prisma 7 · adapter-pg<br/>64 models · 11 migrations"]
  ORM --> DB[("PostgreSQL 19<br/>darsacademy")]
```

| Layer | Responsibility |
|---|---|
| **Presentation** | 3 selectable themes (Emerald default, Navy, Parchment) as CSS-variable token sets over one component library; night reading mode; Nastaliq (Urdu) and Naskh (Arabic) self-hosted fonts |
| **Reader** | 19-section textbook page per lesson; Arabic passages in fully vocalised Naskh with فقرہ numbering and provenance cards; translations visually distinct beneath their Arabic; 40-block lazy rendering; server-persisted bookmarks, highlights, notes and continue-reading |
| **Admin CMS** | The whole institution is managed without code: curriculum, library, lesson block editor, review desk with four-way verification, bulk JSON import with dry-run reports |
| **API** | 55 route files across 11 domains; every mutation Zod-validated, RBAC-guarded (9 roles), rate-limited and audit-logged |
| **Data** | PostgreSQL 19 + Prisma 7 (adapter-pg) with versioned migrations; academic-integrity fields (verification statuses, provenance, recognition) are first-class schema citizens |

## Content production pipeline

Curriculum and lessons are **produced through code, not hand-edited through the
CMS**. Content lives in typed TypeScript data files, is applied by idempotent
population scripts, and flows through the same publication workflow the CMS
uses. This keeps every batch reviewable, reproducible and separately
measurable.

```mermaid
flowchart LR
  SRC["① Source research<br/>verified TOCs · page-anchored<br/>prisma/content/*.ts"] --> POP["② Structural population<br/>populate-release1-syllabus.ts<br/>idempotent upserts"]
  POP --> DB[("PostgreSQL<br/>curriculum · chapters ·<br/>planned DRAFT lessons")]
  LC["③ Lesson authoring<br/>content files — 17 block types,<br/>Arabic + Urdu pairs, exercises + keys"] --> ENG["④ Production engine<br/>lesson-production.ts<br/>shared, idempotent"]
  ENG --> DB
  DB --> VER["⑤ Verification audits<br/>verify-release1-*.mjs<br/>topic coverage · workflow integrity"]
  VER -.->|reports| DOCS["download/ · progress-status/<br/>Urdu syllabus docs · audit reports"]
```

Production order per batch:

1. **Source research** — a book's chapter inventory is verified against opened
   sources before anything is written; authorship claims are only recorded when
   certain. Academy-designed courses are labelled `ACADEMY_DESIGNED` and are
   never attributed to an institution or classical text.
2. **Structural population** — modules, chapters, required-topic inventories,
   planned DRAFT lessons and programme-specific `MappedChapter` coverage rows
   are upserted. Re-runs never regress published state.
3. **Lesson authoring** — each lesson is a complete textbook unit (Arabic
   passages labelled تعلیمی متن, immediate Urdu translations, definitions,
   tables, examples, exercises with answer keys, honest references).
4. **Production engine** — `prisma/lesson-production.ts` applies each batch
   through the real editorial workflow (below): blocks transaction, version
   snapshot, review records, approval chain, publish, audit log.
5. **Verification** — audits compute topic coverage (`requiredTopicsUr` vs
   `coveredTopicsUr`), workflow-record integrity and pairing of every Arabic
   passage with its Urdu translation, then emit Urdu syllabus documents and
   audit reports.

## Editorial workflow & quality gates

Every lesson — CMS-authored or pipeline-produced — passes the same state
machine. Versions are snapshotted on every save; PUBLISHED lessons go through
a corrections cycle that writes a **new** version, never in-place edits.

```mermaid
stateDiagram-v2
  direction LR
  [*] --> DRAFT: created in CMS or production engine
  DRAFT --> SUBMITTED_FOR_REVIEW: editor submits
  SUBMITTED_FOR_REVIEW --> ACADEMIC_REVIEW
  ACADEMIC_REVIEW --> LANGUAGE_REVIEW: academic approval
  LANGUAGE_REVIEW --> APPROVED: language approval
  APPROVED --> PUBLISHED: publish
  PUBLISHED --> DRAFT: correction cycle (new version)
```

The review desk enforces a **four-way verification checklist** before approval:

| Gate | Checks |
|---|---|
| Academic review | Arabic quotations verified against real sources; content completeness vs the chapter's required-topic inventory |
| Language review (Urdu) | Translation accuracy beneath every Arabic passage; register and terminology |
| Citations | Author, edition, page references — no fabricated attributions |
| Copyright | Source licensing and permissions |

Every state transition is recorded in `ApprovalHistory` with its actor; every
publish is written to `AuditLog`. Nothing unreviewed can be presented as
complete — the reader renders only `PUBLISHED` lessons.

## Data model

64 Prisma models organised in six groups (see
[progress-status/00-project-foundation/BACKEND_SCHEMA.md](./progress-status/00-project-foundation/BACKEND_SCHEMA.md)). Core relationships:

```mermaid
erDiagram
  CurriculumProgram ||--|{ AcademicYear : has
  CurriculumProgram ||--|{ ProgramSubjectMapping : requires
  CurriculumProgram ||--o{ CurriculumVersion : versions
  Subject ||--o{ ProgramSubjectMapping : "mapped by"
  Book ||--|{ BookChapter : contains
  Book ||--o{ ProgramBookMapping : "prescribed in"
  BookChapter ||--o{ Lesson : contains
  Module ||--o{ Lesson : groups
  Lesson ||--|{ LessonBlock : renders
  Lesson ||--o{ ArabicPassage : quotes
  ArabicPassage ||--|| UrduTranslation : "paired with"
  Lesson ||--o{ LessonVersion : snapshots
  Lesson ||--o{ ContentReview : "reviewed by"
  Lesson ||--o{ ApprovalHistory : logs
  User ||--o{ Enrollment : enrolls
  Enrollment ||--o{ LessonProgress : tracks
```

| Model group | Contents |
|---|---|
| Identity & access | `User`, `Role`, `Permission`, sessions, reset tokens — 9 roles × 26 permissions, server-side enforced |
| Curriculum | `CurriculumProgram`, `ProgramVariant`, `AcademicStage/Year`, `Class`, `Subject`, `ProgramSubjectMapping`, `Prerequisite`, `CurriculumVersion` |
| Library | `Book`, `Author`, `Publisher`, `BookEdition`, `BookChapter`, `Module`, programme mappings and `MappedChapter` coverage |
| Lessons & content | `Lesson`, `LessonBlock` (17 types), `ArabicPassage`, `UrduTranslation`, `GlossaryEntry`, `ScholarlyReference`, `LessonVersion`, media blocks |
| Editorial | `ContentReview`, `ReviewAssignment`, `ReviewComment`, `ApprovalHistory` |
| Learning & exams | `Enrollment`, `LessonProgress`, `ChapterProgress`, bookmarks, notes, vocabulary, `Examination`, `Question`, attempts, certificates, `AuditLog` |

## Academic programmes

Five programme families, each with its own year-by-year structure, objectives,
assessment and completion criteria — the **7-year and 8-year Dars-e-Nizami
variants remain genuinely independent** (different sequencing and دورۂ حدیث
placement, verified by test).

| Family | Programme | Duration | Status |
|---|---|---|---|
| A | تین سالہ درسِ نظامی (3-year) | 3 years | Academy-designed condensed pathway with explicit not-covered list |
| B | پانچ سالہ درسِ نظامی (5-year) | 5 years | Academy-designed condensed pathway |
| C | سات سالہ درسِ نظامی (7-year) | 7 years | Independent variant |
| C | آٹھ سالہ درسِ نظامی (8-year) | 8 years | Independent variant |
| D | پندرہ سالہ درسِ نظامی (15-year) | 15 years | Proposed Academy structure — institutional announcements recorded as sources, never copied as curriculum |

## Tech stack

| Layer | Choice |
|---|---|
| Framework | Next.js 16 (App Router) · React 19 · TypeScript 5 |
| Internationalisation | next-intl — `ur` (primary) / `en` (supplementary), locale-prefixed routing |
| Styling | Tailwind CSS 4 (CSS-first tokens), 3 theme token sets over one component library |
| Fonts | Noto Nastaliq Urdu · Noto Naskh Arabic · Inter — self-hosted via `next/font` |
| Database | PostgreSQL 19 (embedded sandbox instance, `scripts/pg-ctl.sh`) |
| ORM | Prisma 7.10.1 (`@prisma/adapter-pg`), 64-model schema, 11 versioned migrations |
| Auth | Session-based — Argon2id, SHA-256-hashed DB session tokens, single-use reset tokens |
| RBAC | 9 roles × 26 permissions, server-side enforced |
| Validation | Zod at every boundary (shared schemas) |
| Testing | Playwright UI suites + integration suite on a disposable test database |
| Document pipeline | Node `docx`/ReportLab-based generators for Urdu syllabus documents and audit reports (`scripts/docxgen/`) |
| Security headers | `next.config.ts` — `nosniff`, `Referrer-Policy`, `Permissions-Policy`, HSTS, CSP `frame-ancestors` (curl-verified) |

Dependency discipline: nothing beyond this table without a recorded reason
([TECHNICAL_ARCHITECTURE.md](./progress-status/00-project-foundation/TECHNICAL_ARCHITECTURE.md) §2).

## Repository layout

```text
├── website/                        # the deployable application
│   ├── src/app/                    # [locale] routes: public site, student area,
│   │                               #   reader, admin CMS, api/ (55 route files)
│   ├── src/server/                 # cached queries, domain services
│   ├── prisma/                     # schema.prisma, 11 migrations
│   │   ├── content/                # typed curriculum + lesson content files
│   │   ├── lesson-production.ts    # shared publication-workflow engine
│   │   └── *.ts                    # populate / produce / seed scripts
│   ├── scripts/                    # verify-*.mjs audit suites (P9–P12, Release 1)
│   ├── messages/                   # ur.json, en.json (next-intl)
│   └── DEPLOYMENT.md               # verified Vercel deployment guide
├── courses/                        # per-programme entry points — 5 Dars-e-Nizami
│                                   #   families; year → subject → book → chapter
│                                   #   navigation down to the actual CHAPTER-NN
│                                   #   lesson files (see courses/README.md)
├── progress-status/                # numbered project-document categories —
│                                   #   00 foundation · 01 curriculum · 03 scholarly
│                                   #   refs · 05 QA · 06 publishing · 07 governance
│                                   #   · 08 management (see progress-status/README.md)
├── scripts/                        # pg-ctl.sh, recover-env.sh, verify-ui/api suites,
│                                   #   docxgen/ document generators
├── archive/                        # superseded prompts 1-7 root snapshot (preserved,
│                                   #   not deployed — see archive/README.md)
├── pgenv/                          # embedded PostgreSQL runtime + data
├── download/                       # delivery artifacts: syllabi, audit reports
└── upload/                         # source materials (read-only inputs)
```

## Getting started

Prerequisites: Node.js 20+, npm 11+.

```bash
# 1. install the application
cd website
npm install                       # also runs `prisma generate`

# 2. start the embedded PostgreSQL (from the repo root)
cd ..
bash scripts/pg-ctl.sh start      # postgres on 127.0.0.1:5433

# 3. apply migrations and seed (inside website/)
npx prisma migrate deploy
DATABASE_URL=postgresql://z@127.0.0.1:5433/darsacademy npx tsx prisma/seed.ts

# 4. populate the catalogue, curriculum and Release-1 syllabus (idempotent)
npx tsx prisma/populate-catalog.ts
npx tsx prisma/populate-curriculum.ts
npx tsx prisma/populate-curriculum-mapping.ts
npx tsx prisma/populate-release1-syllabus.ts

# 5. run
npm run dev                       # development
npm run build                     # production build (prisma generate + next build)
npm start                         # production server
```

`DATABASE_URL` is the only required environment variable; the sandbox fallback
(`postgresql://z@127.0.0.1:5433/darsacademy`) is built in. For hosted
deployments see [DEPLOYMENT.md](./website/DEPLOYMENT.md).

## Pipeline operations

All pipeline scripts are **idempotent** — safe to re-run; published lessons are
refreshed, never duplicated or re-published.

| Command (in `website/`) | Purpose |
|---|---|
| `npx tsx prisma/populate-release1-syllabus.ts` | Apply the verified Release-1 syllabus — chapters, topic inventories, planned DRAFT lessons, coverage rows, curriculum versions |
| `npx tsx prisma/populate-release2-syllabus.ts` | Apply the verified Release-2 syllabus (نحوِ میر — Nahw Mir) — 8 chapters, 39 planned DRAFT lessons, 56 coverage rows |
| `npx tsx prisma/produce-lessons-p12.ts` | Produce the Mizan al-Sarf lessons through the publication workflow (uses the shared engine) |
| `npx tsx prisma/produce-release1-lessons.ts` | Produce the Arabic Foundations lesson batches through the publication workflow |
| `npx tsx prisma/produce-release2-lessons.ts` | Produce the نحوِ میر lesson batches (R2-6: chapters 7–8 + the matn-audit repair refresh — re-runs are idempotent) |
| `node scripts/verify-release2-matn-quotes.mjs` | Matn-quote integrity audit: every matn-sourced نحوِ میر passage anchored against the full usul.ai API corpus |
| `npx tsx prisma/populate-release3-syllabus.ts` | Populate the verified الکافیہ (Release 3) syllabus — 12 chapters, 6 modules, 61 planned DRAFT lessons, coverage rows, ریلیز-۳ versions (idempotent) |
| `node scripts/verify-release3-syllabus.mjs` | Audit the Release-3 (al-Kafiya) syllabus state — chapters, modules, lessons, coverage, versions, global integrity (38 checks) |
| `npx tsx prisma/produce-release3-lessons.ts` | Produce Release-3 (الکافیہ) lesson batches through the shared Prompt-12 editorial workflow (currently batch R3-2) |
| `node scripts/verify-release3-lessons.mjs` | Audit the produced Kafiya lessons — topic coverage, workflow records, block pairing, matn-quote verbatim integrity vs the canonical corpus (21 checks) |
| `node scripts/verify-release1-syllabus.mjs` | Audit the Release-1 syllabus — structure, coverage, integrity |
| `node scripts/verify-release2-syllabus.mjs` | Audit the Release-2 syllabus — 37 checks incl. 7y/8y coverage independence |
| `node scripts/verify-release1-lessons.mjs` | Audit lessons — per-topic coverage, review records, passage/translation pairing |
| `node scripts/verify-release2-lessons.mjs` | Audit the نحوِ میر lessons — topic coverage, workflow records, passage pairing |
| `npm run build` | Full production build (693 static pages currently) |

## Verification & testing

| Suite | Scope |
|---|---|
| Full UI suite (`scripts/verify-ui.mjs`) | 298 checks — screens × 3 themes, responsive 360–1280 px, night/reading modes, exam flow, link crawl, SEO, DB-content assertions; reports to `download/prompt-7-verification-report.md` |
| Backend suite (`scripts/verify-api.mjs`) | 114 checks on a disposable test database — migrations, auth, RBAC, rate limiting, publication state machine, search, assessment |
| Targeted checks (`scripts/m12-targeted-ui-check.mjs`) | 11 launch-readiness checks — security headers, zero overflow at 360/375 px, source-validation card, robots |
| Release audits | `verify-prompt9..12.mjs`, `verify-i18n.mjs`, `verify-release1-*.mjs` — i18n completeness, lesson production integrity, topic coverage |
| Document pipeline checks | `scripts/check-final-docs.py`, `check-syllabus-pages.py` — generated Urdu documents match database state |

**Final record (M12 close-out):** full UI suite **298/298**, backend suite
**114/114**, targeted checks **11/11**, production build **615/615 pages, exit 0**
— all on the same release build. Per-milestone history is archived in
`download/prompt-*-verification-report.md`.

## Academic integrity framework

The platform enforces a 20-rule charter
([AGENTS.md](./AGENTS.md) · [progress-status/07-governance-and-safeguarding/ACADEMIC_INTEGRITY.md](./progress-status/07-governance-and-safeguarding/ACADEMIC_INTEGRITY.md))
that governs every development round. The load-bearing rules:

- Written lessons are the primary resource; YouTube videos are optional.
- Every subject is developed against its **complete verified syllabus** — brief
  summaries are never published as complete textbook lessons.
- Classical quotations, Hadith, Quranic references, authors, editions and page
  numbers are **never invented**; Arabic passages carry provenance and
  verification status.
- An independent curriculum is **never falsely attributed** to a recognised
  institution — Academy-designed courses are labelled as such.
- Implementation, curriculum and content completeness are measured separately;
  unreviewed or incomplete material is never marked complete.

## Release status

| Milestone | Scope | State |
|---|---|---|
| M1 | Architecture & design system — 16 screens, 3 themes, RTL | ✅ Implemented |
| M2 | Database, backend, auth — 64-model schema, RBAC, 30+ APIs | ✅ Implemented |
| M3 | Complete public website — DB-driven catalogue, 22 public pages | ✅ Implemented |
| M4 | Curriculum structures — 5 programmes, 173 subject mappings, 7y/8y independence | ✅ Implemented |
| M5 | Academic administration & content CMS — 12 admin screens | ✅ Implemented |
| M6 | Reading experience — 19-section reader, provenance, study state | ✅ Implemented |
| M7–M12 | Examinations, i18n (ur/en), lesson production engine, Release-1 syllabus & lessons, QA & launch audit | ✅ Implemented |
| **Release 1** | Arabic Foundations (8 chapters, 42 lessons) + Mizan al-Sarf (5 verified chapters, 21 lessons) | ✅ **Complete — 63/63 lessons published (100%)** |
| **Release 2** | نحوِ میر (Nahw Mir) — the first nahw primer, next in the verified classical sequence | ✅ **COMPLETE — 39/39 lessons published** (R2-1…R2-6: all eight chapters); chapters 4–8 lessons quote the actual matn text from a verified digitization (proven in R2-5 to carry the FULL book). The whole-book matn-quote audit is complete (all 27 quoted passages verified sentence-by-sentence against the full text via usul.ai's API — [RELEASE2_MATN_AUDIT](./progress-status/05-assessment-and-quality-assurance/RELEASE2_MATN_AUDIT.md)); the sole remaining open item is scholarly review of religious content — see [RELEASE2_PLAN](./progress-status/06-publishing-and-production/RELEASE2_PLAN.md) |

**M12 QA & launch audit — closed.** The 9-part Prompt-13 audit
([report](./download/prompt-13-launch-audit-report.md)) surfaced and closed:
manufactured `citationsVerified` flags on 126 review records (corrected to
honest `false` — no fake approvals), a mobile header overflow defect
(74 UI failures → zero), three thin lessons upgraded to full textbook units,
and a backend regression fixed (**114/114**). The follow-up round then
configured and curl-verified the security headers, cleaned ESLint to zero
findings, and re-ran everything on the final build: **full UI suite 298/298**.

**Remaining before public go-live** (neither blocks the codebase): qualified
scholar review of the published religious content (a human step by design),
and domain/HTTPS at deployment time.

Current focus: **Release 3 (الکافیہ) in production — R3-1 + R3-2
complete: 16/61 lessons published** (chapters ۱–۴), and Release 2 (نحوِ
میر) complete at 39/39 with the whole-book matn audit green. The 25 matn
passages across the produced lessons are VERBATIM spans of the canonical
corpus (progress-status/03-scholarly-research-and-references/release3-matn-usul-kafiya.txt — the Maktabat al-Adab 2010
edition harvested from usul.ai's official API) — each verified against the
corpus with the documented normalization before production, each paired
with its Urdu translation, full editorial workflow records
(citationsVerified honestly false), and `verify-release3-lessons.mjs` is
green at 23/23. Remaining: batches R3-3…R3-8 (45 planned DRAFT lessons) +
scholar review (see [RELEASE3_PLAN](./progress-status/06-publishing-and-production/RELEASE3_PLAN.md)). Chapters 4–8 quote the
actual matn text (اعراب، حروفِ عاملہ، عمل الأفعال، الأسماء العاملة، خاتمہ —
usul.ai digitization of the Maktabat al-Faisal edition, proven in R2-5 to
carry the FULL book; no page numbers claimed across editions). The sole Release-2 open item (scholar review of
religious content) remains the human dependency. See
[progress-status/08-project-management/DEVELOPMENT_ROADMAP.md](./progress-status/08-project-management/DEVELOPMENT_ROADMAP.md) and
[progress-status/06-publishing-and-production/RELEASE2_PLAN.md](./progress-status/06-publishing-and-production/RELEASE2_PLAN.md).

---

### Documentation index

| Document | Contents |
|---|---|
| [PROJECT_OVERVIEW](./progress-status/00-project-foundation/PROJECT_OVERVIEW.md) | Product vision and scope |
| [PRODUCT_REQUIREMENTS](./progress-status/00-project-foundation/PRODUCT_REQUIREMENTS.md) | Product requirements |
| [TECHNICAL_ARCHITECTURE](./progress-status/00-project-foundation/TECHNICAL_ARCHITECTURE.md) | Stack decisions and dependency discipline |
| [DATABASE_ARCHITECTURE](./progress-status/00-project-foundation/DATABASE_ARCHITECTURE.md) | Data layer design |
| [BACKEND_SCHEMA](./progress-status/00-project-foundation/BACKEND_SCHEMA.md) | 64-model schema documentation |
| [API](./progress-status/00-project-foundation/API.md) | API domains and route reference |
| [CURRICULUM_ARCHITECTURE](./progress-status/01-curriculum-architecture/CURRICULUM_ARCHITECTURE.md) | Programme families and curriculum model |
| [MIGRATIONS_AND_BACKUPS](./progress-status/00-project-foundation/MIGRATIONS_AND_BACKUPS.md) | Migration policy and backup strategy |
| [UI_UX_DESIGN_SYSTEM](./progress-status/00-project-foundation/UI_UX_DESIGN_SYSTEM.md) | Design system, three themes, RTL rules |
| [ACADEMIC_INTEGRITY](./progress-status/07-governance-and-safeguarding/ACADEMIC_INTEGRITY.md) | The 20-rule academic charter |
| [RELEASE2_PLAN](./progress-status/06-publishing-and-production/RELEASE2_PLAN.md) | Release 2 — نحوِ میر scope, source verification, production batches |
| [DEVELOPMENT_ROADMAP](./progress-status/08-project-management/DEVELOPMENT_ROADMAP.md) | Milestones M1–M12 and release plan |

## License

No open-source licence has been declared for this repository yet. Until one is
chosen, all rights are reserved over the code and the Academy-authored
curriculum content. Classical and third-party texts referenced in lessons and
catalogued in the library retain their original rights; the platform records
the copyright/licensing status of every library resource as a matter of policy
([progress-status/07-governance-and-safeguarding/ACADEMIC_INTEGRITY.md](./progress-status/07-governance-and-safeguarding/ACADEMIC_INTEGRITY.md), rule 14).
