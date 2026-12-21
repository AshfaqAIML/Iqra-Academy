# Release 2 Plan — نحوِ میر (Nahw Mir)

Release 2 is the first M11 content-production iteration after the M12 launch
audit. Its goal follows the roadmap's instruction: after launching on Release
1, remaining subjects continue through M11 iterations, subject by subject,
each against its **complete verified syllabus** — never brief summaries.

## 1. Course selection

**نحوِ میر (Nahw Mir)** is the Release-2 course. Selection rationale:

- **Curriculum position** — the first nahw (syntax) primer in the Dars-e-Nizami
  sequence, directly following Mizan al-Sarf (sarf, Release 1). The source PDF's
  verified classical reference list for Arabic grammar gives the sequence:
  Mizan al-Sarf → Ilm-us-Sigha → Khasiyat-ul-Abwab → **Nahw-e-Mir** → Mi'ata
  Aamil → Hidayat-un-Nahw → Al-Kafiyah → Sharh Mulla Jami.
- **Catalogue state** — the book already exists in the library catalogue
  (Prompt 10, `verificationStatus: VERIFIED`, subject علمِ نحو), with authorship
  recorded as میر سید شریف جرجانی. The source PDF's Part-3 Nahw requirements
  (definitions, kalam, ism/fi'l/harf, i'rab, marfu'at/mansubat/majrurat,
  tawabi, parsing) map onto this book's contents directly.
- **Mapping state** — the M10 curriculum mapping already prescribes Nahw Mir
  at nine programme-years across all five variants (see §4), so producing it
  advances every programme family at once.

## 2. Source verification (structure verified from opened sources — nothing invented)

| Source | What it verified |
|---|---|
| Labbaik Library contents page (uselabbaik.com/library/nahw-mir) | The complete **35-section** contents of the Maktabat al-Bushra (Karachi) revised coloured edition, **75 pages**, with printed page anchors per section (pp. 5–75), including the book's own named divisions: باب اول — حروف عاملہ (در اسم، در مضارع), باب دوم — معمولات فعل معروف, باب سوم — اقسام اسماء عاملہ |
| Tafheem ul Islam Foundation — نحو میر series (52 lessons, opened) | The complete lesson-by-lesson teaching sequence of the whole book from مقدمة through خاتمہ حروفِ غیر عاملہ ۹ تا ۱۶ — every section topic confirmed, including the 16 types of اسم متمکن and the four types of اعرابِ مضارع |
| FAIZAN E DARS E NIZAMI — NAHW MEER درجہ اولی series (24 lessons, opened) | Independent confirmation of the first half of the same sequence (مقدمة → حروف ندا); teacher Akhtar ul Qadri; the playlist itself labels the book "درجہ اولی" (first-year Dars-e-Nizami) |
| Authorship sources (maktabatulishaat.com · dunya.com.pk · indianislamicmanuscript.com · besturdubooks.net) | میر سید شریف جرجانی (d. 816 AH / 1413 CE), counted among his student-era works; a manuscript catalogue record dated 2 Muharram 1131 AH confirms the authorship attribution historically |

The three structural sources **agree with one another section by section**,
the same standard the Mizan al-Sarf syllabus met in Release 1. The 35 edition
sections are grouped into 8 Academy teaching chapters; every chapter's
required-topic inventory is drawn from the verified section titles and the
teaching series' lesson topics, and every chapter cites its section and page
anchors.

## 3. Syllabus structure (populated and audited)

| Item | Count | Detail |
|---|---|---|
| Teaching chapters | **8** | باب ۱ مبانیِ نحو · باب ۲ علاماتِ کلمات و معرب/مبنی · باب ۳ اسم کی ابتدائی تقسیمات · باب ۴ اسم متمکن کی ۱۶ اقسام و اعرابِ مضارع · باب ۵ حروفِ عاملہ (کتاب کا باب اول) · باب ۶ فعل و معمولات (کتاب کا باب دوم) · باب ۷ اسمائے عاملہ و توابع (کتاب کا باب سوم) · باب ۸ خاتمہ — منصرف/غیر منصرف و حروفِ غیر عاملہ |
| Modules | **4** | مبانیِ نحو · اسم کی تقسیمات · عواملِ لفظیہ · اسمائے عاملہ و توابع و خاتمہ |
| Planned lessons (DRAFT) | **39** | 25–40 minutes each, 3 learning objectives each, prerequisite chain verified acyclic and backward-referencing |
| Required-topic inventory | **55 topics** | across the 8 chapters, all anchored to verified sources |
| Coverage rows | **56** | 9 programme-years × chapter sets (see §4) |
| CurriculumVersion | **5** (one per programme variant) | label ریلیز-۲: نحوِ میر تفصیلی نصاب, status **DRAFT** — activated only when lessons are produced and reviewed |

Files: `prisma/content/release2-nahw-mir-syllabus.ts` (verified data) ·
`prisma/populate-release2-syllabus.ts` (idempotent population) ·
`scripts/verify-release2-syllabus.mjs` (audit suite — **35/35 green**).

## 4. Per-programme coverage (7y/8y independence preserved)

