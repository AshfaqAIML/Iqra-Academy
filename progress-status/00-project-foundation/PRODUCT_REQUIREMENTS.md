# PRODUCT_REQUIREMENTS — Dars-e-Nizami Online Academy

> Product requirements document (PRD). Companion to `PROJECT_OVERVIEW.md` (vision) and
> `TECHNICAL_ARCHITECTURE.md` (how we build it). Requirements are numbered for traceability
> through the development prompts: FR-PUB (public site) · FR-CUR (curricula) · FR-RDR (lesson
> reader) · FR-LMS (student learning) · FR-EXAM (assessment) · FR-LIB (library, search,
> glossary) · FR-VID (video) · FR-CMS (admin & publishing) · FR-THEME (visual themes).

---

## 1. Product vision

A production-quality online Islamic educational institution for the Sunni Hanafi Ahl-e-Sunnat
(Barelvi) tradition: a complete **digital madrasa, Islamic library, online classroom,
examination system and educational publishing house** in one platform. Students study the
complete traditional Islamic sciences through **comprehensive written lessons** — classical
Arabic source texts with Urdu translations immediately beneath, detailed explanations, examples,
tables, exercises and examinations. YouTube videos are optional supplements and never replace
written lessons. Urdu is the primary language; English is supplementary terminology only.

## 2. Users and personas

| Persona | Urdu role name | Context & needs |
|---|---|---|
| Talib (student) | طالب علم / طالِبہ | Studies from a phone mostly in the evening; needs clear Urdu lessons, Arabic with immediate Urdu translation, progress that resumes where they stopped, exercises with answer keys, exams, and a clutter-free mobile reader |
| Ustadh (teacher) | اُستاد | Monitors authorised class progress, grades descriptive answers, guides students; needs per-class views and grading queues |
| Musannif (subject author) | مُصنِّف | Writes structured lessons in the editor with Arabic/Urdu blocks, tables, exercises; needs drafting, versioning and review feedback |
| Muhtamim-e-lisan (Arabic proofreader) | مُہتممِ لسان | Verifies Arabic passages, diacritics, quotations against the cited edition |
| Mudarris-e-Urdu (Urdu editor) | مُدَرِّسِ اردو | Edits Urdu translations and explanations for accuracy and style |
| Muraqqib (academic reviewer) | مُرَقِّب | Qualified scholar reviewing religious/technical content; approves, rejects or requests corrections with anchored comments |
| Manager-e-nisab (curriculum administrator) | مُہتممِ نصاب | Creates programmes, variants, stages, years, subjects, mappings, prerequisites |
| Mudeer (academic director) | مُدِیرِ تعلیمات | Owns academic governance and publication policy |
| Naqib-e-aala (super administrator) | ناظمِ اعلیٰ | Manages users, roles, platform configuration |

## 3. Functional requirements

### 3.1 Public website (FR-PUB)

- **FR-PUB-1** Urdu RTL main navigation: صفحۂ اول · تعارفِ اکیڈمی · درسِ نظامی کے نصاب · علومِ اسلامیہ · کتب خانہ · اساتذہ · تعلیمی وسائل · رابطہ — responsive mobile menu, student login/registration access.
- **FR-PUB-2** Homepage: hero (academy name in Urdu + English, mission, actions نصاب دیکھیں / تعلیم شروع کریں), four programme cards, subject directory, classical library highlights, "how learning works", academic philosophy, featured books/lessons/subjects, latest courses, resources, FAQ, footer.
- **FR-PUB-3** Programme cards show duration, description, target learner, academic level, curriculum type (classification label) and an explore action.
- **FR-PUB-4** Full pages: About · All curricula · Programme details · Subject directory · Individual subject · Book directory · Book details · Teacher directory · Educational resources · Contact · Privacy · Terms · Academic disclaimer.
- **FR-PUB-5** All programme/subject/book/lesson data served from the backend — nothing hard-coded in frontend components.
- **FR-PUB-6** SEO: page titles, metadata, sitemap, friendly URLs, structured headings; accessibility: correct `lang`/`dir` declarations, keyboard navigation, fast loading.
- **FR-PUB-7** No unfinished placeholder sections; every link, button and search control works.

### 3.2 Programmes and curriculum (FR-CUR)

