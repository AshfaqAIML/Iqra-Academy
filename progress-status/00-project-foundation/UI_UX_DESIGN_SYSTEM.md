# UI_UX_DESIGN_SYSTEM — Dars-e-Nizami Online Academy

> One shared design system, **THREE selectable visual themes**. The platform must look like a
> professional online Islamic university, digital library and traditional madrasa combined —
> never a generic LMS template. Content is always more important than decoration.
> Reference images: `progress-status/00-project-foundation/design-references/theme-01-navy-cream-modern/`,
> `theme-02-parchment-brown-antique-gold/`, `theme-03-emerald-green-gold/` (palette analysis
> in §2).

---

## 1. Design philosophy

1. **Scholarly, premium, restrained.** Deep tradition rendered with modern craftsmanship: generous whitespace, disciplined typography, quiet ornament.
2. **The lesson reader is the most carefully designed component** — long reading sessions, Arabic/Urdu pairing and clarity override every decorative ambition. Readability of long-form Arabic and Urdu lessons is the first test of every theme.
3. **One system, three themes.** Theme 1 (Navy & Cream — Modern Scholarly), Theme 2 (Parchment & Brown — Heritage Library) and Theme 3 (Emerald Green & Gold — Traditional Islamic, **default**) are token sets over a single component library: identical content, navigation, functionality, RTL behaviour and responsive layout. **These are not three separate websites** — no screen, component or feature exists in only one theme.
4. **References, not backgrounds.** The reference images are visual design guidance. Mockup lettering is never screenshotted or used as static backgrounds; every piece of text in the product is editable Unicode content (Urdu, Arabic, English) rendered by the platform's fonts.
5. **Urdu-first, RTL-first.** Layouts are designed RTL and mirrored to LTR; direction is decided per content block.
6. **No clutter:** no cartoon illustrations, no bright colour noise, no unnecessary gradients. Islamic geometric ornamentation is strongest in Theme 3, manuscript-inspired decoration in Theme 2, and nearly absent in Theme 1.

## 2. Themes and palettes

Palette values below are extracted from the selected reference images (dominant-colour analysis; bucketed to 16-step values) and refined into usable tokens.

| Theme | Extracted surfaces | Extracted accents | Informs |
|---|---|---|---|
| Theme 1 navy/cream | light cream `#f0f0f0`, ivory `#f0f0e0` | navy `#102030`, deep navy `#001030`, teal-tinted `#d0e0e0`/`#e0f0f0` | navigation, headers, highlights |
| Theme 2 parchment/brown | warm parchment `#f0e0c0`, parchment `#f0e0d0`, aged paper `#f0d0b0` | dark brown `#301000`/`#401000`, sepia `#602010` | surfaces, manuscript decoration |
| Theme 3 emerald/gold | cream `#f0f0e0`, parchment `#f0e0d0` | deep emerald `#003020`/`#004020`, darkest emerald `#002010` | identity, backgrounds, gold accents |

### Theme 1 — Navy & Cream · Modern Scholarly

Navy blue navigation and headers · cream and white reading surfaces · teal highlights · clean
academic interface.

| Token | Value | Use |
|---|---|---|
| `--color-primary` | `#1F3A5F` (navy blue) | Primary actions, active navigation |
| `--color-primary-deep` | `#102030` (reference navy) | Navigation, headers, footer |
| `--color-accent` | `#147D74` (teal) | Highlights, links, focus rings |
| `--color-surface` | `#FAFAF7` (white-warm) | Reading surfaces |
| `--color-surface-alt` | `#F0F0F0` (cream-light) | Cards, sidebars, dashboard chrome |
| `--color-ink` | `#212B36` | Body text |
| `--color-ink-muted` | `#5B6672` | Secondary text |
| `--color-line` | `#E4E4E0` | Hairline borders |
| `--color-success / warning / danger` | `#1E7A46` / `#946200` / `#B3261E` | Status |
| Ornament | none — typographic hierarchy carries the design | — |

### Theme 2 — Parchment & Brown · Heritage Library

Warm parchment backgrounds · dark brown surfaces · antique gold details · classical
manuscript-inspired decoration.

| Token | Value | Use |
|---|---|---|
| `--color-primary` | `#5C3A1E` (heritage brown) | Primary actions, active navigation |
| `--color-primary-deep` | `#301000` (reference dark brown) | Headers, footer, dark panels |
| `--color-accent` | `#C9A227` (antique gold) | Highlights, rules, illuminated details, focus rings |
| `--color-surface` | `#F5E9D0` (parchment) | Reading surfaces |
| `--color-surface-alt` | `#F0E0C0` (warm parchment) | Cards, sidebars, manuscript panels |
| `--color-ink` | `#3A2314` (sepia ink) | Body text |
| `--color-ink-muted` | `#7A5C40` | Secondary text |
| `--color-line` | `#DECBA4` | Hairline borders (aged-paper rule lines) |
| `--color-success / warning / danger` | `#1E7A46` / `#946200` / `#A03232` | Status |
| Ornament | 6–8% opacity manuscript flourishes, rule frames, corner ornaments | Section headers, card borders, callouts |

