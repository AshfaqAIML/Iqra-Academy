# CURRICULUM_ARCHITECTURE — Dars-e-Nizami Online Academy

> How the five Dars-e-Nizami programmes, their academic structures, subjects, books, lessons and
> reviews are organised, mapped and honestly labelled. Academic-integrity obligations that govern
> every rule in this document: `AGENTS.md` and `ACADEMIC_INTEGRITY.md`.

---

## 1. Curriculum philosophy

The Academy's academic model rests on one principle: **structure is data, integrity is
labelling.** The platform provides four programme families with independent academic structures;
each curriculum record carries its true classification and verification status, so students,
teachers and administrators always know whether they are following a verified institutional
syllabus or an Academy-designed pathway.

| Classification | Meaning | Label shown to students |
|---|---|---|
| `INSTITUTIONAL_VERIFIED` | Mapped from a recognised institution's **published** syllabus (e.g. Al-Jamiatul Ashrafia) — years, subjects, books taken from the source document, never mixed with another institution's structure | Institution name + source + academic year of the source |
| `BOARD_PRESCRIBED` | From an official examining board's documents (e.g. Tanzeem-ul-Madaris Ahl-e-Sunnat) | Board name + verification status |
| `ACADEMY_DESIGNED` | Designed by the Academy (condensed or intensive pathways, or where institutional material is unavailable) — never attributed to an institution | "Academy-designed programme" with an explicit description of what it covers and what it does not |

A programme may change classification only when a verified source is obtained; the change is
versioned (`CurriculumVersions`) and the previous label history is retained.

## 2. Programme families

### Family A — Three-Year Dars-e-Nizami (تین سالہ درسِ نظامی)
Academy-designed condensed programme (unless separately approved by a recognised institution).
Years 1–3: a clear progression from foundational Arabic and Islamic sciences to selected
intermediate texts and advanced introductory studies. **Never claimed equivalent to a
traditional Alimiyyah qualification.**

### Family B — Five-Year Dars-e-Nizami (پانچ سالہ درسِ نظامی)
Intensive Academy-designed programme (unless formally recognised). Years 1–5 with more depth
than Family A: structured Arabic, Sarf, Nahw, Fiqh Hanafi, Aqeedah, Tafsir, Hadith, Usul
al-Fiqh, Mantiq and other relevant sciences. The curriculum explicitly documents **which
advanced topics are covered and which require further specialisation.**

### Family C — Seven-Year and Eight-Year Dars-e-Nizami (سات / آٹھ سالہ درسِ نظامی)
Two **independent selectable variants** in one family:

- **Seven-Year (Variant 1):** Years 1–7, complete year-specific objectives, prescribed books
  and subjects, defined sequence of advanced studies, final Hadith requirements where included.
- **Eight-Year (Variant 2):** Years 1–8, a more extended subject sequence, additional time for
  Arabic, jurisprudence and classical sciences, Daurah-e-Hadith when prescribed by the verified
  programme.

Independence rule (permanent): the seven-year programme is **not** a renamed eight-year
programme. Separate records for years, subjects, books, chapters, lessons, objectives and
examinations; no shared curriculum rows beyond the global book/subject catalogues. Auditable by
database inspection at any time (Prompt 13, Part 3).

### Family D — Fifteen-Year Dars-e-Nizami (پندرہ سالہ درسِ نظامی)
Configurable academic stages — suggested ladder:

```
Preparatory (تعدیب) → Primary (ابتدائی) → Secondary (ثانوی) → Alimiyyah (عالمیت) → Fazilat (فضیلت)
```

The year/stage/subject/book distribution is mapped **only from a verified published
institutional syllabus** (an Ashrafia reference pathway requires the currently published
official syllabus and a careful mapping of its actual years, subjects and books). Where verified
institutional material is unavailable, a separately labelled **proposed Academy curriculum** is
created instead — never attributed to an institution, never a fabricated "official" year
distribution, never a mixture of institutions' curricula presented as one institution's
programme.

## 3. Subject taxonomy (22 subjects, global catalogue)

| # | Subject | Urdu/Arabic |
|---|---|---|
| 1 | Quran reading and Tajweed | تجوید و قرأت |
| 2 | Arabic language | زبانِ عربی |
| 3 | Ilm-us-Sarf (morphology) | علمِ صرف |
| 4 | Ilm-un-Nahw (grammar) | علمِ نحو |
| 5 | Arabic literature | ادبِ عربی |
| 6 | Arabic composition | انشائے عربی |
| 7 | Persian language (where prescribed) | زبانِ فارسی |
| 8 | Ilm-ul-Balagha (rhetoric) | علمِ بلاغت |
| 9 | Ilm-ul-Mantiq (logic) | علمِ منطق |
| 10 | Aqeedah and Ilm-ul-Kalam | عقائد و علمِ کلام |
| 11 | Hanafi Fiqh | فقہِ حنفی |
| 12 | Usul-ul-Fiqh | اصولِ فقہ |
| 13 | Tafsir-ul-Quran | تفسیرِ قرآن |
| 14 | Usul-ul-Tafsir | اصولِ تفسیر |
| 15 | Hadith | حدیث |
| 16 | Usul-ul-Hadith | اصولِ حدیث |
| 17 | Faraid (inheritance) | علمِ فرائض |
| 18 | Seerah | سیرتِ طیبہ |
| 19 | Islamic history | تاریخِ اسلام |
| 20 | Tasawwuf and ethics | تصوف و اخلاق |
| 21 | Munazara (polemics) | علمِ مناظرہ |
| 22 | Islamic research methodology | تحقیقی منہج |

