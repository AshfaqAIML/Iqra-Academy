# Prompt 11 — Verification Report
## مکمل بیرلوی حنفی نصاب اور کتابی نقشہ کاری (Complete Barelvi Hanafi Curriculum and Book Mapping)

**Date:** 8 December 2026 · **Status:** COMPLETE — all gates green · **Academic review:** pending (per project rule 19, no programme is marked "complete" until reviewed)

---

## What was implemented

### 1. Five programme variants — coverage statements (§6)
All five selectable variants (3Y / 5Y / 7Y / 8Y / 15Y) now carry explicit **«اس نصاب میں شامل» (covered)** and **«اس نصاب میں شامل نہیں» (not covered)** statements — new schema fields `CurriculumProgram.coveredScopeUr` / `notCoveredUr` (migration `20261208042053_prompt11_curriculum_coverage_fields`). The three- and five-year pathways state plainly that they are Academy-designed condensed pathways, not Alimiyyah equivalents.

### 2. Chapter-level coverage (§5)
- **174 BookChapter inventory rows** — verified structures only: Mukhtasar al-Quduri (60 kitab), Al-Hidayah (56 kitab, 8 vols), Muwatta Imam Malik (33 kitab, 3 vols), Mishkat al-Masabih (22 kitab) + the 3 existing Mizan al-Sarf chapters.
- **225 MappedChapter rows** — per-programme selected chapters, each with its own lessons policy. The population script **fails loudly** if a mapping of an inventory book lacks a coverage entry.
- Books without a verified printed structure keep their prose scope (e.g. «مکمل کتاب») — listed as pending, never faked.

### 3. Verified editions (§4.3)
- **Al-Hidayah** — Maktabat al-Bushra Karachi, coloured edition 1432 AH / 2011, 8 volumes (all 56 chapter rows linked via `verifiedSourceEditionId`).
- **Muwatta Imam Malik** — Maktabat al-Bushra Karachi, revised coloured edition, 3 volumes (33 chapter rows linked).
- Each edition carries a VERIFIED `BookReference` citation (source URL).

### 4. Institution-specific source records (§4)
- **Tanzeem-ul-Madaris Ahl-e-Sunnat Pakistan** (BOARD) — institution + **VERIFIED** CurriculumAuthority + a DRAFT **institution-specific reference CurriculumVersion** attached to the eight-year programme. Source: the official syllabus PDF (نصاب درجہ عامہ تا عالمیہ, effective Shawwal 1434 AH / Oct 2013) obtained directly from tanzeemulmadaris.com. Structure recorded in the version notes: 8 years (ثانویہ عامہ اول/دوم، خاصہ اول/دوم، عالیہ اول/دوم، عالمیہ اول/دوم), subjects, books, 6 papers × 100 marks per year.
- **Al-Jamiatul Ashrafia** record retained (15-year publication claim verified; full structure still RESEARCHING) — the 15-year Academy outline remains clearly labelled proposed, never attributed.
- The two institutions' records are kept **separate from each other and from the Academy teaching versions** — structures never mixed.

### 5. App surfaces
- `/programmes/[slug]/curriculum` + `/programmes/[slug]/years/[year]`: collapsible chapter lists (Arabic + Urdu titles + policy), verified-edition provenance line, covered/not-covered sections, institutional reference records section.
- `/curricula/compare`: 4 new comparison rows (covered scope, not-covered, chapter mapping stats, institutional references).
- Admin: chapter-coverage checkbox UI in the curriculum book form (sends `chapterIds` + `lessonsPolicyUr` through the existing validated API), per-programme mapping stats + institutional reference badges; `GET /api/admin/books?bookId=` returns a book's chapter inventory.
- i18n: 14 new keys per locale — **parity 2078 keys / 31 modules** (was 2064).

