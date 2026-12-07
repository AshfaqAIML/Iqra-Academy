# Dars-e-Nizami Online Academy — درسِ نظامی آن لائن اکیڈمی

A complete online Islamic educational institution for the Sunni Hanafi Ahl-e-Sunnat
(Barelvi) tradition: a digital madrasa, Islamic library, online classroom,
examination system and educational publishing platform. Urdu is the primary
instructional language; Arabic source texts are always paired with their Urdu
translation immediately underneath.

- Architecture documents: [`docs/`](./docs) (8 initiation documents)
- Design references: [`docs/design-references/theme-01…03`](./docs/design-references)
- Verification report: `download/prompt-2-verification-report.md` (with the session that produced it)

## Stack

| Layer | Choice |
|---|---|
| Framework | Next.js 16 (App Router) + React 19 + TypeScript |
| Styling | Tailwind CSS 4 (CSS-first tokens) |
| Fonts | Noto Nastaliq Urdu · Noto Naskh Arabic · Inter — self-hosted via `next/font` |
| Database | **PostgreSQL** (real embedded PostgreSQL 19 in the sandbox — `scripts/pg-ctl.sh`) |
| ORM | Prisma 7.10.1 (`@prisma/adapter-pg`), 61-model schema, versioned migrations |
| Auth | Session-based (Argon2id, SHA-256-hashed DB session tokens, single-use reset tokens) |
| RBAC | 9 roles × 26 permissions, server-side enforced |
| Validation | Zod at every boundary (shared schemas) |
| Testing | Playwright (UI, 110 checks) + integration suite (65 checks, disposable test DB) |

(Dependency discipline: `TECHNICAL_ARCHITECTURE.md` §2 — nothing beyond the stack table without a recorded reason.)

## Backend (M2)

- Schema: `prisma/schema.prisma` — docs: `docs/BACKEND_SCHEMA.md`
- Migrations & backups: `docs/MIGRATIONS_AND_BACKUPS.md`
- API (30 route files, 11 domains): `docs/API.md`
- Sandbox database: `/home/z/my-project/scripts/pg-ctl.sh start` → postgres on 127.0.0.1:5433
- Admin APIs need a seeded admin: `DEV_SUPERADMIN_EMAIL=… DEV_SUPERADMIN_PASSWORD=… npx tsx prisma/seed.ts`

## One design system, three selectable themes

Theme 1 **Navy & Cream** (Modern Scholarly) · Theme 2 **Parchment & Brown**
(Heritage Library) · Theme 3 **Emerald Green & Gold** (Traditional Islamic,
**default**) — token sets over a single component library
(`<html data-theme="navy" | "parchment" | "emerald">`). Switching a theme swaps
CSS custom properties only: content, navigation, functionality, RTL behaviour and
responsive layout are identical by construction. Night reading mode is a
theme-tinted overlay available in all three themes.

## Run

```bash
npm install
npm run dev     # development
npm run build   # production build (124 routes)
npm start       # production server
node ../scripts/verify-ui.mjs   # full verification suite (build first)
```

## Structure

```
src/app/          routes — public pages · student area (dashboard, study library,
                  vocabulary, goals, profile) · admin · reader · exam · search
src/components/   ui/ (primitives) · theme/ · layout/ · learn/ · reader/ · student/ · admin/
src/data/         curriculum catalogue: programmes, subjects, books, chapters, lessons, exam
src/lib/          types, theme metadata, progress (client study state)
src/server/       queries/ (catalog + student) · services · auth · http helpers
docs/             architecture documents + design references
```

### Data honesty (academic integrity)

All curriculum data is clearly labelled: draft year structures carry a visible
"مجوزہ خاکہ" (proposed outline) notice, books list only universally established
authorships, and the two demonstration lessons are marked
**ڈیمانسٹریشن** — nothing unreviewed is ever presented as complete or published.
Verified curriculum records arrive in the curriculum phase (Prompt 5) through
the CMS; backend, database and authentication arrive in Prompt 3.

## Milestone status

- **M1 — Architecture & design system: implemented.** All 16 screens live in all
  three themes; 110/110 verification checks pass (RTL, responsive 360–1280px,
  theme switching/persistence, fonts, reader controls, exam flow). See the
  verification report and `docs/DEVELOPMENT_ROADMAP.md`.
- **M2 — Database, backend, auth: implemented.** Real PostgreSQL 19 (embedded)
  + Prisma 7.10.1 with a 61-model schema and versioned migrations; session
  auth (Argon2id); 9-role RBAC enforced server-side; 30 API route files with
  Zod validation, rate limiting, audit logs; shared-book mapping rule and the
  publication state machine implemented and tested — 65/65 integration checks
  on a disposable test database. See `download/prompt-3-verification-report.md`
  and `docs/DEVELOPMENT_ROADMAP.md` §2a.