- **FR-CUR-1** Four programme families: Three-Year · Five-Year · Seven/Eight-Year (two independent selectable variants) · Fifteen-Year — each with its own academic structure, years, subjects, books, chapters, lessons, objectives and assessments.
- **FR-CUR-2** Clear on-page distinction between institutionally verified curricula and Academy-designed condensed programmes (classification label on every programme page and card).
- **FR-CUR-3** Full subject taxonomy support (22 subjects, §4 of Prompt 1) with per-programme year mapping — subjects never implicitly shared across programmes' years.
- **FR-CUR-4** Dynamic comparison of programmes and the 7/8-year variants: duration, entry requirements, subjects, books, depth, examination structure, completion requirements, recognition status.
- **FR-CUR-5** 15-year programme uses configurable stages (Preparatory → Primary → Secondary → Alimiyyah → Fazilat).
- **FR-CUR-6** Curriculum records store objectives, subject lists, prerequisites, prescribed books with verified editions, chapters covered, lessons required, learning hours, exercises, revision units, internal + annual examinations, completion criteria, source and verification status.

### 3.3 Lesson reader (FR-RDR) — the centrepiece

- **FR-RDR-1** Navigation hierarchy Programme → Academic Year → Subject → Book → Module → Chapter → Lesson with breadcrumbs and next/previous lesson navigation.
- **FR-RDR-2** Arabic source blocks: Naskh typography, RTL, full diacritics, correct punctuation, paragraph numbering, source attribution (book, volume, chapter, page).
- **FR-RDR-3** Every Arabic teaching passage is followed immediately by its Urdu translation; original Arabic, Urdu translation, detailed Urdu explanation and editor's notes are always visually distinct — never merged into one paragraph.
- **FR-RDR-4** Configurable lesson sections per subject (19-section structure; Sarf lessons support conjugation tables, Hadith lessons support narrator/source data, Fiqh lessons support ruling tables).
- **FR-RDR-5** Long-form support: pagination, chapter navigation, table of contents, progress preservation, reading history, bookmarks, personal notes, in-book search, adjustable font size and line height, print-friendly pages, downloadable materials where permitted.
- **FR-RDR-6** Reader controls: continue where stopped, mark lesson complete (opening ≠ completing), bookmark a passage, private note, highlight, distraction-free mode, night reading mode, print a chapter.
- **FR-RDR-7** Performance: very long mixed-language lessons load smoothly (paginated blocks, order and typography preserved).

### 3.4 Student learning management (FR-LMS)

- **FR-LMS-1** Registration, secure login, profile management, preferred language, selected programme, academic starting level, learning preferences.
- **FR-LMS-2** Enrolment in any of the five programmes; multi-programme enrolment where policy permits; the academic nature of each programme is clearly identified.
- **FR-LMS-3** Personalised dashboard: welcome, current programme/year, enrolled subjects, continue learning, recent lessons, overall + subject-wise progress, pending lessons, upcoming examinations, study goals, bookmarks, notes.
- **FR-LMS-4** Progress tracked at programme / year / subject / book / module / chapter / lesson level; accurate completion states; assessment-gated completion where configured.
- **FR-LMS-5** Personal study library: bookmarks, notes, reading history, revision list, completed lessons, saved vocabulary, study goals.
- **FR-LMS-6** Arabic vocabulary notebook: word, Urdu meaning, English meaning where useful, root letters, grammatical category, source lesson, personal note.
- **FR-LMS-7** Study planner with daily/weekly goals and streaks — without unhealthy study pressure.
- **FR-LMS-8** Privacy: students see only their own notes and data; teachers see progress only where authorised; dashboard especially optimised for mobile phones; progress updates persist.

### 3.5 Examinations and assessment (FR-EXAM)

