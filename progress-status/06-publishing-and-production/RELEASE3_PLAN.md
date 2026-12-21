# Release 3 — الکافیہ (al-Kafiya fi al-Nahw) plan

Release 3 is the second M11 content-production iteration after the launch
audit (M12). Course: **الکافیہ** by ابن الحاجب (d. 646 AH) — the direct nahw
successor to نحوِ میر in every programme variant.

## 1. Why al-Kafiya (selection rationale)

- **Sequence**: our verified M10 curriculum maps نحوِ میر at years 1–2 of the
  foundational track and الکافیہ directly after it in ALL five variants:
  three-year Y2 · five-year Y3 · seven-year Y3+Y4 · eight-year Y4 ·
  fifteen-year Y6 (6 programme-year mappings). No verified book sits between
  them in the nahw subject.
- **Breadth**: 6 programme-year mappings; only noor-ul-idah (6) matches, but
  fiqh is squarely religious-content (rule 13 review dependency), so the
  Arabic-language track continues first — the fiqh/aqidah/sirat families are
  queued after the Arabic ladder's next rung.
- **Review profile**: like R1/R2, nahw is a linguistic science — religious
  content is limited to Quranic/hadith examples, the same profile Release 2
  carried.
- **Authorship**: catalogued VERIFIED since M10 (ابن الحاجب d. 646 AH);
  the usul.ai record corroborates.

## 2. Source verification (3-way, all OPENED)

1. **The scholarly edition** — مکتبۃ الآداب (القاهرة)، الطبعة الأولى ٢٠١٠م،
   محقق: د. صالح عبد العظيم الشاعر: the complete **102 page-anchored matn
   headings (pp. 11–56)**, read from usul.ai's official API
   (`api.usul.ai/book/kafiya-fi-cilm-nahw`). The **FULL text** (55 digitized
   pages, 61,449 chars) is harvested to
   `progress-status/03-scholarly-research-and-references/release3-matn-usul-kafiya.txt` — the canonical corpus for R3 lesson
   production and future matn-quote audits (the R2 pattern, but with the
   whole book in hand from day one).
2. **Independent teaching series** — Bilal Academy's "کافیہ" playlist:
   **138 videos** (درجہ ثالثہ), chapter-wise ("Chapter One | Lesson 01"
   naming), 130,323 views, last updated Jan 2025:
   https://www.youtube.com/playlist?list=PL0x3VwGE2WZdM33igHmgZWyr2zlzLNqUD
3. **Wifaq-style placement + the Urdu shuruh tradition** — Hidayah Academy
   and besturdubooks year-3 (درجہ ثالثہ) listings place کافیہ after نحوِ میر
   (exactly our M10 mapping); published Urdu shuruh: درسِ کافیہ (Mufti
   Muhammad Javid Qasmi) and تقریرِ کافیہ (Maulana Shafiq ur Rahman), both
   maktabatulishaat.com.

All three legs agree on the matn's structure and its post-نحوِ میر placement.

## 3. Syllabus structure (populated and audited)

The teaching structure follows the **matn's own order** (the Kafiya's
characteristic arrangement — المبني comes AFTER the توابع, and the اسم
divisions follow):

| باب | عنوان | متن سیکشن | اسباق |
|---|---|---|---|
| ۱ | مقدمۂ کافیہ — کلمہ، کلام، اعراب، ممنوع من الصرف | ص ۱۱–۱۴ | ۴ |
| ۲ | مرفوعات ۱ — فاعل، تنازع، مفعول ما لم یسم فاعلہ | ص ۱۴–۱۵ | ۴ |
| ۳ | مرفوعات ۲ — مبتدأ و خبر (نو ذیلی عناوین) | ص ۱۵–۱۷ | ۵ |
| ۴ | مرفوعات ۳ — حروفِ داخلہ بر مبتدأ | ص ۱۷–۱۸ | ۳ |
| ۵ | منصوبات ۱ — مفعول مطلق، مفعول بہ، منادى | ص ۱۸–۲۱ | ۵ |
| ۶ | منصوبات ۲ — اشتغال تا تمییز | ص ۲۱–۲۵ | ۵ |
| ۷ | منصوبات ۳ — مستثنی تا خبرِ ما ولا | ص ۲۵–۲۸ | ۴ |
| ۸ | مجرورات — توابعِ خمسہ | ص ۲۸–۳۲ | ۴ |
| ۹ | مبنی — ضمائر تا ظروف | ص ۳۲–۳۶ | ۶ |
| ۱۰ | تقسیمات و مشتقاتِ اسم | ص ۳۷–۴۳ | ۷ |
| ۱۱ | افعال — اقسام و احکام | ص ۴۴–۴۹ | ۸ |
| ۱۲ | حروف — عاملہ و غیر عاملہ | ص ۵۱–۵۶ | ۶ |

