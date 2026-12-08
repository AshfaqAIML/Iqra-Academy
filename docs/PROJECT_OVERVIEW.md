# PROJECT_OVERVIEW — Dars-e-Nizami Online Academy

> **درسِ نظامی آن لائن اکیڈمی** · Dars-e-Nizami Online Academy
> Master project overview. Source of requirements: `upload/Hanafi Dars-e-Nizami Schools.pdf` (Prompts 1–13).
> Status: Approved architecture baseline · Governing rules: `AGENTS.md` (20 permanent project rules).

---

## 1. Executive summary

Dars-e-Nizami Online Academy is a complete digital madrasa: an online Islamic educational
institution — not a generic LMS — in which students study the classical Islamic sciences of the
traditional Dars-e-Nizami curriculum through **comprehensive written lessons**, structured around
prescribed classical books, with exercises, examinations and optional video lectures.

The platform serves the **Sunni Hanafi Ahl-e-Sunnat (Barelvi)** educational tradition.
**Urdu is the primary instructional language.** Classical Arabic passages are preserved accurately
with their Urdu translation displayed immediately beneath. English appears only as supplementary
technical terminology. All interface text is Urdu-first with an RTL default.

The Academy offers **four programme families with five selectable programmes** (the seven-year and
eight-year variants belong to one family but are independently structured and independently
selectable). Every programme has its **own academic structure**: years, stages, subjects, book
assignments, chapters, lessons, examinations and learning outcomes — sharing platform
infrastructure but never sharing curriculum records by accident.

## 2. Platform objectives

1. Provide a genuinely useful online madrasa in which a student can study entire subjects and
   books through comprehensive written lessons — **able to complete the assigned reading
   curriculum without watching a single video**.
2. Preserve the four programme families and their separate academic structures permanently.
3. Teach from verified classical textbooks with accurate Arabic originals, immediate Urdu
   translations, detailed Urdu explanations, examples, tables, exercises and examinations.
4. Give administrators a complete CMS so the entire institution — curricula, books, lessons,
   assessments, glossary, video resources — is manageable **without modifying application code**.
5. Maintain academic integrity: verified curricula are labelled by true source and status;
   Academy-designed pathways are clearly distinguished from institutional ones; nothing
   unreviewed or incomplete is ever presented as complete.
6. Deliver an excellent mobile and desktop reading experience with correct Urdu (Nastaliq),
   Arabic (Naskh), RTL and mixed-direction rendering.

## 3. Educational orientation and languages

| Aspect | Policy |
|---|---|
| Tradition | Sunni Hanafi Ahl-e-Sunnat (Barelvi) |
| Primary language | Urdu — instruction, interface, explanations |
| Classical texts | Arabic originals preserved accurately; Urdu translation **immediately underneath** |
| Supplementary | English for useful technical terminology only |
| Interface default | Urdu, RTL, at every level; direction decided per content block (Urdu/Arabic RTL, English LTR) |
| Fiqh framework | Hanafi; authoritative position distinguished from disputed views |
| Videos | Optional supplements embedded from YouTube; never a replacement for written lessons |

## 4. Programme families (four families, five selectable programmes)

| Family | Programme (Urdu) | Duration | Classification | Key constraints |
|---|---|---|---|---|
| A | Three-Year Dars-e-Nizami (تین سالہ درسِ نظامی) | 3 years | Academy-designed condensed programme (unless separately approved by a recognised institution) | Foundation → selected intermediate texts → advanced introductory studies. **Never claimed equivalent to a traditional Alimiyyah.** |
| B | Five-Year Dars-e-Nizami (پانچ سالہ درسِ نظامی) | 5 years | Intensive Academy-designed (unless formally recognised) | More depth than Family A: structured Arabic, Sarf, Nahw, Fiqh Hanafi, Aqeedah, Tafsir, Hadith, Usul al-Fiqh, Mantiq, etc.; states which advanced topics are covered and which require further specialisation. |
| C-1 | Seven-Year Dars-e-Nizami (سات سالہ درسِ نظامی) | 7 years | Variant 1 of Family C | Years 1–7 with complete year-specific objectives, prescribed books, advanced-study sequence and final Hadith requirements where included. **Not a renamed eight-year programme.** |
| C-2 | Eight-Year Dars-e-Nizami (آٹھ سالہ درسِ نظامی) | 8 years | Variant 2 of Family C | Years 1–8, extended subject sequence, additional time for Arabic, jurisprudence and classical sciences, Daurah-e-Hadith when prescribed by the verified programme. |
| D | Fifteen-Year Dars-e-Nizami (پندرہ سالہ درسِ نظامی) | 15 years | Institutional-reference or Academy-designed (labelled honestly) | Configurable stages: Preparatory → Primary → Secondary → Alimiyyah → Fazilat. Year/stage distribution mapped from a **verified published institutional syllabus only**; never invented; never a mixture of institutions. |