Rules: the taxonomy is a global catalogue; programmes map subjects, never copy them. Subjects are
**not automatically assigned to identical years across programmes** — each mapping row states
its own year, objectives and requirements. Each subject defines configurable lesson sections
and subject-specific lesson presentation (see §6).

## 4. Curriculum hierarchy

```
Programme (family) → Academic Year [→ Stage for Family D] → Subject → Book → Module → Chapter → Lesson
```

- Every level carries its own metadata and audit fields.
- Breadcrumbs and next/previous navigation follow this hierarchy in the reader.
- Progress is tracked at programme / year / subject / book / module / chapter / lesson levels.
- A **book may be shared** between programme tracks; the mapping entities own all
  programme-specific data (year of study, chapters covered, lessons assigned, learning
  objectives, assessment requirements). See `DATABASE_ARCHITECTURE.md` §3 for the worked
  Noor-ul-Idah example.

## 5. Year-by-year curriculum record (required fields)

For every year of every programme, the CMS must produce a detailed curriculum document:

| Field | Content |
|---|---|
| Academic objectives | ماہانہ/سالانہ مقاصد — measurable outcomes in Urdu |
| Subject list | mapped subjects for that year (from the 22-subject catalogue) |
| Subject prerequisites | dependencies on earlier years' subjects/lessons |
| Prescribed book list | per subject, with author and verified edition |
| Chapters covered | per book, per the programme's mapping |
| Lessons required | lesson count derived from mapped chapters |
| Learning hours | realistic weekly/yearly hours |
| Exercises | per lesson/chapter exercise requirements |
| Revision units | scheduled revision |
| Internal examinations | term/monthly assessments |
| Annual examinations | year-end assessment structure |
| Completion criteria | what must be passed/completed to advance |
| Source & verification | institution/document/URL + academic year of source + status (for verified curricula) |

## 6. Lesson architecture (the teaching unit)

A lesson is a sequence of structured sections — configurable per subject (a Sarf lesson
presents conjugation tables; a Hadith lesson presents narrator and source-citation data):

```
1. سبق کا عنوان  2. تمہید  3. مقاصدِ تعلیم  4. سابقہ معلومات
5. اصل عربی عبارت → 6. اردو ترجمہ (immediately beneath each Arabic passage)
7. تفصیلی اردو تشریح  8. اہم اصطلاحات  9. لغوی وضاحت  10. قواعد اور علمی تحلیل
11. مثالیں  12. عملی تطبیقات  13. اہم علمی مباحث  14. سبق کا خلاصہ
15. سوالات  16. مشقیں  17. حوالہ جات  18. مزید مطالعہ  19. اختیاری ویڈیو
```

Four visual classes are always distinguishable in the reader: original Arabic (Naskh, with
volume/chapter/page attribution), Urdu translation (immediately under the Arabic), detailed Urdu
explanation, and editor's notes — never merged into one unstructured paragraph.

Subject-specific presentations: Sarf (conjugation tables, morphology), Nahw (parsing, sentence
trees, case endings), Fiqh (conditions, obligations, rulings, evidence, comparative tables),
Aqeedah (definitions, structured arguments, original texts with commentary), Tafsir (Quranic
passage, translation, vocabulary, exegesis, references), Hadith (Arabic text, translation,
source, narrators, explanation, technical analysis), Mantiq (definitions, logical structures,
diagrams), Balagha (Arabic examples, linguistic analysis).

## 7. Comparison system (dynamic, database-driven)

Students can compare all programme durations and the 7/8-year variants across: course duration ·
entry requirements · subjects · books · depth of study · examination structure · completion
requirements · academic recognition status. Comparison views render from curriculum data —
never from static copy — and clearly display each programme's classification label.

## 8. Source validation and provenance

Every curriculum record stores: source institution, publication/document/URL, academic year of
the source, and verification status. Institutional curricula are investigated **separately**
(Al-Jamiatul Ashrafia's published programme vs Tanzeem-ul-Madaris Ahl-e-Sunnat's documents vs
others) and never mixed while claiming to reproduce one institution's official syllabus.
Officially verified curricula are labelled separately from Academy-designed content; incomplete
curricula are never labelled complete.

## 9. Curriculum publishing workflow

Curriculum records follow the same review discipline as lessons: a programme's structure is
created by a Curriculum Administrator, reviewed, and only then marked ready; each programme has a
detailed curriculum document generated from the database. A programme is marked complete only
after its **entire required syllabus has been mapped and reviewed** (Prompt 11 §8).

## 10. Content production workflow (per subject)

