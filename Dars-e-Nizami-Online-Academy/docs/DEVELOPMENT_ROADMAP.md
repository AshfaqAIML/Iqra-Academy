# DEVELOPMENT_ROADMAP — Dars-e-Nizami Online Academy

> Implementation sequence, checkpoints, risks and acceptance criteria, mapped to the 13 prompts
> and 6 phases of `upload/Hanafi Dars-e-Nizami Schools.pdf`. Phase discipline: **do not move to
> the next major phase while the current phase contains critical errors.**

---

## 1. Repository audit (Prompt 1, completed)

| Check | Result |
|---|---|
| Repo structure | Greenfield — no application code; only `AGENTS.md`, `.env`, `.gitignore`, `upload/`, `skills/`, `download/` |
| Framework & dependencies | None |
| DB models & API | None (`DATABASE_URL` present, `file:` scheme) |
| Auth & UI | None |
| Deployment config | None |
| Incomplete features / technical debt | None yet; this roadmap is the debt register until implemented |
| Reusable code | None |
| Curriculum / LMS functionality | None |
| Environment | Node 24, npm/pnpm, git; **no PostgreSQL server in sandbox** → SQLite dev + PostgreSQL production (portability rule) |

Consequence: Prompt 1's "preserve existing working code" obligation starts from Milestone M2
onward — every future milestone must preserve the database, student progress and working
features.

## 2. Implementation sequence (milestones)

| Milestone | Phase / Prompt | Scope | Gate to pass (checkpoint) |
|---|---|---|---|
| **M1 — Architecture & design system** | Phase 1 · Prompts 1–2 | The eight initiation documents (overview, product requirements, technical/database/curriculum architecture, UI/UX design system, roadmap, academic integrity); shared design system with **three selectable themes** (Navy & Cream, Parchment & Brown, Emerald & Gold default) on one token architecture, fonts, component library, all 16 screens as working pages, RTL/responsive verification in all three themes | Implementation + Frontend rows of checkpoint table |
| **M2 — Database, backend, auth** | Phase 1 · Prompt 3 | Full Prisma schema (all entity groups), migrations, auth + 9-role RBAC, services/APIs, validation, audit logs, tests | Database + Backend + Testing |
| **M3 — Public website** | Phase 2 · Prompt 4 | Urdu RTL navigation, homepage, all public pages, dynamic backend data, SEO/sitemap, mobile verification | Implementation + Frontend + Preservation |
| **M4 — Curricula structures** | Phase 2 · Prompt 5 | All five programmes, stages, years, subjects, mappings, comparison system, validation records | Database + Documentation |
| **M5 — Admin CMS** | Phase 3 · Prompt 6 | Admin dashboard, curriculum admin, book management, lesson editor, publishing workflow, versioning, bulk import | Implementation + Backend + Security |
| **M6 — Lesson reader** | Phase 3 · Prompt 7 | Arabic/Urdu block components, 19-section lessons, long-form reading, progress persistence, performance | Implementation + Testing (RTL visual) |
| **M7 — Student LMS** | Phase 4 · Prompt 8 | Registration/enrolment, dashboard, progress tracking, personal library, vocabulary notebook, planner | Implementation + Database + Mobile tests |
| **M8 — Examinations** | Phase 4 · Prompt 9 | Question banks, exam configuration, 16 question types, grading, reports, certificates | Testing (full exam workflow persistence) |
| **M9 — Library & resources** | Phase 4 · Prompt 10 | Book catalogue, author directory, glossary, YouTube resources, global search with Arabic normalisation | Implementation + Search tests |
| **M10 — Curriculum population** ✅ | Phase 5 · Prompt 11 | Verified curriculum records, programme book lists, progression/prerequisite maps, comparison reports, source bibliography, verification report | Curriculum completeness audited (real DB figures) |
| **M11 — Content production** | Phase 5 · Prompt 12 (repeated per subject/book) | Full Urdu lessons per Prompt 12 standard: Arabic + immediate Urdu translation, explanation, examples, exercises with keys, references; review before publish | Content completeness audit per book |
| **M12 — QA & launch audit** | Phase 6 · Prompt 13 | 9-part audit: technical, website, four-programme, Arabic/Urdu, content, religious review, testing, production readiness, final report | All critical requirements pass; production checklist signed |