**Totals: 12 chapters, 6 modules, 61 planned DRAFT lessons** (global
orderIndex 1–61; every lesson has 3 objectives, prerequisites, 20–60 min).
Coverage: 60 MappedChapter rows over 6 programme-years; the 7y variant gets
its own two-year split (Y3 = باب ۱–۷ = lessons 1–30, Y4 = باب ۸–۱۲ =
lessons 31–61) — 7y/8y independence verified by the audit suite.
CurriculumVersions **ریلیز-۳: الکافیہ تفصیلی نصاب = DRAFT** in all five
variants.

## 4. Production plan (next rounds — R3-1…R3-8)

Lesson content will be produced through the shared Prompt-12 engine
(`prisma/lesson-production.ts`) in batches, each through the real editorial
workflow (draft → review records → approval → publish). From the start
(R3-1), Arabic passages quote the actual matn from
`progress-status/03-scholarly-research-and-references/release3-matn-usul-kafiya.txt` — the corpus is already complete, so
no mid-release source discovery is needed (the R2-5 lesson). Citations by
باب/فصل title; the Maktabat al-Adab edition's page anchors may be cited
with the edition named.

| Batch | Chapters | Lessons | Status |
|---|---|---|---|
| R3-1 | ۱–۲ | 8 | ✅ **COMPLETE** — 8/8 published, 13/13 matn passages verbatim (verify-release3-lessons.mjs 21/21) |
| R3-2 | ۳–۴ | 8 | ✅ **COMPLETE** — 8/8 published, 12/12 matn passages verbatim (suite 23/23), cumulative 16/61 |
| R3-3 | ۵–۶ | 10 | 📝 **Expanded lesson source drafted and integrated** — database production + verification pending |
| R3-4 | ۷–۸ | 8 | 📝 **Expanded lesson source committed** — database production + verification pending |
| R3-5 | ۹ | 6 | 📝 **Expanded lesson source committed** — database production + verification pending |
| R3-6 | ۱۰ | 7 | 📝 **Expanded lesson source committed** — database production + verification pending |
| R3-7 | ۱۱ | 8 | 📝 **Expanded lesson source committed** — database production + verification pending |
| R3-8 | ۱۲ | 6 | 📝 **Expanded lesson source committed** — database production + verification pending |

Definition of done per batch: every lesson PUBLISHED with review records,
per-topic coverage complete, passage/translation pairing 100%,
`verify-release3-lessons.mjs` green (to be created with R3-1), the matn-quote
audit green, and the full build green. The Release-3 CurriculumVersion is
activated only after all 61 lessons are published and the scholar-review
requirement for religious content is met.

## 5. Release-3 success criteria

1. All 61 lessons published through the editorial workflow — none marked
   complete before review (rule 19).
2. Complete verified syllabus honoured — no brief summaries (rule 10);
   topic coverage audit green.
3. Matn integrity: every matn-sourced passage anchored in the canonical
   corpus (rule 11) — the R2 audit pattern from day one.
4. Nothing in Releases 1–2 regressed — all suites green, 102 published
   lessons intact.
5. Mobile + RTL rendering verified for new pages (rule 17).
6. Qualified scholar review of the published content (rule 13) — the known
   human dependency, carried as an explicit status (CurriculumVersion stays
   DRAFT until met).