```
1. Verify the syllabus      → authentic table of contents; all prescribed topics identified
2. Verify the textbook      → author, edition, source, permitted usage confirmed
3. Create all modules and chapters → complete subject structure BEFORE lessons are written
4. Write full Urdu lessons  → Arabic text, immediate Urdu translation, detailed explanation,
                              examples, exercises (16 question types available)
5. Academic review          → qualified scholars verify religious and technical content
6. Language review          → Arabic proofreading and Urdu editing
7. Publish                  → reviewed lessons become visible to students
8. Audit completeness      → published lessons compared with the verified textbook contents
```

The completeness rule: a chapter is never complete because its introductory lesson was written —
every required topic is mapped first, all lessons written, coverage verified against the book's
table of contents, and a coverage report produced (required topics, completed topics, missing
topics, lessons produced, lessons remaining, source verification status, academic review
status).

## 11. Research-candidate textbook list (candidates — not prescriptions)

Books below are **research candidates for verification**, not a claim that any institution
prescribes every book. Year placement and inclusion are decided per programme only after
source verification (Prompt 11).

| Discipline | Candidates |
|---|---|
| Sarf / Nahw | Mizan al-Sarf · Ilm-us-Sigha · Khasiyat-ul-Abwab (or locally prescribed equivalent) · Nahw-e-Mir · Mi'ata Aamil · Hidayat-un-Nahw · Al-Kafiyah · Sharh Mulla Jami |
| Hanafi Fiqh | Qanoon-e-Shariat · Noor-ul-Idah · Mukhtasar al-Quduri · Al-Hidayah · Fatawa Alamgiri · Radd al-Muhtar · Bahar-e-Shariat · Fatawa Razawiyya |
| Usul al-Fiqh | Usul al-Shashi · Noor-ul-Anwar · Al-Hussami · Al-Talwih ala al-Tawdih |
| Aqeedah | Al-Aqeedah al-Tahawiyyah · Al-Aqaid al-Nasafiyyah · Sharh al-Aqaid al-Nasafiyyah · appropriate Ahl-e-Sunnat Hanafi texts and commentaries |
| Hadith | Al-Arba'in al-Nawawiyyah · Riyad-us-Saliheen · Mishkat al-Masabih · Muwatta Imam Malik · Muwatta Imam Muhammad · Sahih al-Bukhari · Sahih Muslim · Sunan Abu Dawud · Jami' al-Tirmidhi · Sunan al-Nasa'i · Sunan Ibn Majah · Sharh Ma'ani al-Athar (where prescribed) |
| Tafsir / Quranic sciences | Tafsir al-Jalalayn · Tafsir al-Baydawi · Al-Fawz al-Kabir · Kanz-ul-Iman · Khazain-ul-Irfan · Tafsir Naeemi · Noor-ul-Irfan |
| Balagha / literature / logic | Al-Balaghah al-Wadihah · Talkhis al-Miftah · Maqamat al-Hariri · Al-Mirqat · Sharh Tahdhib |
| Faraid / supplementary | Al-Sirajiyyah · Usul al-Miras · classical Seerah, Tasawwuf and scholarly-ethics texts |

## 12. Completeness measurement (separately measurable — permanent rule 18)

Three independent dimensions are tracked and reported per programme:

| Dimension | Measures | Never mixed with |
|---|---|---|
| **Implementation** | does the software feature exist and work (CMS, reader, exams, search…) | content or curriculum state |
| **Curriculum completeness** | is the syllabus fully mapped and reviewed (years, subjects, books, chapters, lessons required) | lesson text production |
| **Content completeness** | are all required lessons written, reviewed, published — with coverage audit against the verified book TOC | software features |

Completion statistics use **actual database figures** and are never inflated; unreviewed or
incomplete material is never marked complete (Prompt 13, Part 9).

### Prompt 11 audit figures (2026-12-08, real DB counts)

- Mappings: 173 subject mappings / 160 book mappings / 123 prerequisites (Prompt 5) —
  unchanged and preserved.
- **Chapter coverage: 174 BookChapter inventory rows** (Quduri 60, Hidayah 56,
  Muwatta Malik 33, Mishkat 22, Mizan al-Sarf 3) and **225 MappedChapter rows**
  (3Y=2, 5Y=28, 7Y=61, 8Y=86, 15Y=48) — only source-verified structures carry
  inventories; ~45 other mapped books remain on honest prose scope (pending).
- **Verified editions: 2** (Al-Hidayah — Maktabat al-Bushra 1432 AH/2011, 8 vols;
  Muwatta Imam Malik — Bushra, 3 vols); all 89 of their chapter rows link
  `verifiedSourceEditionId`. Remaining books record the transmitted text pending
  edition verification.
- Institutions: 2 (Tanzeem-ul-Madaris — VERIFIED board reference; Al-Jamiatul
  Ashrafia — 15-year claim verified, full structure RESEARCHING) with separate
  authority records; 6 authorities, 6 curriculum versions (incl. the Tanzeem
  institution-specific DRAFT reference on the eight-year programme).
- Academic review: **not yet performed** — no programme is marked complete
  before it (§9).