**First launch (per PDF recommendation):** do not wait for all fifteen years of content. Launch
after M12 on Release 1 — *Arabic Foundations + Mizan al-Sarf* as two genuinely complete, reviewed
courses — with all four programme options, verified curriculum structures, full lesson reader,
Arabic-to-Urdu translation, student dashboard, examinations, admin CMS and optional YouTube
resources. Remaining subjects continue through M11 iterations.

## 2a. Progress log

| Milestone | Status | Evidence |
|---|---|---|
| M1 — Architecture & design system | ✅ **Implemented (Prompt 2 round)** | `next build` passes (124 routes); 16 screens live in all three themes; 110/110 Playwright checks pass — RTL root, zero horizontal overflow at 360/375/768/1024/1280px on every screen, theme switching + persistence + token swap + night mode in all three themes, self-hosted Nastaliq/Naskh/Inter fonts verified, reader controls (size/line-height/distraction-free/bookmark), exam flow (timer, palette, scored result), no page errors. Report: `download/prompt-2-verification-report.md`; screenshots: `download/prompt-2-screenshots/` |
| M2 — Database, backend, auth | ✅ **Implemented (Prompt 3 round)** | **Real PostgreSQL 19** running in the sandbox (embedded binaries, `scripts/pg-ctl.sh`; ADR-2 amended — exceeds the SQLite-dev plan). Prisma 7.10.1: 61-model schema migrated (`20261205062650_init`), client generated. Auth: Argon2id, DB sessions (SHA-256 token hashes, rotation), register/login/logout/reset (single-use hashed tokens, all-session invalidation), email-verification hook, generic login errors. RBAC: 9 roles × 26 permissions seeded from one matrix, server-side `requirePermission` in every handler + `src/proxy.ts` route gate. 30 API route files across all 11 Prompt 3 domains with Zod validation, rate limiting, pagination, audit logging, uniform errors (Urdu). Shared-book rule enforced and tested (same book, different mapping-owned chapters). Publication state machine with dual approvals + versioning. **65/65 integration checks pass** on a disposable test DB. Docs: `docs/BACKEND_SCHEMA.md`, `docs/API.md`, `docs/MIGRATIONS_AND_BACKUPS.md`. Report: `download/prompt-3-verification-report.md` |
| M3 — Public website | ✅ **Implemented (Prompt 4 round)** | **All programme/subject/book/lesson content served from PostgreSQL** — cached query layer `src/server/queries/catalog.ts` (`"use cache"` + `cacheLife("hours")`, the ONLY data access for public pages; no hard-coded curriculum data in components — `CourseSelector`, `SubjectCard`, `BookCard`, `LibraryBrowser` all prop-driven). Catalog populated into the DB (`prisma/populate-catalog.ts`: 5 programmes + variants + 15y stages + 38 years + 172 subject mappings, 16 books/14 authors, 3 chapters, 2 lessons published through the real review workflow with visible verification notices). 8-item Urdu RTL nav (hamburger below 1280px) + login/register; premium homepage (hero, 4 programme cards with duration/target/level/type, subject directory, classical library, 6-step how-it-works, philosophy, featured lessons, popular subjects, resources, FAQ); new pages: About, Subjects/[slug], Teachers (honest empty state), Resources, Contact (form + `ContactMessage` API, rate-limited), Privacy, Terms, Academic disclaimer, FAQ; sitemap.xml + robots.txt (DB-driven); `generateMetadata` + single-h1 structure; skip-link. Legacy `/read/mizan-as-sarf-*` → stable lesson codes. **212/212 UI checks** (30 screens × 5 widths overflow, 3 themes, links crawl, SEO tags, DB-content assertions, contact API, no placeholders) + **65/65 backend regression**. 40 screenshots non-blank. Report: `download/prompt-4-verification-report.md` |
| M4 — Curricula structures | ✅ **Implemented (Prompt 5 round)** | **All five programmes have complete year-by-year structures in the database** (`prisma/curriculum/` specs + `prisma/populate-curriculum.ts`): 173 subject mappings with per-subject objectives + learning hours + assessment, 160 prescribed-book mappings with study scope (only real classical works — catalog extended to 49 books from the PDF's verified reference list, certain authors, no edition/page claims), 41 prerequisite mappings (earlier-mapping resolution enforced), year objectives + revision units + internal/annual exam structure + completion criteria + hours for all 38 years, programme entry/depth/completion fields. 7y vs 8y are GENUINELY different (different sequencing, book pacing, دورۂ حدیث in year 7 vs year 8 — verified by test); 3y/5y are coherent condensed pathways with explicit not-covered lists (no Alimiyyah-equivalence claims). **15y institutional source handled honestly**: Al-Jamiatul Ashrafia's official page confirms a 15-year syllabus exists (recorded: institution + source URL + RESEARCHING authority), full document unobtainable from the sandbox → stage structure stays a clearly-labelled proposed Academy curriculum (never attributed). CurriculumVersion (ACTIVE «نصابی-خاکہ-1») + CurriculumAuthority source records per programme. New API endpoints (RBAC + Zod + audit): PUT years, PUT programs, PATCH mappings, GET/PUT authorities; new migration `add_curriculum_source_and_comparison_fields` (reversible). Public: upgraded year pages (objectives, per-subject books+prereqs+hours, revision/exams/completion), programme pages (entry/depth/completion + source validation card), **`/curricula/compare`** dynamic comparison (all 8 prompt rows × 5 programmes), **`/programmes/[slug]/curriculum`** full curriculum document. Admin curriculum management: `/admin/curriculum` (versions + validation records + Ashrafia investigation) + `/admin/curriculum/[slug]` (year/mapping editors via real APIs). Deliverables: `download/prompt-5-curriculum-workbook.xlsx` (6 sheets: overview+comparison, year table, subject mappings, book lists, prerequisite map, source bibliography — 0 validation issues) + `download/prompt-5-verification-report.md`. **252/252 UI checks + 77/77 backend checks**; 40 screenshots non-blank. |
| M5 — Admin CMS | ✅ **Implemented (Prompt 6 round)** | **Complete academic administration & publishing CMS on the real database.** Dashboard `/admin`: the 12 prompt statistics served from PostgreSQL + publication funnel + lessons-by-subject chart + recent-lessons table. Curriculum administration `/admin/curriculum/[slug]`: creation forms (programme incl. duration & variant, stage, year, class), subject-to-year and book-to-mapping assignment, prerequisites + the Prompt 5 year/mapping editors. Book management `/admin/library`: full records (3 titles, author, subject, period, language, copyright, verification) + chapters + editions (publisher, volumes, license, source reference). Lessons `/admin/lessons` + `/admin/lessons/[id]`: 17 typed blocks (incl. new IMAGE/ATTACHMENT/MATH), structured per-type fields, add/remove/reorder, version-every-save, submit-for-review; version history with restore (new-version restore; PUBLISHED immutable → correction cycle). Review desk `/admin/reviews`: approve/reject/request-corrections + 4-way verification checklist (Arabic quotations/translations/citations/copyright) + block-anchored comments; dual academic+language approvals enforced by the state machine. Bulk import `/admin/import`: JSON (subjects/authors/books/chapters), dry-run reports row-level errors before any write, existing records skipped — never silently overwritten. New APIs (RBAC + Zod + audit): GET stats, stages CRUD, classes (teacher-role validated), books/editions, lessons restore, import with per-kind permissions, programs duration config. **97/97 backend checks (+20 CMS) + UI suite with 5 new admin screens.** |
| M6 — Reading experience | ✅ **Implemented (Prompt 7 round)** | **The full-text digital madrasa reader.** `LessonBlock.sectionKey` (migration) + the 19-section lesson structure (تمہید…اختیاری ویڈیو) with per-subject templates (8 subject groups; Sarf conjugation emphasis via TABLE/MATH/IMAGE in ANALYSIS, Hadith narrators via the new NARRATORS isnad block). Reader (`/read/[code]`, rewritten): section-grouped rendering with in-lesson ToC; Arabic Naskh passages with فقرہ numbering + provenance card (book, source, جزء/صفحہ, edition+publisher, copyright notice, verification badge) + copy-with-attribution per permissions; every translation visually distinct immediately beneath its Arabic; server-persisted study actions for signed-in students (bookmark 🔖, highlight ✏️ — new `Bookmark.kind`, private notes 📝 anchored to blocks, explicit completion, continue-where-you-stopped via lastSeenBlock resume banner); adjustable text size + line spacing, night mode, distraction-free, print; §9 order-preserving lazy chunks (40-block increments) — **ISR 404-cache bug found by repro and fixed**: a reader page requested before publication stayed 404 for hours; the route now runs on a minutes profile. Book hub (`/library/[slug]`): public in-book search (`/api/books/[slug]/search`, normalized column + excerpt) + continue-reading + completed/total progress. Curriculum placement strip on lessons (programme → year → subject → book → chapter). New APIs (RBAC/ownership-scoped): GET reader state, book search, book progress; bookmark kind. Real lessons carry sectionKey (24 blocks). **113/113 backend checks (+13 reading) — incl. a 220-block long lesson published and rendering — + UI suite reader assertions.** |

| M7 — Student LMS | ✅ **Implemented (Prompt 8 round)** | Registration/enrolment, student dashboard (continue-reading, subject roll-ups, activity, study goals + planner, saved vocabulary notebook, personal library of bookmarks/notes/highlights) on the real database; reader completion persistence with the chapter-assessment gate (an ACTIVE CHAPTER-scope examination must be passed before a chapter completes). `next build` + full UI suite pass. Report: `download/prompt-8-verification-report.md` |
| (Bilingual platform) | ✅ **Implemented (interleaved round)** | next-intl interface i18n with `/ur` (default) + `/en` locale routing, true RTL/LTR, localised API errors, curated bilingual catalogue data; 6 theme×locale combinations verified; dictionary parity 1785 keys across 29 modules (EN/UR) enforced by `scripts/i18n-build.mjs`. Report: `download/bilingual-platform-verification-report.md` |
| M8 — Examinations | ✅ **Implemented (Prompt 9 round)** | Complete examination & assessment system on the real database: question bank (16 types, AUTO/RUBRIC grading, difficulty 1-5, full programme/year/subject/book/chapter/lesson/objective linkage, academic-review gate — only APPROVED questions assemble into exams), examination configuration (7 scopes, per-question marks, configurable time limits with server-side `expiresAt` + grace, maxAttempts retake policy, shuffle questions/options, public slugs), attempt lifecycle (start/resume, per-attempt random order snapshot, debounced autosave, auto-submit on expiry, one open attempt per student), grading (immediate AUTO grading for objective types incl. Arabic/Urdu-normalised text comparison + matching by option ids; teacher grading queue for descriptive types with marks-bounded scores + Urdu feedback; attempt finalises only when every answer is scored — no automatic authoritative grades for complex Arabic/Fiqh/theological answers), academic reports (class/student/subject-wise, question difficulty statistics, common mistakes, weak topics, data-driven revision recommendations), platform learning-completion certificates (auto-issue on FINAL/SUBJECT/BOOK passes, public serials `DNA-YYYY-NNNNN`, public verification page, explicit bilingual disclaimer — never claimed as sanad/degree/Ijazah). Migration `20261207060142_prompt9_exam_system_certificates` (additive); answer-key leak fixed in attempt payloads (server strips `isCorrect`/keys pre-submission). Admin CMS: question bank manager, exam builder, grading desk, reports, certificates. Student UI: real 16-type exam player (countdown, autosave, resume, results with answer explanations), exam list + attempt history, certificates + printable view, public verify. Real seeded content: 16 questions derived strictly from the published `SARF-MZ-CH01-L01` lesson (11 AUTO + 5 RUBRIC, 33 marks, pass 18, 20 min, 3 attempts) live at `/exam/mizan-as-sarf-01`. **36/36 Playwright workflow checks** (register → start → autosave → submit → auto-grade → teacher grading → finalisation → persistence → retake → admin ×4 → student ×2 → timer → certificates ×4) + production `next build` + curl matrix ×2 locales. Reports: `download/prompt-9-verification-report.md`, results: `download/prompt-9-verification-results.json`, screenshots: `download/prompt-9-screenshots/` |

| M9 — Library & resources | ✅ **Implemented (Prompt 10 round)** | Complete digital library & educational resource centre on the real database: searchable classical catalogue with nine filter facets (subject, author, historical period, language, programme, academic year, publisher, edition, text — `/library` + `GET /api/library`); full book detail pages (Arabic/Urdu/English titles, author biography with honest empty states, introduction, related subjects, academic importance, chapter TOC, curriculum programmes using the book, authorised editions + licences, related lessons, published videos); **author directory** (`/authors`, `/authors/[slug]` — verified fields only, never invented biography); **YouTube resource system** (`VideoResource` + `VideoPlaylist`, teacher/admin CRUD via `/admin/videos` with live privacy-conscious youtube-nocookie preview, DRAFT→PUBLISHED gate, playlists, external links when embedding is unavailable, copyright fields; videos embedded in lessons are PUBLISHED-only and never replace written lessons); **Arabic-Urdu glossary** (`/glossary` — 8 classical categories with counts, related terms, root letters, examples, sources; admin CRUD via `/admin/glossary`); **global search** (`/search` + `GET /api/search` — nine resource types incl. Arabic passages + Urdu explanations via block content, type/programme/year/subject/book filters, Arabic normalisation preserving stored originals); licensing/copyright metadata on every resource (§6 — no unauthorised downloads). Migration `20261207120000_prompt10_library_resources` (additive; author slugs backfilled from nameEn); new permission `glossary.manage`, teacher granted video curation. Real content: **21 Sarf glossary terms seeded strictly from the published lesson SARF-MZ-CH01-L01** (definitions quoted from the lesson's own text, 108 cross-links, honest "no entries yet" for the other categories until their lessons publish). tsc clean; dictionary parity 2064 keys / 31 modules; curl matrix ×2 locales all 200; admin Playwright 10/10; production `next build` OK. Report: `download/prompt-10-verification-report.md` |
| M10 — Curriculum population | ✅ **Implemented (Prompt 11 round)** | **Verified curriculum records and chapter-level book mapping on the real database.** §6 coverage statements for all five variants: new `CurriculumProgram.coveredScopeUr`/`notCoveredUr` (migration `20261208042053_prompt11_curriculum_coverage_fields`) — the three- and five-year pathways state exactly what they cover and what they do not (never Alimiyyah-equivalent claims). §5 chapter coverage: **174 `BookChapter` inventory rows** only for source-verified structures (Mukhtasar al-Quduri 60 kitab, Al-Hidayah 56 kitab/8 vols, Muwatta Imam Malik 33 kitab, Mishkat al-Masabih 22 kitab) and **225 `MappedChapter` rows** — per-programme selected chapters with per-mapping lessons policy; the population script throws loudly if any inventory-book mapping lacks coverage; books without verified structures keep their prose scope and are listed as pending (never faked). §4.3 verified editions: Al-Hidayah (Maktabat al-Bushra Karachi, 1432 AH/2011, 8 vols) + Muwatta Imam Malik (Bushra, 3 vols) with VERIFIED `BookReference` citations and `verifiedSourceEditionId` links on all 89 chapter rows. §4 institutional records: **Tanzeem-ul-Madaris Ahl-e-Sunnat Pakistan** (BOARD) institution + **VERIFIED** authority + institution-specific DRAFT reference `CurriculumVersion` on the eight-year programme — official syllabus PDF (Shawwal 1434 AH/Oct 2013, عامہ تا عالمیہ, 8 years, 6 papers × 100 marks per year) obtained directly from tanzeemulmadaris.com; Al-Jamiatul Ashrafia kept separate (15-year claim verified, full structure RESEARCHING); structures never mixed (OCR research artifacts in `docs/sources/tanzeem-nisab/`). Surfaces: chapter lists + edition provenance + coverage sections + institutional reference section on `/programmes/[slug]/curriculum` and `years/[year]`; 4 new comparison rows on `/curricula/compare` (covered, not-covered, chapter-mapping stats, institutional references); admin chapter-coverage checkbox UI (existing validated API `chapterIds`+`lessonsPolicyUr`), per-programme mapping stats + reference badges, `GET /api/admin/books?bookId=` chapter inventory; i18n parity **2078 keys/31 modules**. Deliverables: `download/prompt-11-curriculum-mapping-workbook.xlsx` (9 sheets: overview, years, subject mappings, book lists +edition/verification, **chapter mapping**, prerequisites, **subject progression**, **institutional comparison**, bibliography+verification — xlsx validate 0 issues) + `download/prompt-11-verification-report.docx`/`.pdf` (Urdu RTL, postcheck 0 errors, VLM visual check clean). Gates: tsc clean; Playwright `verify-prompt11.mjs` **23/23**; curl matrix 92 OK + 4 pre-existing (exam auth-redirect since M8, `/nonexistent-xyz` correct 404); production `next build` 487/487. Honest gaps documented: ~45 books still prose-scope (no verified structure), only 2 verified editions, Ashrafia full structure pending, academic review pending — no programme marked complete before review. Report: `download/prompt-11-verification-report.md` |

M1 scope intentionally deferred to their own milestones: database persistence (M2 — study state is
client-local in this round and says so in the UI), server-side accounts (M2/M7), CMS workflows
(M5), verified curriculum records (M10) — the year structures on the programme pages are visibly
labelled as proposed outlines until then.

## 3. Checkpoint report (after every prompt/milestone)

| Checkpoint | What must be verified |
|---|---|
| Implementation | All requested features implemented |
| Database | Models and migrations working |
| Frontend | Actual responsive pages working |
| Backend | APIs connected to the database |
| Testing | Relevant tests passing |
| Preservation | Previous functionality intact |
| Documentation | Changes documented |
| Deployment | Existing deployment not broken |

A milestone is not complete while any checkpoint for its scope fails; critical errors block the
next phase.

## 4. Risks and mitigations

| # | Risk | Impact | Mitigation |
|---|---|---|---|
| R1 | Urdu Nastaliq / Arabic Naskh rendering defects (shaping, diacritics, reversed text) | Core reading quality | Self-hosted fonts from M1; RTL visual tests at mobile/tablet/desktop in CI; block-level `dir`/`lang`; never manually reverse text |
| R2 | Invented quotations, Hadith, references, page numbers | Academic integrity (permanent rule 11) | Verified-source-only policy; `ScholarlyReferences` with verification status; academic review gate before publish; no reference recorded without verification |
| R3 | Mixing institutions' curricula or mislabelling Academy designs as official | Institutional integrity (rule 12) | Classification labels in data; separate institutional versions; verification report before a programme is labelled verified |
| R4 | Content scale vs quality (thousands of lessons; summaries published as textbook lessons) | Educational value (rule 10) | Completeness audit per book against verified TOC; separately measurable dimensions; publish only reviewed lessons; Release-1-first strategy |
| R5 | 7/8-year variants converging into one hidden structure | Rule 3 | Independent database records; audit query in Prompt 13 verifying structural separation |
| R6 | SQLite (dev) → PostgreSQL (production) divergence | Deployment failure | Portability rule (no provider-specific features; search behind service interface); migration rehearsal before production |
| R7 | Security exposure of student data / admin routes | Privacy, trust | Server-side authorization everywhere; per-role integration tests; rate limiting; audit logs; ownership-scoped queries |
| R8 | Long-lesson performance | Reader usability | Block pagination preserving order; lazy loading without breaking typography; performance tests with very long mixed-language books |
| R9 | Copyright violations (modern translations, editions, YouTube) | Legal | `copyrightStatus`/`licenseStatus` on every resource; review checklist includes copyright check; no unauthorised downloads |
| R10 | Secrets committed | Security | `.env` gitignored; `.env.example` without real values; no credentials in code or logs |
| R11 | Silent content overwrites during bulk import / edits | Data loss | Import validation with error preview; versioned lessons; import never overwrites published content without confirmation |
| R12 | Progress loss during schema evolution | Student trust (rule 15) | Reversible migrations; pre-migration backups; never reset progress; preservation checkpoint every milestone |
| R13 | Religious content published without qualified review | Integrity (rule 13) | Workflow enforces academic review before `PUBLISHED`; `requiresSpecialistReview` flag; content stays draft otherwise |
| R14 | Scope creep toward generic LMS features | Identity (rule 1) | This roadmap is the scope baseline; new features must map to a prompt or be explicitly deferred |

## 5. Acceptance criteria

### Per milestone (generic gates)
1. All features named in the corresponding prompt exist and work — no unfinished placeholder
   sections, no fake buttons, no broken links.
2. Relevant tests pass (unit + integration + E2E for the milestone's scope).
3. Checkpoint table §3 passes for the milestone's scope.
4. Documentation updated (docs/ plus code comments where behaviour changed).

### Platform-level (final, Prompt 13)
1. **Technical:** all pages, APIs, auth flows, security headers, backups, logging, production
   build and deployment verified; no secrets in the repo.
2. **Website:** every public/student/admin page functional and responsive at mobile/tablet/
   desktop; RTL rendering correct; zero horizontal overflow; **all three themes selectable
   with identical content, navigation, functionality and responsive behaviour, tested across
   desktop, tablet and mobile** (Theme 3 — Emerald Green & Gold default).
3. **Programmes:** each of the five programmes independently verified — year counts, stages,
   subjects, books, chapters, prerequisites, examinations; no programme's curriculum displayed
   inside another; institutional vs Academy-designed labels correct.
4. **Languages:** Arabic shaping, diacritics, punctuation; Urdu Nastaliq; mixed-direction
   paragraphs and tables; original-text and translation accuracy verified; corrections logged.
5. **Content:** for every subject/book — TOC completeness, chapter/lesson coverage, definitions,
   examples, exercises, answer keys, references, edition sources, review status; published
   content genuinely substantial, not summaries.
6. **Religious review:** Hanafi and Ahl-e-Sunnat attribution correct; Quranic/Hadith references
   accurate; original text vs commentary distinguished; specialist-review items flagged; no
   manufactured approval.
7. **Honest reporting:** per-programme report from **actual database figures** — total subjects,
   books, chapters, required lessons, published/draft/reviewed lessons, missing topics,
   completion percentage — never inflated.
8. **Production readiness:** only when all critical technical, security and publishing
   requirements pass (academic accuracy is never sacrificed to increase completed-lesson counts).

## 6. Definition of done — whole project

The platform is production-ready when: Release 1 courses are complete and reviewed; all
five programmes are structurally independent and honestly labelled; the CMS manages all content
without code; a student can complete a subject end-to-end from written lessons alone; and the
final audit report (14 parts, Prompt 13 Part 9) is produced from real data with no critical
issues open.