- **M3 — Complete public website: implemented.** Every programme, subject,
  book and lesson page is served from PostgreSQL through the cached query
  layer (`src/server/queries/catalog.ts`) — no hard-coded curriculum data in
  components. 8-item Urdu RTL navigation, premium homepage, 22 public pages
  (about, teachers, resources, contact with a working form, FAQ, privacy,
  terms, academic disclaimer), sitemap.xml + robots.txt, per-page metadata,
  legacy URL redirects. 212/212 UI checks (30 screens × 5 widths, 3 themes,
  link crawl, SEO assertions, DB-content assertions) + 65/65 backend
  regression. See `download/prompt-4-verification-report.md`.
- **M4 — Curricula structures: implemented.** All five programmes carry
  complete year-by-year structures in the database: 173 subject mappings
  (objectives, learning hours, assessment), 160 prescribed-book mappings with
  study scope (49-book catalogue — only works with certain authorship, no
  edition claims), 41 prerequisite mappings, and per-year objectives,
  revision units, exam structure, completion criteria and hours. The 7-year
  and 8-year variants are genuinely independent (different sequencing and
  دورۂ حدیث placement — verified by test); 3y/5y are coherent condensed
  pathways with explicit not-covered lists. Ashrafia's published 15-year
  syllabus announcement is recorded (institution + source URL + RESEARCHING
  authority); the stage structure remains a clearly-labelled proposed Academy
  curriculum until the official document is verified — nothing is attributed
  or fabricated. Dynamic comparison (`/curricula/compare`), per-programme
  curriculum documents (`/programmes/[slug]/curriculum`), source-validation
  cards, and an admin curriculum management interface. Deliverables:
  `download/prompt-5-curriculum-workbook.xlsx` (6 sheets) and
  `download/prompt-5-verification-report.md` — 252/252 UI checks, 77/77
  backend checks.
- **M5 — Academic administration & content CMS: implemented.** The whole
  institution is managed without touching source code. Admin dashboard
  (`/admin`) with the 12 real statistics from PostgreSQL (programmes, years,
  subjects, books, chapters, lessons by state, enrolled students, active
  teachers, exam statistics), the publication funnel and a lessons-by-subject
  chart. Curriculum administration (`/admin/curriculum/[slug]`): create
  programmes with duration, stages, years and classes; assign subjects to
  years and books to subject mappings; add prerequisites — plus per-year
  editors for objectives, revision units, exam structure and completion
  criteria. Book management (`/admin/library`): full records (Arabic/Urdu/
  English titles, author, subject, period, language, copyright, review
  status), chapters and editions (publisher, volumes, license, source
  reference). Lesson manager (`/admin/lessons`) and a professional block
  editor (`/admin/lessons/[id]`) with all 17 typed blocks (Arabic passages,
  Urdu translations, explanations, tables, definitions, examples, exercises,
  glossaries, summaries, callouts, footnotes, references, videos, images,
  attachments, math notation), add/remove/reorder, version-every-save and
  submit-for-review. Review desk (`/admin/reviews`): approve/reject/request
  corrections with the four-way verification checklist (Arabic quotations,
  Urdu translations, citations, copyright) and block-anchored comments;
  version history with restore (restore writes a NEW version; PUBLISHED
  lessons go through the correction cycle). Bulk import (`/admin/import`):
  JSON imports for subjects/authors/books/chapters with a mandatory-style
  dry-run report — row-level errors before anything is written, existing
  records skipped, never silently overwritten. Every endpoint is RBAC-guarded
  (per-kind permissions for imports) and audit-logged. New APIs: `/api/admin/
  stats`, curriculum `stages`/`classes`, `books/editions`,
  `lessons/[id]/restore`, `lessons/[id]` block types IMAGE/ATTACHMENT/MATH,
  `import` (dry-run/commit). 97/97 backend checks (+20 CMS) and the UI suite
  with five new admin screens.
- **M6 — Reading experience: implemented.** The main educational reading
  engine: every lesson is a 19-section structured digital-textbook page
  (تمہید → مقاصد → سابقہ معلومات → اصل عربی عبارت → اردو ترجمہ → تشریح →
  اصطلاحات → لغوی وضاحت → قواعد و تحلیل → مثالیں → تطبیقات → مباحث → خلاصہ →
  سوالات → مشقیں → حوالہ جات → مزید مطالعہ → اختیاری ویڈیو), configurable per
  subject (Sarf conjugation tables, Hadith narrator chains via the new
  NARRATORS block). Arabic passages render in Naskh with full diacritics,
  فقرہ paragraph numbering, and a provenance card (source, جزء/صفحہ, edition,
  publisher, copyright notice, verification badge); copying appends
  attribution per permissions. Translations stay visually distinct
  immediately beneath their Arabic. Signed-in students get server-persisted
  study state: passage bookmarks, highlights (new Bookmark.kind), private
  block-anchored notes, explicit completion, and a continue-where-you-stopped
  banner. Reader controls: text size, line spacing, night mode,
  distraction-free mode, print. Long lessons render in order-preserving
  40-block lazy chunks (a 220-block lesson publishes and renders — tested).
  Book pages gain public in-book search, continue-reading and
  completed/total progress; lessons show their programme→year→subject
  placement. Also fixed a caching bug found by a dedicated repro: a lesson
  page requested before publication stayed 404 for hours (ISR profile);
  the reader route now uses a minutes profile. 113/113 backend checks
  (+13 reading) and the UI suite with reader assertions.