Presentation rule: the public site shows **four prominent programme cards** (3-year, 5-year,
7/8-year, 15-year); the seven-year and eight-year variants are separate selectable programmes
behind the Family C card.

## 5. User roles

| Role | Purpose |
|---|---|
| Super Administrator | Full platform control: users, roles, configuration, deployment-level settings |
| Academic Director | Academic governance: programme approval, review policy, publication authority |
| Curriculum Administrator | Creates programmes, variants, stages, years, subjects, mappings, prerequisites, completion requirements |
| Subject Author | Writes lesson content in the structured editor |
| Arabic Proofreader | Verifies Arabic passages, diacritics, quotations against sources |
| Urdu Editor | Edits and verifies Urdu translations and explanations |
| Academic Reviewer | Religious/technical review; approve, reject, request corrections, comment on passages |
| Teacher | Manages classes, monitors authorised student progress, grades descriptive answers |
| Student | Studies lessons, completes exercises and examinations, tracks progress |

Authorization is enforced **server-side**; students can never reach administrative routes. Roles have
clearly defined permissions; sensitive administrative actions are audit-logged.

## 6. Website pages

**Public** — Home (hero: نصاب دیکھیں / تعلیم شروع کریں, four programme cards, subject directory,
classical library, how learning works, academic philosophy, featured books/lessons/subjects,
latest courses, resources, FAQ, footer) · About · All curricula · Programme details · Subject
directory · Individual subject · Book directory · Book details · Teacher directory · Educational
resources · Contact · Privacy policy · Terms · Academic disclaimer.

**Student** — Dashboard (current programme/year, continue learning, progress, goals, bookmarks,
notes) · Programme enrolment · Academic year & subject navigation · Lesson reader (Arabic/Urdu
blocks, adjustable size/line-height, night mode, distraction-free mode, print mode, bookmarks,
highlights, private notes, reading history) · Book/chapter navigation · Personal study library
(bookmarks, notes, history, revision list, completed lessons, saved vocabulary, study goals) ·
Arabic vocabulary notebook · Study planner · Examinations · Results.

**Admin** — Urdu-first dashboard (programmes/years/subjects/books/chapters/lessons counts,
published/draft/awaiting-review lessons, students, teachers, examination statistics, graphs) ·
Curriculum administration · Book management · Chapter & lesson editor (Tiptap-based) · Publishing
workflow queues (Draft → Submitted → Academic Review → Language Review → Approved → Published) ·
Version history & restore · Bulk import (CSV/JSON) · Question banks · Examination reports ·
Glossary & video-resource management.

## 7. Core workflows

**Student learning:** register → choose programme(s) → enrol → navigate Programme → Year →
Subject → Book → Module → Chapter → Lesson → study Arabic passage with immediate Urdu
translation → read detailed explanation, examples, tables, vocabulary → complete exercises with
answer keys → take examinations → mark lessons complete → track progress at programme / year /
subject / book / module / chapter / lesson level. Opening a lesson never auto-completes it.

**Admin publishing:** author writes in structured editor → draft → submit for review → academic
review (religious/technical; Arabic quotations, citations, copyright verified) → language review
(Arabic proofreading, Urdu editing) → approval → publication. Separate academic and language
approvals where configured; every version, editor, date, change summary and approval is retained
and restorable.

**Assessment:** question bank (16 question types; every question tied to programme/year/subject/
book/chapter/lesson/objective/difficulty with answer key or rubric) → examination configuration
(randomisation, time limits, marks, pass scores, retakes) → objective questions auto-graded;
descriptive answers teacher-graded → results, feedback, reports (student-wise, subject-wise,
class-wise, difficulty statistics, common mistakes, weak topics, revision recommendations) →
platform certificates clearly distinguished from institutional sanads/degrees/Ijazah.

## 8. Functional requirements (summary)