### Theme 3 — Emerald Green & Gold · Traditional Islamic — **DEFAULT**

Deep emerald green · antique gold accents · cream content surfaces · Islamic geometric patterns.

| Token | Value | Use |
|---|---|---|
| `--color-primary` | `#0B5345` (emerald) | Primary actions, active navigation |
| `--color-primary-deep` | `#003020` (reference emerald) | Hero bands, footer, admin chrome |
| `--color-accent` | `#B8860B` → `#C9A227` (antique gold) | Highlights, rules, icon accents, focus rings |
| `--color-surface` | `#F7F4E9` (cream) | Reading surfaces |
| `--color-surface-alt` | `#F0E0D0` (parchment) | Cards, sidebars, callouts |
| `--color-ink` | `#1D2B26` | Body text |
| `--color-ink-muted` | `#5C6B63` | Secondary text |
| `--color-line` | `#E2D9C3` | Hairline borders |
| `--color-success / warning / danger` | `#1E7A46` / `#9C6F19` / `#A03232` | Status |
| Ornament | 6–8% opacity geometric star-and-tessellation pattern | Section backgrounds, hero borders, card headers |

### Shared theme mechanics

- Themes swap **CSS custom properties only** on `<html data-theme="navy" | "parchment" | "emerald">`; components consume tokens, never raw values. Shared design tokens + CSS variables are the single source of truth — **not three separate websites**.
- **Default theme: Theme 3 (Emerald Green & Gold).** The choice is a persisted user preference (`UserProfiles.theme`), switchable **from the website navigation and from the student profile**; stored per user, applied consistently to every page.
- A blocking inline script applies the saved theme before first paint (no flash of the wrong theme); the server renders the stored preference from the profile/session.
- **Night reading mode** is a reading-surface token overlay available in *all three* themes; it is not a fourth theme.
- Semantic status colours, typography, spacing, radii and component behaviour are identical across themes; only palette, ornamentation density and accent character change.
- Identical functionality and content across themes is guaranteed by construction: theming is a token layer, never a component fork.

## 3. Typography

| Script | Primary font (self-hosted, woff2) | Fallbacks | Use |
|---|---|---|---|
| Urdu | **Noto Nastaliq Urdu** | Jameel Noori Nastaleeq (if licensed), Naskh system fonts, serif | Interface text, Urdu lessons, translations, explanations |
| Arabic | **Noto Naskh Arabic** (or Amiri for classical passages) | Scheherazade, Naskh system fonts | Quran/Hadith/classical passages with full diacritics |
| Latin | **Inter** | system-ui, sans-serif | Technical terminology, numerals in English contexts |

Rules:
- Per-script `font-family` applied at block level; Urdu line-height ≥ 2 (Nastaliq needs vertical room); Arabic ≥ 1.9 with diacritics enabled.
- Numerals: one consistent numeral setting platform-wide.
- Never reverse or "fix" RTL text manually — correct Unicode + `dir` attributes only.
- Type scale (rem, mobile-first): `0.75 / 0.875 / 1 / 1.125 / 1.25 / 1.5 / 1.875 / 2.25 / 3` (body 1.125rem for Urdu; reader adjustable ±).
- Font loading: `font-display: swap`, subset per script, preload the body weights. Excellent Urdu Nastaliq and Arabic Naskh rendering is preserved identically in **all three themes** — themes never change fonts.

## 4. Direction and mixed-language behaviour

1. `<html lang="ur" dir="rtl">` default; every content block sets its own `lang` + `dir` (Urdu rtl, Arabic rtl, English ltr).
2. Mixed inline runs (English term or Latin abbreviation inside an Urdu sentence) are isolated with `<bdi>` / `unicode-bidi: isolate` so punctuation and order stay correct.
3. Tables, conjugation grids and navigation are mirrorable: layout uses CSS logical properties (`margin-inline-start`, `padding-inline-end`, `text-align: start`) — never physical left/right.
4. Zero horizontal overflow at 360px width for any Urdu paragraph, Arabic table or navigation — tested in CI with RTL visual tests in all three themes.
5. Arabic quotations keep their own block styling (Naskh, larger size, attribution line: book · volume · chapter · page) with the Urdu translation **immediately beneath** in a visually paired block.

## 5. Layout, spacing, elevation

| Token | Value |
|---|---|
| Spacing scale | 4 · 8 · 12 · 16 · 24 · 32 · 48 · 64 · 96 px |
| Radius | `sm 4px` · `md 8px` · `lg 14px` · `pill 999px` (Theme 2 may use slightly softer radii for manuscript panels via token, not component fork) |
| Shadows | 1 (rest cards), 2 (raised/navigation), 3 (modals); soft, low-spread |
| Reading measure | 62–72ch; lesson reader column `min(100% - 2rem, 72ch)` centered |
| Breakpoints | `sm 640` · `md 768` · `lg 1024` · `xl 1280` · `2xl 1536` px |
| Grid | 12-column desktop; 4-column tablet; single-column mobile; content-first |

