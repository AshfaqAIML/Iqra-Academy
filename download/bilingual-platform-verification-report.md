# Bilingual Platform Verification Report — Urdu + English Interface

**Date:** 2026-12-07 · **Scope:** Complete website-wide Urdu/English language system
(12-section bilingual implementation brief) · **App:** Dars-e-Nizami Online Academy
(Next.js 16 App Router, React 19, Tailwind 4, Prisma 7 + PostgreSQL)

---

## 1. Implemented language features

| Requirement | Status | Implementation |
| --- | --- | --- |
| §1 Global language switcher in header (اردو / English) | ✅ | `LanguageSwitcher` — radiogroup, keyboard accessible, `aria-checked` current state, always visible on public + authenticated + admin pages; also in account settings (profile page) |
| §1 Switch preserves current page | ✅ | `router.replace(pathname, {locale})` — verified on curricula AND deep lesson pages; no homepage reload |
| §2 Complete website-wide translation | ✅ | 1,293 dictionary keys × 2 locales, EN↔UR parity enforced by build gate; typed keys verified by `tsc` |
| §3 True RTL/LTR architecture | ✅ | `<html lang dir>` per locale; CSS logical properties throughout; directional arrows flip (`rtl:hidden`/`ltr:hidden`); locale typography (Nastaliq ↔ Inter); content keeps script fonts in both locales |
| §4 Interface ≠ content language | ✅ | Arabic passages + Urdu translations NEVER translated in either locale (verified in code and browser); English mode shows a content-language note; no fabricated translations — recorded English data only |
| §5 Centralised translation system | ✅ | next-intl; `messages/src/{en,ur}/<module>.json` (28 modules) → generated `messages/{en,ur}.json`; typed keys (`AppConfig` augmentation); locale-aware routing; completeness checks (`scripts/i18n-build.mjs`) |
| §6 Language persistence | ✅ | Guests: `NEXT_LOCALE` cookie (1 year). Members: `UserProfile.preferredLanguage` (switcher PATCH), restored after login + across sessions (login response + cookie). First visit: `Accept-Language` negotiation. Manual switch never blocked |
| §7 Language-aware URLs | ✅ | `/ur/...` + `/en/...` for every page; proxy preserves paths; per-locale metadata; hreflang alternates in sitemap |
| §8 Three themes × two locales | ✅ | Six combinations verified in-browser with no horizontal overflow; theme/locale fully independent (soft-nav re-apply fix in `ThemeProvider`); emerald default unchanged |
| §9 Language selector in settings | ✅ | Header (every page) + profile/account preferences (`LanguageSwitcher authenticated`) |
| §10 Translation quality | ✅ | Formal Urdu preserved verbatim from the original interface; natural professional English; consistent scholarly-term glossary (Ilm-us-Sarf, Ilm-un-Nahw, Fiqh, Usul-ul-Fiqh, Aqeedah, Tafsir, Hadith, Usul-ul-Hadith, Mantiq, Balagha — transliterated, never awkwardly translated) |
| §11 Testing & QA | ✅ | 4 automated layers — see §5 below |

## 2. Translated pages (all routes in BOTH /ur and /en)

**Public:** home, about, academic disclaimer, contact, FAQ, privacy policy, terms,
learning resources, teachers, search (results + query params), curricula directory,
curriculum comparison, all 5 programme pages (3/5/7/8/15-year), programme full
curriculum, year-by-year programme pages, subjects directory, subject pages.

**Library & learning:** library listing (+ filters/search), book detail, book
chapters, full lesson reader (`/read/...`, incl. legacy-code redirects), exam
pages.

**Student areas (session-gated):** login, register, student dashboard, profile
(+ preferences incl. language + theme), my notes, saved vocabulary, study hub +
study bookmarks/completed/goals/history/revision.

**Admin (all pages + all components):** admin dashboard, curriculum manager +
per-programme detail, lesson editor hub, lesson detail, import, library, reviews,
plus BlockEditor, BookForms, CurriculumForms, ImportPanel, LessonCreateForm,
LessonEditor, ReviewForm, YearEditor.

