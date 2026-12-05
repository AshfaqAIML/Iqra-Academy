# Dars-e-Nizami Online Academy — درسِ نظامی آن لائن اکیڈمی

A complete online Islamic educational institution for the Sunni Hanafi Ahl-e-Sunnat
(Barelvi) tradition: a digital madrasa, Islamic library, online classroom,
examination system and educational publishing platform. Urdu is the primary
instructional language; Arabic source texts are always paired with their Urdu
translation immediately underneath.

- Architecture documents: [`docs/`](./docs) (8 initiation documents)
- Design references: [`docs/design-references/theme-01…03`](./docs/design-references)
- Verification report: `download/prompt-2-verification-report.md` (with the session that produced it)

## Stack

| Layer | Choice |
|---|---|
| Framework | Next.js 16 (App Router) + React 19 + TypeScript |
| Styling | Tailwind CSS 4 (CSS-first tokens) |
| Fonts | Noto Nastaliq Urdu · Noto Naskh Arabic · Inter — self-hosted via `next/font` |
| Testing | Playwright (RTL × responsive × 3-theme verification) |

(Dependency discipline: `TECHNICAL_ARCHITECTURE.md` §2 — nothing beyond the stack table without a recorded reason.)

## One design system, three selectable themes

Theme 1 **Navy & Cream** (Modern Scholarly) · Theme 2 **Parchment & Brown**
(Heritage Library) · Theme 3 **Emerald Green & Gold** (Traditional Islamic,
**default**) — token sets over a single component library
(`<html data-theme="navy" | "parchment" | "emerald">`). Switching a theme swaps
CSS custom properties only: content, navigation, functionality, RTL behaviour and
responsive layout are identical by construction. Night reading mode is a
theme-tinted overlay available in all three themes.

## Run

```bash
npm install
npm run dev     # development
npm run build   # production build (124 routes)
npm start       # production server
node ../scripts/verify-ui.mjs   # full verification suite (build first)
```

## Structure

```
src/app/          routes — public pages, student area, admin, reader, exam, search, notes
src/components/   ui/ (primitives) · theme/ · layout/ · learn/ · reader/ · student/ · admin/
src/data/         curriculum catalogue: programmes, subjects, books, chapters, lessons, exam
src/lib/          types, theme metadata, progress (client study state)
docs/             architecture documents + design references
```

### Data honesty (academic integrity)

All curriculum data is clearly labelled: draft year structures carry a visible
"مجوزہ خاکہ" (proposed outline) notice, books list only universally established
authorships, and the two demonstration lessons are marked
**ڈیمانسٹریشن** — nothing unreviewed is ever presented as complete or published.
Verified curriculum records arrive in the curriculum phase (Prompt 5) through
the CMS; backend, database and authentication arrive in Prompt 3.

## Milestone status

- **M1 — Architecture & design system: implemented.** All 16 screens live in all
  three themes; 110/110 verification checks pass (RTL, responsive 360–1280px,
  theme switching/persistence, fonts, reader controls, exam flow). See the
  verification report and `docs/DEVELOPMENT_ROADMAP.md`.
