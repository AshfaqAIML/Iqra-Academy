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
| **M10 — Curriculum population** | Phase 5 · Prompt 11 | Verified curriculum records, programme book lists, progression/prerequisite maps, comparison reports, source bibliography, verification report | Curriculum completeness audited (real DB figures) |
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
| M2 — Database, backend, auth | ✅ **Implemented (Prompt 3 round)** | **Real PostgreSQL 19** running in the sandbox (embedded binaries, `scripts/pg-ctl.sh`; ADR-2 amended — exceeds the SQLite-dev plan). Prisma 7.10.1: 61-model schema migrated (`20261205062650_init`), client generated. Auth: Argon2id, DB sessions (SHA-256 token hashes, rotation), register/login/logout/reset (single-use hashed tokens, all-session invalidation), email-verification hook, generic login errors. RBAC: 9 roles × 26 permissions seeded from one matrix, server-side `requirePermission` in every handler + `src/proxy.ts` route gate. 30 API route files across all 11 Prompt 3 domains with Zod validation, rate limiting, pagination, audit logging, uniform errors (Urdu). Shared-book rule enforced and tested (same book, different mapping-owned chapters). Publication state machine with dual approvals + versioning. **65/65 integration checks pass** on a disposable test DB. Docs: `progress-status/00-project-foundation/BACKEND_SCHEMA.md`, `progress-status/00-project-foundation/API.md`, `progress-status/00-project-foundation/MIGRATIONS_AND_BACKUPS.md`. Report: `download/prompt-3-verification-report.md` |
| M3 — Public website | ✅ **Implemented (Prompt 4 round)** | **All programme/subject/book/lesson content served from PostgreSQL** — cached query layer `src/server/queries/catalog.ts` (`"use cache"` + `cacheLife("hours")`, the ONLY data access for public pages; no hard-coded curriculum data in components — `CourseSelector`, `SubjectCard`, `BookCard`, `LibraryBrowser` all prop-driven). Catalog populated into the DB (`prisma/populate-catalog.ts`: 5 programmes + variants + 15y stages + 38 years + 172 subject mappings, 16 books/14 authors, 3 chapters, 2 lessons published through the real review workflow with visible verification notices). 8-item Urdu RTL nav (hamburger below 1280px) + login/register; premium homepage (hero, 4 programme cards with duration/target/level/type, subject directory, classical library, 6-step how-it-works, philosophy, featured lessons, popular subjects, resources, FAQ); new pages: About, Subjects/[slug], Teachers (honest empty state), Resources, Contact (form + `ContactMessage` API, rate-limited), Privacy, Terms, Academic disclaimer, FAQ; sitemap.xml + robots.txt (DB-driven); `generateMetadata` + single-h1 structure; skip-link. Legacy `/read/mizan-as-sarf-*` → stable lesson codes. **212/212 UI checks** (30 screens × 5 widths overflow, 3 themes, links crawl, SEO tags, DB-content assertions, contact API, no placeholders) + **65/65 backend regression**. 40 screenshots non-blank. Report: `download/prompt-4-verification-report.md` |
| M4 — Curricula structures | ✅ **Implemented (Prompt 5 round)** | **All five programmes have complete year-by-year structures in the database** (`prisma/curriculum/` specs + `prisma/populate-curriculum.ts`): 173 subject mappings with per-subject objectives + learning hours + assessment, 160 prescribed-book mappings with study scope (only real classical works — catalog extended to 49 books from the PDF's verified reference list, certain authors, no edition/page claims), 41 prerequisite mappings (earlier-mapping resolution enforced), year objectives + revision units + internal/annual exam structure + completion criteria + hours for all 38 years, programme entry/depth/completion fields. 7y vs 8y are GENUINELY different (different sequencing, book pacing, دورۂ حدیث in year 7 vs year 8 — verified by test); 3y/5y are coherent condensed pathways with explicit not-covered lists (no Alimiyyah-equivalence claims). **15y institutional source handled honestly**: Al-Jamiatul Ashrafia's official page confirms a 15-year syllabus exists (recorded: institution + source URL + RESEARCHING authority), full document unobtainable from the sandbox → stage structure stays a clearly-labelled proposed Academy curriculum (never attributed). CurriculumVersion (ACTIVE «نصابی-خاکہ-1») + CurriculumAuthority source records per programme. New API endpoints (RBAC + Zod + audit): PUT years, PUT programs, PATCH mappings, GET/PUT authorities; new migration `add_curriculum_source_and_comparison_fields` (reversible). Public: upgraded year pages (objectives, per-subject books+prereqs+hours, revision/exams/completion), programme pages (entry/depth/completion + source validation card), **`/curricula/compare`** dynamic comparison (all 8 prompt rows × 5 programmes), **`/programmes/[slug]/curriculum`** full curriculum document. Admin curriculum management: `/admin/curriculum` (versions + validation records + Ashrafia investigation) + `/admin/curriculum/[slug]` (year/mapping editors via real APIs). Deliverables: `download/prompt-5-curriculum-workbook.xlsx` (6 sheets: overview+comparison, year table, subject mappings, book lists, prerequisite map, source bibliography — 0 validation issues) + `download/prompt-5-verification-report.md`. **252/252 UI checks + 77/77 backend checks**; 40 screenshots non-blank. |
| M5 — Admin CMS | ✅ **Implemented (Prompt 6 round)** | **Complete academic administration & publishing CMS on the real database.** Dashboard `/admin`: the 12 prompt statistics served from PostgreSQL + publication funnel + lessons-by-subject chart + recent-lessons table. Curriculum administration `/admin/curriculum/[slug]`: creation forms (programme incl. duration & variant, stage, year, class), subject-to-year and book-to-mapping assignment, prerequisites + the Prompt 5 year/mapping editors. Book management `/admin/library`: full records (3 titles, author, subject, period, language, copyright, verification) + chapters + editions (publisher, volumes, license, source reference). Lessons `/admin/lessons` + `/admin/lessons/[id]`: 17 typed blocks (incl. new IMAGE/ATTACHMENT/MATH), structured per-type fields, add/remove/reorder, version-every-save, submit-for-review; version history with restore (new-version restore; PUBLISHED immutable → correction cycle). Review desk `/admin/reviews`: approve/reject/request-corrections + 4-way verification checklist (Arabic quotations/translations/citations/copyright) + block-anchored comments; dual academic+language approvals enforced by the state machine. Bulk import `/admin/import`: JSON (subjects/authors/books/chapters), dry-run reports row-level errors before any write, existing records skipped — never silently overwritten. New APIs (RBAC + Zod + audit): GET stats, stages CRUD, classes (teacher-role validated), books/editions, lessons restore, import with per-kind permissions, programs duration config. **97/97 backend checks (+20 CMS) + UI suite with 5 new admin screens.** |
| M6 — Reading experience | ✅ **Implemented (Prompt 7 round)** | **The full-text digital madrasa reader.** `LessonBlock.sectionKey` (migration) + the 19-section lesson structure (تمہید…اختیاری ویڈیو) with per-subject templates (8 subject groups; Sarf conjugation emphasis via TABLE/MATH/IMAGE in ANALYSIS, Hadith narrators via the new NARRATORS isnad block). Reader (`/read/[code]`, rewritten): section-grouped rendering with in-lesson ToC; Arabic Naskh passages with فقرہ numbering + provenance card (book, source, جزء/صفحہ, edition+publisher, copyright notice, verification badge) + copy-with-attribution per permissions; every translation visually distinct immediately beneath its Arabic; server-persisted study actions for signed-in students (bookmark 🔖, highlight ✏️ — new `Bookmark.kind`, private notes 📝 anchored to blocks, explicit completion, continue-where-you-left-off via lastSeenBlock resume banner); adjustable text size + line spacing, night mode, distraction-free, print; §9 order-preserving lazy chunks (40-block increments) — **ISR 404-cache bug found by repro and fixed**: a reader page requested before publication stayed 404 for hours; the route now runs on a minutes profile. Book hub (`/library/[slug]`): public in-book search (`/api/books/[slug]/search`, normalized column + excerpt) + continue-reading + completed/total progress. Curriculum placement strip on lessons (programme → year → subject → book → chapter). New APIs (RBAC/ownership-scoped): GET reader state, book search, book progress; bookmark kind. Real lessons carry sectionKey (24 blocks). **113/113 backend checks (+13 reading) — incl. a 220-block long lesson published and rendering — + UI suite reader assertions.** |
| M7 — Student LMS | ✅ **Implemented (Prompt 8 round)** | Registration/enrolment, student dashboard, progress tracking, personal library, vocabulary notebook, planner — all data from PostgreSQL through the ownership-scoped query layer (`src/server/queries/student.ts`); personalised queries deliberately uncached (privacy model). **67/67 checks pass.** Report: `download/prompt-8-verification-report.md` |
| M8 — Examinations | ✅ **Implemented (Prompt 9 round)** | Question banks, exam configuration, 16 question types, auto + rubric grading, timers, autosave, retakes, certificates + public verification, admin ×4 + student ×2 exam UIs. Full workflow through real APIs + UI. **36/36 PASS.** Report: `download/prompt-9-verification-report.md` |
| M9 — Library & resources | ✅ **Implemented (Prompt 10 round)** | Book catalogue (50 books/42 authors), author directory, glossary (21 terms, 8 classical-science categories), YouTube resources (optional), global search with Arabic/Urdu normalisation across 9 resource types (Prompt 10 shape: `data.groups`). Migration `20261207120000_prompt10_library_resources` (additive, reversible). Admin managers (glossary, videos) 10/10. Report: `download/prompt-10-verification-report.md` |
| M10 — Curriculum population | ✅ **Implemented (Prompt 11 round)** | Verified curriculum records, programme book lists, progression/prerequisite maps, comparison reports, source bibliography; 15y institutional source honestly recorded (Ashrafia = RESEARCHING, Academy-designed stages never attributed). **23/23 UI checks**; workbook `download/prompt-11-curriculum-mapping-workbook.xlsx` + Urdu verification report (docx/pdf). Report: `download/prompt-11-verification-report.md` |
| M11 — Content production | ✅ **Release 1 COMPLETE (Prompt 12 rounds)** | **All 63 planned lessons published (100%): Arabic Foundations 42 + Mizan al-Sarf 21** through the shared production engine (`prisma/lesson-production.ts`: upsert + atomic block refresh + real review workflow, idempotent). 1321 blocks, 84 Arabic passages all paired with immediate Urdu translations, 100% required-topic coverage, substantiality verified (min 634 Urdu words/lesson — 3 early thin lessons upgraded to the 27-block standard). Integrity: passages are labelled تعلیمی متن (Academy-authored), no edition/page claims, reference-verification status always stated. Report: `download/prompt-12-verification-report.md` |
| M12 — QA & launch audit | ✅ **Implemented (Prompt 13 round)** | **9-part audit executed with remediation.** Found & fixed: (1) manufactured `citationsVerified` on 126 engine review records → corrected + documented + engine patched (never fake approval); (2) **header language-switcher overflowed at 360/375px — 74 UI failures** → responsive fix, targeted re-check 6/6 clean; (3) 3 below-standard lessons upgraded; (4) 5 stray ACTIVE curriculum versions shadowing the source card → archived; (5) 28-letter alphabet count fixed (چھبیس→اٹھائیس). Backend regression **114/114** (9 stale assertions updated to current API contracts). Honest reporting from live DB figures. Report: `download/prompt-13-launch-audit-report.md` + data `download/m12-audit-data.json`. Follow-up round closed the audit's remaining items: **security headers** configured in `next.config.ts` (nosniff, Referrer-Policy, Permissions-Policy, HSTS, CSP `frame-ancestors` — keeps the sandbox preview gateway embeddable) and verified via curl; **ESLint 6 errors + 5 warnings fixed** (lint now fully clean); header gets `flex-wrap` at ≤sm so 360/375px never overflows (targeted checks 11/11); a stray 7.1MB root `src/` duplicate tree (accidentally committed during the incident round) was removed. Final record on the recovered stack: **full UI suite 298/298, backend suite 114/114, targeted checks 11/11**. Remaining: scholar review post-launch, domain/HTTPS at deploy. |
| **Release 2 — نحوِ میر (Nahw Mir)** | ✅ **COMPLETE — syllabus + all 39/39 lessons (R2-1…R2-6)** | **First M11 iteration after M12.** Course selected: نحوِ میر (Nahw Mir) — first nahw primer after Mizan al-Sarf (catalogued VERIFIED since M10; mapped at 9 programme-years). Structure verified 3-way: Maktabat al-Bushra edition's 35 page-anchored sections (75 pp.) + two independent teaching series (52-lesson Tafheem ul Islam Foundation; 24-lesson Faizan e Dars e Nizami درجہ اولیٰ) — all agree. Authorship cross-verified (میر سید شریف جرجانی d. 816 AH). Populated: 8 chapters, 4 modules, **39 planned lessons**, 56 coverage rows (7y/8y independence verified), CurriculumVersions ریلیز-۲ status **DRAFT**. **Lesson production COMPLETE — all 39/39 lessons (R2-1: ch. 1–2 · R2-2: ch. 3 · R2-3: ch. 4 · R2-4: ch. 5 · R2-5: ch. 6 · R2-6: ch. 7–8) published through the real workflow** (24 blocks each; 8 exercises with keys; honest references). **Matn-text framework (R2-3 onward): Arabic passages quote the actual matn from the usul.ai digitization (Maktabat al-Faisal ed. 1408 AH — different edition from Bushra, so no page numbers claimed; citations by باب/فصل title). R2-5 SOURCE DISCOVERY: the digitization is COMPLETE — its landing page only renders book pages 1–21; pages 22–47 (باب دوم: عمل الأفعال، باب سوم: الأسماء العاملة، خاتمہ) render at /ps/t/nahw-mir/21…/47. Full harvest: progress-status/03-scholarly-research-and-references/release2-matn-usul-pages-22-47.txt (headers corrected R2-6: URL /N = book page N+1); section→page map in progress-status/03-scholarly-research-and-references/RELEASE2_MATN_NOTES.md. R2-6 quotes الباب الثالث (11 اسمائے عاملہ + عواملِ معنوی + «تمت عوامل النحو») and خاتمہ (توابعِ خمسہ، منصرف/غیر منصرف + 9 اسبابِ منعِ صرف، حروفِ غیر عاملہ + «تمت») verbatim; CH08-L02 carries the whole book's جامع مراجعہ and notes the edition-count difference (16 vs 17 letter families).** Audits: `verify-release2-syllabus.mjs` **37/37**, `verify-release2-lessons.mjs` **17/17** (CH1–CH8 full topic coverage; no passage duplication), release-1 suites exit 0, build **693/693 pages** (render spot-checked). Platform: **102 published** (63 R1 + 39 R2), **0 draft**, 2257 blocks, 123 paired passages. Plan: `progress-status/06-publishing-and-production/RELEASE2_PLAN.md`. نحوِ میر content COMPLETE. **Close-out matn-quote audit (post-R2-6): 27 matn-sourced passages verified sentence-by-sentence against the COMPLETE book text via usul.ai's official API (progress-status/03-scholarly-research-and-references/release2-matn-usul-full.txt — the canonical harvest, supersedes browser scrapes); 4 small wording drifts found & repaired (progress-status/05-assessment-and-quality-assurance/RELEASE2_MATN_AUDIT.md; suite `verify-release2-matn-quotes.mjs` 14/14 green). Sole remaining open item: scholarly review of religious content (the ریلیز-۲ CurriculumVersion stays DRAFT until then).** |
| **Release 3 — الکافیہ (al-Kafiya)** | 🔄 **R3-0 syllabus COMPLETE — production RUNNING: R3-1 ✅ + R3-2 ✅ (16/61 lessons published) — R3-3…R3-8 pending** | **Second M11 iteration.** Course selected: الکافیہ فی النحو (Ibn al-Hajib d. 646 AH, catalogued VERIFIED since M10) — the DIRECT nahw successor to نحوِ میر in ALL five programme variants (three-year Y2 · five-year Y3 · seven-year Y3+Y4 · eight-year Y4 · fifteen-year Y6; 6 programme-year mappings). **Source discovery: usul.ai's official API (`api.usul.ai/book/kafiya-fi-cilm-nahw`) carries the FULL scholarly edition — مکتبۃ الآداب (القاهرة) 2010, تحقیق د. صالح عبد العظيم الشاعر: 102 page-anchored matn headings (pp. 11–56) + the complete text (55 pages, 61,449 chars) harvested to `progress-status/03-scholarly-research-and-references/release3-matn-usul-kafiya.txt` — the canonical corpus in hand from day one (the R2-5 mid-release discovery lesson pre-empted).** Structure verified 3-way: edition TOC + Bilal Academy's complete "کافیہ" series (138 videos, درجہ ثالثہ, updated Jan 2025) + Wifaq-style placement & published Urdu shuruh (درسِ کافیہ — Mufti Muhammad Javid Qasmi; تقریرِ کافیہ) — all agree. Populated: 12 chapters (the matn's OWN order preserved: مرفوعات → منصوبات → مجرورات → مبنی → تقسیماتِ اسم → افعال → حروف), 6 modules, **61 planned DRAFT lessons** (global order 1–61), 60 MappedChapter coverage rows (7y gets its own two-year split: Y3 = باب ۱–۷, Y4 = باب ۸–۱۲ — independence verified), CurriculumVersions ریلیز-۳ **DRAFT**. Audits: `verify-release3-syllabus.mjs` **38/38**; R2 suite's 3 stale global assertions updated (163 lessons = 102 published + 61 DRAFT; 431 mapped chapters; 204 book chapters); release-1/2 suites green; matn audit 14/14; build **693/693**; the al-kafiya chapters page renders the new structure. Plan: `progress-status/06-publishing-and-production/RELEASE3_PLAN.md` (batches R3-1…R3-8, 61 lessons). **R3-1 done: chapters ۱–۲ (تعارفِ الکافیہ، کلمہ و کلام، اعراب و بناء و علامات، ممنوع من الصرف؛ فاعل و اقسامہ، تنازع، مفعول ما لم یسم فاعلہ) — 8 lessons through the full editorial workflow, 23–25 blocks each, 13/13 matn passages VERBATIM against the canonical corpus (the R2 audit pattern from day one: progress-status/03-scholarly-research-and-references/release3-matn-usul-kafiya.txt), `verify-release3-lessons.mjs` 21/21, build 709/709.** **R3-2 done: chapters ۳–۴ (مبتدأ و خبر کے پانچ اسباق + حروفِ داخلہ کے تین) — 12/12 matn passages verified verbatim BEFORE production (the R3-1 dry-run discipline, now standard), suite 23/23, build 725/725.** Open: batches R3-3…R3-8 + scholar review (as ever). |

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
4. Documentation updated (progress-status/ plus code comments where behaviour changed).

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