1. Five selectable programmes with independent structures (four families; 7- and 8-year independent variants).
2. Full curriculum hierarchy: Programme → Academic Year → Subject → Book → Module → Chapter → Lesson.
3. Curriculum records with objectives, subjects, prerequisites, prescribed books, chapters, lessons, learning hours, exercises, revision units, internal + annual examinations, completion criteria — per programme, per year.
4. Dynamic comparison of all programmes and variants (duration, entry requirements, subjects, books, depth, examinations, completion, recognition status).
5. Shared books across programmes with programme-specific mappings (year, chapters, lessons, objectives, assessments) — never duplicated books.
6. 22-subject taxonomy (Quran & Tajweed through research methodology) mapped per programme; subjects never auto-assigned to identical years across programmes.
7. Written lesson reader — the platform's centrepiece: Arabic Naskh source blocks with attribution (volume/chapter/page), immediate Urdu translation beneath, distinct translation/explanation/editor's-note styling, 19 configurable lesson sections, subject-specific presentations (Sarf conjugation tables, Nahw parsing, Fiqh ruling tables, Hadith narrator data, etc.).
8. Long-form support: pagination, chapter navigation, table of contents, progress preservation, reading history, bookmarks, notes, in-book search, adjustable typography, print mode.
9. Complete CMS: curriculum administration, book management, rich-text editor, publishing workflow with reviews, version control & restore, bulk import with validation and no silent overwrites.
10. Student LMS: enrolment, multi-level progress tracking, vocabulary notebook, study planner with streaks (without unhealthy pressure), personal library.
11. Examination system: 7 assessment levels, 16 question types, question banks, randomisation, time limits, auto/teacher grading, feedback, result reports, honest certificates.
12. Digital library: searchable catalogue by subject/author/period/language/level/programme/year/publisher/edition; author directory (never invented biographies); Arabic–Urdu glossary; global search with Arabic normalisation; copyright/licensing records for every resource.
13. YouTube integration: optional, admin-managed, privacy-conscious embeds with metadata; never scraped or reproduced content.
14. Search across subjects, books, authors, chapters, lessons, Arabic passages, Urdu explanations, glossary, references and videos — with filters by programme, year, subject, book, content type.
15. All content editable through the CMS; no curriculum data hard-coded in frontend components.

## 9. Non-functional requirements (summary)

| Area | Requirement |
|---|---|
| Typography & RTL | Urdu Nastaliq + Arabic Naskh + modern Latin with fallbacks; correct shaping, diacritics, ligatures; block-level direction; no reversed text; no horizontal overflow on mobile |
| Visual themes | **Three selectable themes on one shared design system**: Theme 1 — Navy & Cream (Modern Scholarly), Theme 2 — Parchment & Brown (Heritage Library), Theme 3 — Emerald Green & Gold (Traditional Islamic, **default**); identical content, navigation, functionality and responsive behaviour; switchable from navigation and profile, preference saved (`UI_UX_DESIGN_SYSTEM.md`) |
| Responsiveness | Excellent mobile reading; desktop, laptop, tablet, phone optimised |
| Performance | Long lessons load smoothly; pagination/lazy loading without breaking text order or typography |
| Security | Server-side authorisation, secure password handling, input validation, rate limiting, protection against common vulnerabilities, secrets never committed |
| Privacy | Students see only their own data; teachers only where authorised; private notes stay private |
| SEO & accessibility | Metadata, sitemap, friendly URLs, structured headings, correct language declarations, RTL accessibility, fast loading |
| Reliability | Error handling, audit logs, DB indexes, backups, migration documentation |
| Integrity | Implementation, curriculum and content completeness **separately measurable**; never inflated completion statistics |
| Maintainability | Working features preserved during updates; reversible migrations; changes documented; tests passing before proceeding |

## 10. Non-goals (explicit)

- Not a generic LMS template or a content-light "Islamic articles" website.
- No claim that condensed pathways equal an Alimiyyah, or any accreditation the Academy does not possess.
- No invented classical quotations, Hadith, Quranic references, authors, editions or page numbers.
- No unauthorised copyrighted downloads or reproduced YouTube content.
- No mixed-institution "official" curricula; no video-only courses; no brief summaries published as textbook lessons.

## 11. Success criteria

1. A student can enrol in any of the five programmes and study a genuinely complete subject end-to-end from written lessons alone.
2. Every published lesson passes academic and language review with traceable sources.
3. All four families remain structurally independent — verifiable by database inspection.
4. The entire institution is administrable through the CMS without code changes.
5. Release 1 (Arabic Foundations + Mizan al-Sarf with all platform features) launches while remaining subjects are developed.
