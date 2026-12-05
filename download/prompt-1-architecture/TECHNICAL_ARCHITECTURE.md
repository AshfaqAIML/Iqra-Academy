# TECHNICAL_ARCHITECTURE — Dars-e-Nizami Online Academy

> Technology, application, security and deployment architecture.
> Companion documents: `PROJECT_OVERVIEW.md` · `DATABASE_ARCHITECTURE.md` ·
> `CURRICULUM_ARCHITECTURE.md` · `DEVELOPMENT_ROADMAP.md` · `ACADEMIC_INTEGRITY.md`.

---

## 1. Repository audit result (Prompt 1, first task)

Audited before writing any architecture, as required.

| Audit item | Finding |
|---|---|
| Repository structure | `AGENTS.md`, `.env`, `.gitignore` (`skills/`, `node_modules/`), empty `download/`, `upload/` (source PDF), `skills/` (agent tooling, not product code) |
| Framework & dependencies | **None** — greenfield |
| Database models & API architecture | **None** — only `.env` with `DATABASE_URL` |
| Authentication & UI components | **None** |
| Deployment configuration | **None** |
| Incomplete features / technical debt | None (no code); debt = absence of everything listed in this document |
| Reusable components & code | None |
| Existing curriculum / LMS functionality | **None** |

**Environment findings:** Node.js v24.23.0, npm 11.x, pnpm available, git 2.47.3. No PostgreSQL
server installed in the development sandbox; the provisioned `DATABASE_URL` uses the `file:`
scheme (local file database). **Conclusion:** greenfield implementation with no code to preserve;
migration-safety obligations start now — every schema change from Milestone M2 onward must be
reversible where practical and must never drop student progress or content data.

## 2. Technology stack (decision)

| Layer | Choice | Rationale |
|---|---|---|
| Framework | **Next.js (App Router) + React + TypeScript** | PDF-recommended; SSR/SSG for SEO and fast lesson pages; server components for protected data; single deployable |
| Styling | **Tailwind CSS + shadcn/ui** | PDF-recommended; token-driven design system; RTL-safe utilities with logical properties |
| Database | **PostgreSQL (production target)** via **Prisma ORM** | PDF-recommended; managed Postgres at deployment |
| Dev database | **SQLite via the same Prisma schema** | No Postgres server in sandbox; `DATABASE_URL` already `file:`; see portability rule §3 |
| Auth | Session-based authentication with Argon2/bcrypt password hashing (Auth.js or hand-rolled credentials provider with database sessions) | Role-based server-side authorization; 9 roles; no third-party identity dependency |
| Validation | Zod schemas shared by API routes, server actions and forms | Same rules on client and server |
| Editor | Tiptap (structured educational editor) | Block-level RTL/LTR control, tables, footnotes; content stored as structured JSON blocks (not raw HTML) |
| Search | PostgreSQL full-text search with Arabic/Urdu normalisation layer; dev fallback to LIKE/FTS5 | Same query interface over both providers |
| Video | YouTube privacy-conscious embeds (youtube-nocookie) | Per PDF; videos optional, admin-managed |
| File storage | S3-compatible object storage (attachments/images) | PDF-recommended; local disk fallback for dev |
| Testing | Vitest (unit), Playwright (E2E incl. RTL visual), Prisma DB tests | Required by Prompt 13 audit |

Stability rule: use **stable, mutually compatible versions**; pin exact versions in `package.json`;
upgrade deliberately. Since the repo is empty, no migration from an existing stack is needed —
the stack above is adopted as-is (the PDF's "preserve existing stack" clause does not apply to an
empty repository).

## 3. Database portability rule (SQLite dev → PostgreSQL production)

The sandbox provides a `file:` database and no Postgres server; production requires PostgreSQL.
The Prisma schema is written to run on **both providers** with a one-line `provider` switch:

1. No Prisma `enum` types (unsupported on SQLite) — status/type fields are `String` with
   application-level Zod validation and documented allowed values (single source of truth in
   `src/lib/constants/*.ts`).
2. No provider-specific column types or raw SQL in application code. Search, normalisation and
   any special queries live behind a `SearchService` interface with per-provider implementations
   (Postgres FTS in production; normalised-column LIKE search in dev).