## 6. Component library (shared by all three themes)

**Navigation & structure:** header (logo, menu, theme switcher, auth), responsive drawer menu, breadcrumbs, footer, sidebar (student/admin), tabs, pagination (RTL-aware).

**Content & learning:** programme cards, course selector, subject cards, book cards, chapter list, lesson navigation (prev/next, progress), **Arabic text block**, **Urdu translation block**, Urdu explanation block, editor's-note block, callout (definition/important/revision), data table (conjugation/parsing/comparison), exercise set with answer-key reveal, examination components (question card, option list, timer, progress, result summary), progress indicators (lesson/chapter/subject/year), search bar with filters, glossary term card, video embed card (privacy-conscious), bookmark/highlight controls, note editor, vocabulary notebook entry.

**Forms & admin:** form fields (RTL labels), admin data tables (sortable, filterable, bulk actions), publish-workflow status chips, review comment threads (anchored to blocks), version history list, import wizard with validation preview, notification toasts, modals, empty states (honest: "no published lessons yet" — never fake data).

**Accessibility baseline for every component in every theme:** visible focus ring (theme accent), keyboard operable, ARIA labels in Urdu, contrast ≥ 4.5:1 body / 3:1 large, touch targets ≥ 44px, `prefers-reduced-motion` respected (ornament animation disabled).

## 7. Key screens (16)

1. **Home** — hero (academy name Urdu+English, mission, نصاب دیکھیں / تعلیم شروع کریں), four programme cards, subject directory, library highlights, how learning works, academic philosophy, featured/latest sections, FAQ, footer.
2. **Curriculum directory** — four programme cards with comparison entry point.
3. **Programme landing** — classification label, duration, structure overview, year map, subjects, books, recognition status, enrol action.
4. **Academic year selection** — year/stage navigation (Family D shows stage ladder).
5. **Subject directory / 6. individual subject** — subject cards with progress where enrolled.
7. **Book library / 8. book details** — catalogue with filters; detail page with metadata, TOC, editions, related lessons.
9. **Chapter directory** — chapter list with lesson counts and completion state.
10. **Lesson reader** (centrepiece) — §8.
11. **Student dashboard** — continue learning, current programme/year, progress, goals, upcoming exams, bookmarks, notes.
12. **Admin dashboard** — real statistics, charts, review queues, quick actions.
13. **Lesson editor** — block editor (Arabic/Urdu blocks, tables, exercises, references, video), metadata drawer, submit-for-review action.
14. **Examination interface** — timed exam player, question palette, review/submit, results + feedback.
15. **Search results** — grouped by type, filters (programme, year, subject, book, content type), Urdu/Arabic query support.
16. **Personal notes & bookmarks** — personal library with revision list and saved vocabulary.

Every screen is implemented once and themed three ways through tokens.

## 8. Lesson reader (design contract)

- Comfortable measure; adjustable text size (3 steps up/down), adjustable line-height (3 steps), night mode, distraction-free mode (hides chrome), print stylesheet per chapter.
- Arabic block → paired Urdu translation directly beneath, visually bound (shared border/indent), then explanation and examples; four content classes always distinguishable by typography and surface, not colour alone.
- Sticky in-lesson progress bar + block positions persist (continue-where-stopped).
- Actions on selected text: bookmark, note, highlight, save word to vocabulary.
- Print mode: clean black-on-white, Arabic/Urdu pairing preserved, references complete.
- **Long-form readability first:** every theme's reading surface must pass the same contrast and measure tests for multi-hour Arabic/Urdu study sessions.

## 9. Responsive and testing obligations

- Mobile-first QA at 360 / 375 / 414 / 768 / 1024 / 1280 / 1536 px — **tested across desktop, tablet and mobile, in all three themes**, with RTL visual regression tests (Playwright screenshots) on home, reader, tables, exams and admin tables.
- Every screen verified in all three themes before a milestone closes (checkpoint: Frontend).

## 10. Theme acceptance checklist

- [ ] All three themes selectable from website navigation and student profile; preference saved and applied to every page
- [ ] Default theme is Theme 3 — Emerald Green & Gold
- [ ] Switching themes changes palette/ornament only — structure, content, navigation, functionality and responsive behaviour identical in all three
- [ ] Night reading mode works in all three themes
- [ ] Contrast, focus rings and readability pass in all three themes
- [ ] Urdu Nastaliq and Arabic Naskh typography unaffected by theme switch
- [ ] No raw colour values outside token files; one shared component architecture (no theme forks)
- [ ] No text baked into images — all lettering is editable Unicode
- [ ] All three themes fully responsive at mobile / tablet / desktop