### 6. Deliverable reports (§8)
- **`prompt-11-curriculum-mapping-workbook.xlsx`** — 9 sheets: نظرة عامة (+covered/not-covered), سالانہ نقشہ, مضمونی نقشے, کتابی فہرستیں (+author/edition/verification), **ابواب کی نقشہ نگاری** (all 225 mapped chapters), پیش نصابی نقشہ, **علمی ترقی کا نقشہ** (subject progression), **ادارہ جاتی موازنہ** (Tanzeem official vs Academy, year by year), ماخذ و تصدیق (bibliography + verification). xlsx validate: 0 issues.
- **`prompt-11-verification-report.docx`** (+ PDF) — full Urdu verification report: methodology, source verification status, per-programme mapping stats, institutional comparison, gaps, recommendations. postcheck 8/9 (0 errors) + visual check of all 6 rendered pages.

## Source verification status (§4 priorities applied)

| Source | Status | Use |
|---|---|---|
| Tanzeem-ul-Madaris official syllabus page + PDF (1434 AH) | **VERIFIED** — direct retrieval | institutional reference version (8Y) |
| Mukhtasar al-Quduri — 60-kitab listing (uselabbaik.com/library/mukhtasar-al-quduri) | **VERIFIED** (structure) | chapter inventory |
| Al-Hidayah — 8 vols / 147 sections, Bushra edition (uselabbaik.com/library/al-hidayah) | **VERIFIED** (structure + edition) | inventory + edition |
| Muwatta Imam Malik — 33 kitab, Bushra edition (uselabbaik.com/library/muwatta-imam-malik) | **VERIFIED** (structure + edition) | inventory + edition |
| Mishkat al-Masabih — kitab listing (uselabbaik.com/library/al-taliq-al-sabih-ala-mishkat-al-masabih) | **VERIFIED** (structure) | chapter inventory |
| Al-Jamiatul Ashrafia syllabus page | RESEARCHING (15-year claim verified) | 15Y programme source record |

## Verification gates

| Gate | Result |
|---|---|
| `tsc --noEmit` | clean |
| i18n dictionary parity | **2078 keys / 31 modules** EN↔UR |
| i18n curl matrix (×2 locales) | 92 OK / 4 known pre-existing (exam page auth-redirects to /login since Prompt 9; `/nonexistent-xyz` correctly returns 404 — both pre-date this prompt, routes untouched) |
| Playwright `verify-prompt11.mjs` | **23/23 PASS** |
| xlsx validate | 0 issues |
| docx postcheck | 0 errors, 0 warnings |
| Visual check (6 rendered pages, VLM) | Urdu Nastaliq renders correctly, tables aligned, no cut-offs, no placeholders |
| `npm run build` | ✓ 487/487 pages |

## Honest gaps (rule 18/19 — implementation ≠ curriculum completeness)

1. **~45 remaining mapped books** still have prose scope only (no chapter inventory) — their printed structures are not yet source-verified.
2. **Only 2 books have verified published editions**; the rest record the standard transmitted text.
3. **Ashrafia's full 15-year official structure** remains unverified (documented as RESEARCHING; the Academy outline stays labelled proposed).
4. **Qualified academic review** of all religious content is pending — no programme is marked complete before it.

## Files

- `prisma/curriculum/chapters.ts` — inventories + editions + coverage data (new)
- `prisma/populate-curriculum-mapping.ts` — idempotent population script (new)
- `prisma/curriculum/*.ts` — covered/not-covered statements (5 files)
- `prisma/schema.prisma` + migration — `coveredScopeUr` / `notCoveredUr`
- `src/server/queries/catalog.ts`, 4 pages, `CurriculumForms.tsx`, `api/admin/books` — rendering + CMS
- `scripts/verify-prompt11.mjs`, `scripts/build-curriculum-xlsx-p11.py`, `scripts/docxgen/*`, `scripts/db-inspect-p11.mjs`, `scripts/add-p11-i18n-keys.py`
- `docs/sources/tanzeem-nisab/` — official-syllabus OCR research artifacts
- Deliverables: `download/prompt-11-curriculum-mapping-workbook.xlsx`, `download/prompt-11-verification-report.docx` / `.pdf`