| Programme | Years with Nahw Mir | Chapter split |
|---|---|---|
| 3-year (A) | Y1 | full book (8 chapters) |
| 5-year (B) | Y1, Y2 | Y1 full book · Y2 review/application |
| 7-year (C-7) | Y1, Y2 | Y1 full book · Y2 review |
| 8-year (C-8) | Y2, Y3 | Y2 chapters 1–4 · Y3 chapters 5–8 |
| 15-year (D) | Y4, Y5 | Y4 chapters 1–4 · Y5 chapters 5–8 |

The 7-year and 8-year placements differ in both year position and chapter
split — the variants remain genuinely independent (rule 3), verified by the
audit suite's independence check.

## 5. Production plan (next rounds)

Lesson content is produced through the shared Prompt-12 engine
(`prisma/lesson-production.ts`) in batches, chapter by chapter, each batch
through the real editorial workflow (draft → review records → approval →
publish), with Arabic teaching passages (تعلیمی متن) labelled as such,
immediate Urdu translations, exercises with answer keys, and honest
references. Proposed batches:

| Batch | Chapters | Lessons | Blocks | Status |
|---|---|---|---|---|
| R2-1 | باب ۱–۲ | 7 | 168 (actual) | ✅ **Produced & audited** — 24 blocks/lesson, full topic coverage CH1–CH2 |
| R2-2 | باب ۳ | 7 | 168 (actual) | ✅ **Produced & audited** — 24 blocks/lesson, CH3 full topic coverage, build 643/643 |
| R2-3 | باب ۴ | 6 | 144 (actual) | ✅ **Produced & audited** — actual matn text quoted (usul.ai digitization); CH4 full topic coverage; ch3 L05/L06 refreshed to the matn's own lists |
| R2-4 | باب ۵ | 5 | 120 (actual) | ✅ **Produced & audited** — matn text (فصل عوامل الإعراب: حروف جارہ/مشبہ بفعل/لا نفی جنس/ندا/نواصب/جوازم + حاشیات: أنِ مقدرہ، ادواتِ شرط); CH5 full topic coverage |
| R2-5 | باب ۶ | 6 | 220 (actual) | ✅ **Produced & audited** — matn text (الباب الثانی: فعل معروف/مجہول، فاعل و اقسامہ، چھ معمولات کی تعریفات، اقسامِ متعدی چارہ، ناقصہ ۱۷، مقاربہ ۴، مدح و ذم، تعجب دونوں صیغے)؛ SOURCE RESOLVED: usul.ai carries the full matn (pages 22–47 at /N URLs — harvest in progress-status/03-scholarly-research-and-references/)؛ CH6 full topic coverage |
| R2-6 | باب ۷–۸ | 8 | 285 (actual) | ✅ **Produced & audited** — matn text (باب سوم: ۱۱ اقسامِ اسمائے عاملہ + شرطِ اعتماد کے چھ سہارے + عواملِ معنوی + «تمت عوامل النحو»؛ خاتمہ: توابعِ خمسہ — صفت کا ۱۰/۵ اتباع، تاکید لفظی/معنوی، بدلِ اربعہ، عطفِ نسق و بیان؛ منصرف/غیر منصرف + اسبابِ نہہ (قائم مقامِ سببین سمیت)؛ حروفِ غیر عاملہ + «تمت»))؛ CH8-L02 میں پوری کتاب کا جامع مراجعہ + ایڈیشن گنتی کا فرق (۱۶/۱۷) درج؛ CH7–CH8 full topic coverage |

Definition of done per batch: every lesson in the batch PUBLISHED with review
records, per-topic coverage complete (coveredTopicsUr ⊇ chapter's
requiredTopicsUr), passage/translation pairing 100%, `verify-release2-lessons.mjs`
green, and the full build green. **The Release-2 CurriculumVersion is activated
only after all 39 lessons are published and the scholar-review requirement for
religious content is met.**

## 6. Release-2 success criteria

1. All 39 lessons published through the editorial workflow — none marked
   complete before review (rule 19).
2. Complete verified syllabus honoured — no brief summaries (rule 10); topic
   coverage audit green.
3. Nothing in Release 1 regressed — 63 published lessons, all suites green.
4. Mobile + RTL rendering verified for new lesson pages (rule 17).
5. Qualified scholar review of the published content (rule 13) — this is the
   known human dependency; the platform carries it as an explicit status.
6. **Matn-quote integrity audit — COMPLETE (2026-12-11):** every matn-sourced
   passage (27 of 39; the other 12 are labelled academy تعلیمی متن) verified
   sentence-by-sentence against the COMPLETE book text fetched from usul.ai's
   official API (progress-status/03-scholarly-research-and-references/release2-matn-usul-full.txt — the canonical harvest).
   Four small wording drifts found and repaired (ch4-L03, ch7-L02, ch7-L06,
   ch8-L02 — none changed meaning; all aligned to the source's exact wording).
   Suite `scripts/verify-release2-matn-quotes.mjs` green (14/14); method and
   findings in progress-status/05-assessment-and-quality-assurance/RELEASE2_MATN_AUDIT.md.