**Shared chrome:** header (+ mobile drawer), footer, breadcrumbs, 404 page,
theme switcher, language switcher, progress components, callouts, modals, search
bar, section sidebars, cards, API error messages (localized per locale cookie).

## 3. Translation completeness report

- **Dictionary**: 1,293 keys per locale, 28 modules — **EN↔UR parity 100%**
  (enforced by `scripts/i18n-build.mjs`, which fails on any missing key or empty
  value).
- **Typed keys**: every `t("…")` call site is compile-time checked against the
  dictionary shape (`npx tsc --noEmit` clean).
- **Runtime key audit**: `scripts/check-i18n-keys.mjs` — all 415 static
  translator call sites resolve in both compiled dictionaries (no
  `MISSING_MESSAGE` at runtime).
- **Two next-intl runtime errors found and fixed during QA**: dotted permission
  keys (renamed), `t.rich` callbacks in Server Components (restructured).

## 4. Remaining Urdu/Arabic strings (all intentional content — §4)

| Location | Urdu present | Reason (intentional) |
| --- | --- | --- |
| Reader content blocks | Arabic passages, Urdu translations, lesson titles, questions/options | Classical educational content — never machine-translated; shown with content-language note in EN |
| `LessonBlockRenderer` / `TextBlocks` | 4 wrapper lines | `dir/lang` markers + script detection, not user-visible strings (block titles now translated) |
| `ImportPanel` | sample JSON | Example *data* payloads (nameUr/descriptionUr demo records) |
| Compare page | exam-structure prose, `سالِ` ordinals | Academic policy content, wrapped `<Urdu>` |
| `ReaderShell` / `LessonReader` | `ا− ا+ خط` | Harakat (Arabic diacritics) legend — script symbols |
| `VocabularyNotebook` | grammatical categories | Stored data values (users' saved entries) |
| `ExamPlayer` | `درست/غلط` | True/false options — grading matches the recorded `answerUr` verbatim |
| `SiteHeader` | `د` logo mark | Brand mark |
| Curriculum prose (objectives, assessments, entry/depth/completion requirements, book descriptions, teacher bios) | Urdu in EN mode | Scholarly content, no academically reviewed English translation exists — policy forbids fabricating one |

## 5. Test results

| Layer | Result |
| --- | --- |
| `node scripts/i18n-build.mjs` | **OK — 1,293 keys, EN/UR parity complete (28 modules)** |
| `npx tsc --noEmit` | **Clean** (no errors under `src/`) |
| `npm run build` (production) | **✓ 536 pages generated**, full route table incl. proxy + sitemap + robots |
| `scripts/i18n-curl-matrix.sh` — 64 page × locale checks + gates | **94/94 OK** (public 200 in both locales; private areas 307 → same-locale login with `?next=`; unknown paths 404 + noindex) |
| `scripts/verify-i18n.mjs` — 22 end-to-end browser checks (headless Chromium, production server) | **22/22 passed** |

**Playwright suite detail (all passed):** UR root `dir=rtl`/Urdu nav · EN root
`dir=ltr`/English nav · backfilled English programme titles · switcher
preserves curricula path · switcher preserves deep lesson context · guest
cookie persistence · first-visit Accept-Language (en→/en, ur→/ur) · theme
navy/parchment/emerald × ur/en without overflow (6/6) · locale switch never
resets theme; theme switch never resets locale · EN reader keeps Arabic passage
+ Urdu translation + English chrome · translated 404 both locales · register
(preferredLanguage=en) → login lands on /en/dashboard · dashboard keeps context
on switch · profile PATCH persists language across sessions (+ cookie restore) ·
admin dashboard both locales · mobile 375px hamburger + no overflow · sitemap
/ur canonicals + /en hreflang + robots private-area blocks.

**RTL/LTR results:** correct `dir`/`lang` on every audited page; logical
utilities throughout; flipped arrows/chevrons; no horizontal overflow at 375px,
1280px or 1600px in any of the six theme × locale combinations (the English
header initially overflowed at 1280px — fixed by moving the desktop nav to the
`2xl` breakpoint; tablet/laptop widths use the drawer).

## 6. Database changes

- **Migration `20261207031733_bilingual_interface_fields`** (additive, nullable
  columns only; existing data untouched):
  `CurriculumProgram.{descriptionEn, recognitionStatusEn, targetLearnerEn,
  academicLevelEn}`, `AcademicStage.titleEn`, `AcademicYear.titleEn`.
  (`Book.titleEn`, `Author.nameEn`, `UserProfile.preferredLanguage` already
  existed.)
- **Backfill** `prisma/backfill-english.ts` (idempotent): curated English for
  5 programme admin-field sets, 5 stages, 38 year titles, all 49 book titles,
  all 41 author names (established transliterations; traditional attributions
  keep their qualification). Coverage after backfill: 100% of the listed
  fields.
- No table data was otherwise modified; student progress, enrollments, exams
  and all Prompt 1–8 data preserved (verified: 5 programmes, 49 books,
  8 users, exam data intact).

## 7. Files modified (summary)

132 project files touched (126 modified + new). Key areas:

- **i18n architecture (new)**: `src/i18n/*` (routing, navigation, request,
  content helpers, typed messages, server-side API-locale), `src/proxy.ts`
  (composed locale routing + private gates), `next.config.ts` (next-intl plugin),
  `messages/src/{en,ur}/*.json` (28 modules) + generated `messages/{en,ur}.json`.
- **[locale] routes**: the whole `src/app/[locale]/**` tree moved under the
  locale segment; new not-found + catch-all; sitemap/robots updated.
- **Shared chrome**: header (+ new `LanguageSwitcher`), footer, nav label
  helpers, theme switcher/provider, breadcrumbs, progress/callout/modal/search/
  sidebar, cards.
- **API layer**: `src/server/http.ts` (localized error envelopes), login/register
  locale restore, `src/lib/api-error.ts`.
- **Data layer**: `src/server/queries/catalog.ts` (English sibling fields),
  `prisma/backfill-english.ts`, migration, `prisma/reset-dev-admin.ts` (dev
  fixture).
- **Docs**: `docs/I18N_ARCHITECTURE.md` (new), `docs/MIGRATIONS_AND_BACKUPS.md`
  (bilingual migration + backfill step).
- **Verification tooling**: `scripts/i18n-build.mjs`, `scripts/i18n-curl-matrix.sh`,
  `scripts/verify-i18n.mjs`, `scripts/check-i18n-keys.mjs` + migration guide.

## 8. Issues found and fixed during verification

1. EN header horizontal overflow at 1280px → desktop nav moved to `2xl`,
   compact theme labels `2xl`+ (drawer covers tablet/laptop).
2. Dotted permission keys broke next-intl (`INVALID_KEY`) → renamed
   (`users.view` → `users_view`).
3. Soft navigation (language switch) dropped `data-theme` → `ThemeProvider`
   re-applies persisted attributes; theme/local independence now verified.
4. `t.rich` with callbacks in Server Components (React 19 restriction) →
   restructured messages.
5. Pre-hydration theme script attribute warning → `suppressHydrationWarning` on
   `<html>` (documented pattern).
6. Dead `ProgramCard` component (zero imports) → removed.
7. Lesson block section titles were untranslated → moved to the `reader`
   dictionary (`blockTitles.*`).

## 9. Conclusion

The platform is a genuinely bilingual, professional Islamic educational
platform: an English-speaking user can navigate the entire website — public
catalogue, library, reader, student dashboard, exams and admin — in English,
while the classical Arabic texts and their Urdu translations are preserved
exactly as published. Urdu remains the primary instructional language, all
three visual themes work in all six theme × locale combinations, and the
translation system is gated by parity, type and end-to-end checks so future
content additions cannot silently regress either language.

Screenshots: `download/i18n-screenshots/` (13 pages × locales).
Raw suite output: `download/i18n-verification-results.json`.