3. No arrays, JSON columns are used only where both providers support them (Prisma `Json` on
   Postgres; serialised JSON in `TEXT` on SQLite via Prisma-compatible typing).
4. `prisma migrate` is used for schema history; the dev DB is disposable, the production DB is
   never reset (backups + reversible migrations per Prompt 3).

## 4. Application architecture

Next.js App Router with one deployable, three logical layers:

```
app/                     route layer   — (public) / (student) / (admin) route groups
src/server/services/     service layer — curriculum, lessons, enrolment, progress,
                                       assessment, search, review, glossary, library
src/server/repositories/ data access   — Prisma wrappers, typed queries
src/lib/                 shared domain — constants, Zod schemas, permissions, i18n
src/components/          UI layer      — design-system components + feature components
```

**Rendering strategy.** Public pages: ISR/static with revalidation for SEO and speed. Lesson
reader and student areas: server components fetching via services, client components only for
interactive reading controls. Admin: client-heavy with server actions. No curriculum data is
hard-coded in frontend components — all programme/subject/book/lesson data comes from the backend.

**Content model.** Lesson content is stored as **structured blocks** (JSON), each block typed
(Arabic passage, Urdu translation, explanation, example, table, exercise, glossary, reference,
video…). This is what powers: correct per-block `dir`/fonts, the Arabic-source + Urdu-translation
component pairing, subject-specific presentations, and safe rendering without raw HTML injection.

## 5. Frontend architecture

**Design tokens** (CSS variables via Tailwind theme): deep emerald (primary), warm ivory /
parchment (backgrounds), muted gold (accents), dark scholarly navy (secondary/night mode),
neutral reading surfaces. Restrained manuscript-inspired details and subtle geometric patterns;
content over decoration; no cartoon style, no loud gradients.

**Typography.**

| Script | Font | Notes |
|---|---|---|
| Urdu | Noto Nastaliq Urdu (self-hosted, woff2, `font-display: swap`) | Interface + Urdu content |
| Arabic | Noto Naskh Arabic or Amiri (self-hosted) | Classical passages, full diacritics |
| Latin | Inter (self-hosted) | Technical terminology |

Per-script font-family switching at block level. Fallback chain ends in system fonts. No text is
ever manually reversed; rendering relies on correct Unicode + `dir` attributes.

**Direction & i18n.** `<html lang="ur" dir="rtl">` default; every content block carries its own
`dir`/`lang` (Urdu rtl, Arabic rtl, English ltr). Mixed inline runs wrapped in `<bdi>` /
`unicode-bidi: isolate` so Urdu sentences containing English terms, Arabic quotations, Latin
abbreviations or numbers read correctly. Tables and navigation tested for zero horizontal
overflow at 360px. Responsive breakpoints mobile-first; reading width, text size and line-height
adjustable by the student.

**Key screens.** 16 screens defined in Prompt 2: home, curriculum directory, programme cards,
programme landing, academic year selection, subject directory, book library, book details,
chapter directory, lesson reader (centrepiece), student dashboard, admin dashboard, lesson
editor, examination interface, search results, notes & bookmarks.

## 6. Backend architecture

Services (server-only) own all business logic; routes/actions stay thin:

- `CurriculumService` — programmes, variants, stages, years, subjects, mappings, prerequisites, completion requirements, comparison
- `ContentService` — books, authors, editions, chapters, modules, lessons, blocks, versions, publishing workflow
- `EnrolmentService` + `ProgressService` — enrolments, lesson/chapter/book progress, history, goals
- `AssessmentService` — question banks, examination configuration, attempts, grading (auto + teacher), results, reports
- `ReviewService` — review assignments, comments, approvals, version restore
- `LibraryService` — catalogue, glossary, video resources, licensing records
- `SearchService` — provider-specific FTS with Arabic normalisation (alef/hamza/yaa/ta marbuta folding, diacritic stripping for search only — original text always preserved)
- `AuditService` — every sensitive administrative action recorded

Cross-cutting: Zod validation at every boundary; structured error handling; rate limiting on
auth and examination endpoints; pagination on all list endpoints; audit logging of admin actions.

## 7. Authentication & authorization