- **FR-EXAM-1** Assessments at lesson, chapter, module, subject, book, academic-year and final-programme levels.
- **FR-EXAM-2** Sixteen question types: MCQ, multi-select, true/false, fill-in-the-blank, matching, short answer, long answer, Arabic translation, Urdu translation, Arabic grammatical analysis, i'rab, Sarf conjugation, Fiqh problem-solving, Hadith explanation, Quranic vocabulary, essay.
- **FR-EXAM-3** Classical subject assessments (Sarf pattern identification/Tasreef, Nahw parsing and Marfu/Mansub/Majrur, Fiqh legal questions with Hanafi principles, Aqeedah terminology and passages, Hadith translate/explain/technical terms, Tafsir verses/vocabulary/principles).
- **FR-EXAM-4** Question banks; every question linked to programme, year, subject, book, chapter, lesson, learning objective, difficulty, answer key or rubric, academic reviewer.
- **FR-EXAM-5** Examinations: randomisation, configurable time limits, marks allocation, passing scores, retakes, attempt history.
- **FR-EXAM-6** Automatic grading for objective questions; teacher grading for descriptive questions; no automatic authoritative grades for complex Arabic, Fiqh or theological answers without teacher review.
- **FR-EXAM-7** Detailed feedback, answer explanations, result reports: student-wise, subject-wise, class-wise, difficulty statistics, common mistakes, weak topics, revision recommendations.
- **FR-EXAM-8** Platform learning-completion certificates clearly distinguished from institutional sanads/degrees/Ijazah; no accreditation claims the Academy does not possess.

### 3.6 Digital library, search and glossary (FR-LIB)

- **FR-LIB-1** Searchable classical book catalogue organised by subject, author, historical period, language, academic level, programme, academic year, publisher, edition.
- **FR-LIB-2** Book detail pages: Arabic/Urdu/English titles, author biography (verified only), introduction, subject, academic importance, table of contents, chapters, related subjects, programmes using the book, authorised editions, related lessons.
- **FR-LIB-3** Author directory with verified scholarly background and life dates; no invented biographies.
- **FR-LIB-4** Global search across subjects, books, authors, chapters, lessons, Arabic passages, Urdu explanations, glossary, references, video resources — supporting Urdu and Arabic queries, with filters (programme, year, subject, book, content type) and Arabic normalisation while preserving original stored text.
- **FR-LIB-5** Arabic–Urdu glossary: term, translation, definition, English equivalent, root letters, grammatical category, subject, example, related terms, source — categories for Sarf, Nahw, Fiqh, Aqeedah, Hadith, Tafsir, Mantiq, Balagha.
- **FR-LIB-6** Copyright and licensing records for every digital resource; no unauthorised downloads.

### 3.7 YouTube resources (FR-VID)

- **FR-VID-1** Admin/teacher-managed video resources: URL, title, channel, thumbnail, language, description, subject, book, chapter, related lesson.
- **FR-VID-2** Privacy-conscious embeds inside relevant lessons; multiple videos and playlists; external links where embedding is unavailable.
- **FR-VID-3** Videos are optional; never scraped or reproduced without permission; never replace written lessons.

### 3.8 Administrative CMS, review and versioning (FR-CMS)

- **FR-CMS-1** Urdu-first admin dashboard with real counts (programmes, years, subjects, books, chapters, lessons, published/draft/awaiting-review, students, teachers, examination statistics) and informative graphs.
- **FR-CMS-2** Curriculum administration: create programmes, configure duration, create 7- and 8-year variants, stages, years, classes, subjects; assign subjects to programmes/years; assign books to subjects; configure editions, prerequisites, completion requirements.
- **FR-CMS-3** Book management with full records (Arabic/Urdu/English titles, author, subject, period, description, language, edition, publisher, volumes, copyright status, source reference, contents, chapters, programmes using the book, review status).
- **FR-CMS-4** Structured educational editor supporting Urdu, Arabic, English, mixed RTL/LTR blocks, tables, definitions, examples, exercises, Arabic quotations, Urdu translation blocks, mathematical notation where required, footnotes, scholarly references, images/diagrams, optional YouTube videos, attachments; lessons re-orderable, chapters reorganisable.
- **FR-CMS-5** Publishing workflow: Draft → Submitted for Review → Academic Review → Language Review → Approved → Published; separate academic and language approvals where configured; reviewers approve/reject/request corrections, comment on individual passages, verify Arabic quotations, Urdu translations, citations, and copyright permissions.
- **FR-CMS-6** Version control: previous versions, editor identity, modification date, change summary, approval history, published version; restore previous versions.
- **FR-CMS-7** Bulk content management: CSV/structured JSON imports of curriculum metadata with validation and error preview before import; never silently overwrite published content.
- **FR-CMS-8** Academic security: only authorised users edit/publish; students never access administrative routes; every sensitive action audit-logged.
- **FR-CMS-9** The complete institution is administrable **without modifying application source code**.

