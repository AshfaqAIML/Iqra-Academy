# Bilingual Platform Architecture (Urdu + English)

This document describes the complete bilingual (i18n) system implemented for
the Dars-e-Nizami Online Academy. One application, one database, one shared
component architecture — no separate English website.

## 1. Locale model

| Locale | Direction | Interface typography | Role |
| --- | --- | --- | --- |
| `ur` (default) | RTL | Noto Nastaliq Urdu | Primary instructional + interface language |
| `en` | LTR | Inter | Supplementary interface language |

Every page is served under an explicit locale prefix (`/ur/...`, `/en/...`).
The root and unprefixed paths are normalised by the proxy, which preserves the
requested path and negotiates the locale:

`NEXT_LOCALE` cookie → `Accept-Language` header → default (`ur`).

## 2. Request flow

```
proxy (src/proxy.ts, Next 16 proxy convention — formerly middleware)
 ├─ 1. Locale routing via next-intl createMiddleware (routing from src/i18n/routing.ts):
 │      /            → 307 /ur            (or /en via Accept-Language)
 │      /about       → 307 /ur/about      (path always preserved)
 │      /en/…        → untouched
 └─ 2. Private-area session gate (cookie presence, UX only): unauthenticated
        visits to /{locale}/admin|dashboard|study|notes|vocabulary|profile
        redirect to /{locale}/login?next=… ; real authorization is enforced
        server-side in every API route and admin page.

[locale] layout (src/app/[locale]/layout.tsx)
 ├─ <html lang dir> per locale (true RTL/LTR — §3)
 ├─ All three font families always loaded (Nastaliq, Naskh, Inter): Urdu and
 │  Arabic CONTENT blocks keep their script fonts in BOTH locales
 ├─ Theme init script (independent of locale — §8)
 └─ NextIntlClientProvider + ThemeProvider + SiteHeader/SiteFooter
```

## 3. Translation system (§5)

- **Runtime dictionaries**: `messages/en.json`, `messages/ur.json` — generated,
  never edited by hand.
- **Source of truth**: `messages/src/{en,ur}/<module>.json` — 28 modules
  (common, navigation, home, about, faq, legal, contact, resources, teachers,
  search, curricula, programmes, subjects, library, reader, exams, auth,
  settings, profile, student, study, notes, vocabulary, admin, themes, meta,
  accessibility, errors).
- **Build + completeness gate**: `scripts/i18n-build.mjs` deep-merges the
  modules and enforces EN↔UR key parity at every depth plus non-empty values;
  it fails the build on any gap. Run `node scripts/i18n-build.mjs` after every
  dictionary change.
- **Typed keys**: `src/i18n/global.d.ts` augments next-intl's `AppConfig`
  with the shape of `messages/en.json` — every `t("…")` call is verified by
  `tsc`. A missing key is a compile error, not a runtime fallback.
- **Locale-aware navigation**: `src/i18n/navigation.ts` (Link, useRouter,
  usePathname, redirect) keeps or swaps the locale segment; switching locale
  with the same pathname preserves the user's exact page (§1).
- **Helpers**: `src/i18n/content.ts` (`pickTitle`, `pickName`, `pickField`)
  pick recorded database English with honest fallback to the original Urdu.

## 4. Interface language vs content language (§4 — the core policy)

The language switcher changes ONLY the interface. It never translates
classical educational content:

- **Interface** (translated): navigation, headers, buttons, forms, tables,
  breadcrumbs, reading controls, TOC, exam instructions/timers/results,
  admin chrome, error and success messages, empty states, tooltips.
- **Content** (never machine-translated, never fabricated): Arabic passages,
  Urdu translations, lesson titles, book descriptions, year/subject
  objectives and assessments, exam questions/options, entry/depth/completion
  requirements, teacher bios, true/false options, grammatical categories.
  In the EN interface these render in their original language with
  `dir="rtl" lang="ur|ar"` + `font-urdu`/`font-arabic`, with a content note
  (`common.originalUrduContent` / `common.originalArabicUrduContent`) shown
  once per section.
- **Curated bilingual data** (recorded, reviewed — not machine translation):
  programme titles/descriptions/classifications, stage and year names,
  transliterated book titles and author names (Prisma columns
  `*En`, backfilled by `prisma/backfill-english.ts`).

## 5. Persistence (§6)

- **Guests**: the switcher sets the `NEXT_LOCALE` cookie (1 year, same-origin)
  — read by the proxy on every later visit.
- **Authenticated users**: the switcher also PATCHes
  `UserProfile.preferredLanguage`; the login API returns it (and restores the
  cookie), so the user lands in their own locale after every sign-in and
  across sessions.
- **First visit**: `Accept-Language` negotiation (en→`/en`, otherwise `/ur`).
- Switching while reading a lesson keeps programme, book, chapter and lesson.

## 6. Themes (§8)

The three themes (Navy & Cream, Parchment & Brown, Emerald Green & Gold)
share one design system; labels live in the `themes` dictionary module.
`ThemeProvider` re-applies the persisted `data-theme`/`data-reading`
attributes after soft navigations, so six theme × locale combinations work
and neither choice ever resets the other.

## 7. Localized API errors (§2)

All API routes return through `handle()` (src/server/http.ts): error
envelopes carry `errorUr` (original) + `error` (localized from the
`NEXT_LOCALE` cookie via the same `errors` dictionary). Zod validation
issues are localised by issue code. Clients render
`apiErrorMessage(body)` (`src/lib/api-error.ts`).

## 8. SEO

- `sitemap.ts` emits `/ur` canonical URLs with `hreflang` alternates for `en`.
- `robots.ts` disallows the locale-prefixed private areas (`/*/admin`, …).
- Per-locale `generateMetadata` on every page; `<html lang dir>` per locale.

## 9. RTL/LTR implementation (§3)

- CSS logical utilities everywhere (`text-start/end`, `ms/me/ps/pe`,
  `start/end`, `border-s`); no two separate layouts.
- Directional icons flip: `<span className="rtl:hidden">→</span><span
  className="ltr:hidden">←</span>` (breadcrumbs use `‹`/`›` respectively).
- Percent signs, date locales (`ur-PK`/`en-GB`) and number formatting follow
  the interface locale; content keeps its script fonts and direction.
- The desktop header uses `2xl` breakpoints in both locales (English labels
  are long); tablet/laptop widths get the drawer menu, which contains the
  full navigation AND the language switcher is always visible in the header.

## 10. Verification (§11)

- `scripts/i18n-build.mjs` — parity + emptiness gate (CI-able).
- `tsc --noEmit` — typed key verification.
- `scripts/i18n-curl-matrix.sh` — every page × both locales (200 public,
  307 same-locale login for private).
- `scripts/verify-i18n.mjs` — headless Chromium end-to-end suite (22 checks:
  direction/lang attributes, translated nav, backfilled English data,
  switcher path preservation incl. lesson pages, guest + first-visit
  negotiation, all six theme × locale combinations, theme/locale
  independence, content separation, translated 404, registration/login
  locale restore, dashboard context on switch, profile persistence +
  cookie restore, admin both locales, mobile 375px layout, sitemap/robots).
- `scripts/check-i18n-keys.mjs` — audits all translator call sites against
  both compiled dictionaries (guards against MISSING_MESSAGE).