- Registration (with optional email verification where configured), login, logout, password reset, database-backed sessions with rotation, protected routes via middleware + server-side checks.
- Passwords hashed with Argon2id (bcrypt fallback); timing-safe verification; reset tokens hashed and single-use.
- **Authorization is server-side** — role checks in services and server components, never only in the UI. Route groups `(student)` / `(admin)` are guarded by middleware **and** per-action permission checks in the service layer.
- RBAC model: 9 roles × explicit permissions (`Permissions` table) so a Super Administrator can grant/revoke without code changes. Students are structurally unable to reach administrative routes or APIs.
- Rate limiting on login, registration, password reset and exam submission; account lockout thresholds.

## 8. Security architecture

| Threat | Control |
|---|---|
| Injection | Prisma parameterised queries only; Zod validation; no string-built SQL |
| XSS | Structured content blocks rendered as React nodes, never raw HTML; Tiptap output sanitised by schema-restricted nodes |
| CSRF | Same-site cookies + server actions with origin checks |
| Broken access control | Server-side permission checks per action (§7); integration tests per role |
| Secrets | `.env` never committed (gitignored); no secrets in client bundles |
| Student privacy | Private notes/bookmarks/progress scoped by ownership at query level; admin access only where authorised |
| Abuse | Rate limiting; audit logs of sensitive actions |
| Data loss | Migrations reversible where practical; backup documentation; production migration rehearsal |

## 9. Testing strategy

Unit (services, permissions, progress logic, grading, Arabic normalisation) · Integration (API +
Prisma against disposable test DB, per-role authorization) · E2E with Playwright (core student
journey, publishing workflow, examination flow, admin CMS) · RTL visual tests (Urdu/Arabic pages
at mobile/tablet/desktop widths, mixed-direction paragraphs) · Lesson reader tests (long lessons,
pagination order, progress persistence) · Examination tests (randomisation, persistence, retakes)
· CMS workflow tests (state transitions, versioning, bulk import validation). No phase proceeds
while critical tests fail (checkpoint rule).

## 10. Deployment architecture

- **Target:** Vercel-compatible Next.js deployment + managed PostgreSQL (per PDF) + S3-compatible storage; HTTPS/domain readiness.
- **Dev sandbox:** Next.js dev server + Prisma/SQLite (`DATABASE_URL=file:…`) + local `uploads/` storage fallback. Dev data is disposable; production data is not.
- **Migration policy:** schema history via `prisma migrate`; migration plan documented before any production change; backups before migration; migrations reversible where practical; existing users/records/content always preserved.
- **Environment:** `DATABASE_URL`, `SESSION_SECRET`, storage credentials via environment variables only; a `.env.example` documents required keys without real values. Secrets are never committed.
- **Operations:** error logging; health checks; DB backup procedures; search indexing step after content publication.

## 11. Project structure

```
docs/                     architecture documents (this folder)
prisma/                   schema.prisma + migrations/
public/fonts/             Nastaliq, Naskh, Latin fonts (self-hosted)
src/app/(public)/         home, about, curricula, subjects, books, teachers, resources, contact, legal
src/app/(student)/        dashboard, enrolment, lesson reader, library, examinations, planner
src/app/(admin)/          dashboard, curriculum, books, lessons editor, review queues, questions, reports
src/components/           design system (buttons, cards, callouts, arabic-block, urdu-block, reader, …)
src/lib/                  constants, zod schemas, permissions, i18n, fonts
src/server/              services + repositories + auth
scripts/                  seed, bulk-import validation, verification reports
tests/                    unit / integration / e2e
```

## 12. Key decisions (ADR summary)

| # | Decision | Why |
|---|---|---|
| ADR-1 | Greenfield Next.js stack per PDF recommendation | Empty repo; no existing stack to preserve |
| ADR-2 | SQLite dev / PostgreSQL production, portable schema | Sandbox has no Postgres; production requires Postgres; portability rule §3 keeps them compatible |
| ADR-3 | Lesson content as structured JSON blocks | Per-block direction/fonts, safe rendering, subject-specific presentations, translation pairing |
| ADR-4 | String status fields + app-level allowed values (not DB enums) | Cross-provider portability with a single validated source of truth |
| ADR-5 | Database-backed RBAC permissions | Role changes without code changes (CMS-editable) |
| ADR-6 | Search behind a provider-abstracted service | Postgres FTS in production, portable dev fallback |
| ADR-7 | Self-hosted fonts | Correct Nastaliq/Naskh rendering independent of third-party CDNs |