### 3.9 Visual themes (FR-THEME)

- **FR-THEME-1** Theme 1 — Navy & Cream, Modern Scholarly: navy blue navigation and headers, cream and white reading surfaces, teal highlights, clean academic interface.
- **FR-THEME-2** Theme 2 — Parchment & Brown, Heritage Library: warm parchment backgrounds, dark brown surfaces, antique gold details, classical manuscript-inspired decoration.
- **FR-THEME-3** Theme 3 — Emerald Green & Gold, Traditional Islamic: deep emerald green, antique gold accents, cream content surfaces, Islamic geometric patterns. **Default theme.**
- **FR-THEME-4** All three themes are one shared design system using shared design tokens and CSS variables: identical content, navigation, functionality and responsive behaviour — never three separate websites. Themes are switchable from the website navigation and the student profile, and the selected preference is saved and applied to every page; no feature exists in only one theme; Urdu Nastaliq/Arabic Naskh typography, RTL/LTR behaviour, long-form readability and full responsiveness are preserved in all three.
- **FR-THEME-5** Reference images (`progress-status/00-project-foundation/design-references/theme-*`) are visual design references only — never static backgrounds; all interface text is recreated as editable Unicode content.

## 4. Non-functional requirements

| ID | Requirement |
|---|---|
| NFR-1 | Urdu Nastaliq for Urdu, Arabic Naskh for classical text, readable Latin for English — self-hosted with fallbacks; correct shaping, diacritics, ligatures; no reversed text |
| NFR-2 | Block-level direction (Urdu/Arabic RTL, English LTR) and correct mixed-direction rendering inside paragraphs and tables |
| NFR-3 | Responsive excellence on phone (primary), tablet, laptop, desktop; zero horizontal overflow |
| NFR-4 | Long-lesson performance: smooth loading with pagination/lazy loading preserving text order and typography |
| NFR-5 | Security: server-side authorization, secure password handling, input validation, rate limiting, audit logs, protection against common vulnerabilities, secrets never committed |
| NFR-6 | Privacy: personal notes/bookmarks/progress private by ownership; teachers only where authorised |
| NFR-7 | SEO and accessibility: metadata, sitemap, friendly URLs, structured headings, RTL accessibility, fast loading |
| NFR-8 | Data safety: reversible migrations where practical, backups, preservation of existing users/records/content/progress in every update |
| NFR-9 | Honest completion: implementation, curriculum and content completeness separately measurable; statistics from real database figures, never inflated |
| NFR-10 | Maintainability: CMS-editable content, documented changes, tests for every major implementation before proceeding |

## 5. Constraints and assumptions

1. Greenfield project — no existing code, database, auth or UI (verified audit); nothing is assumed to exist.
2. Development sandbox has no PostgreSQL server; production targets managed PostgreSQL (portability rule, `TECHNICAL_ARCHITECTURE.md` §3).
3. Religious and curriculum content depends on **verified sources only**; where a source cannot be verified, content is labelled/omitted honestly rather than approximated.
4. Content production is a later phase (Prompts 11–12); this phase produces **no lessons and no curriculum records**.
5. Two visual themes ship as one design system (see `UI_UX_DESIGN_SYSTEM.md`); reference mockups live in `progress-status/00-project-foundation/design-references/`.

## 6. Out of scope for this phase

- Application implementation (Phase 1 continues with the design system; code follows in subsequent prompts).
- Curriculum population and lesson authoring (Phases 5).
- Live institutional data (only verified records, added later through the CMS).

## 7. Success metrics

1. A student completes an entire subject from written lessons alone, on a phone, in their chosen theme, with progress intact across sessions.
2. Every published lesson has passed academic + language review with traceable, verified sources.
3. All five programmes are structurally independent in the database — provable by audit queries.
4. 100% of administrative operations are performable through the CMS without code changes.
5. Release 1 (Arabic Foundations + Mizan al-Sarf) launches with all platform features while other subjects are developed.
