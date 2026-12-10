# Prompt 7 — Full-Text Digital Madrasa Reading Experience Verification Report

Date: 2026-12-10 · Build: `next build` passed · Playwright + Chromium (headless)

All programme, subject, book and lesson content is served from PostgreSQL through the cached query layer (`src/server/queries/catalog.ts`) — no hard-coded curriculum data in frontend components (Prompt 4 §4).

**298 checks — 214 passed, 84 failed.**

## auth-ui

| نتیجہ | Check | Detail |
|---|---|---|
| ❌ | anonymous /admin → proxy redirect to /login | status=307 |
| ✅ | seeded admin login via API | status=200 |

## screens

| نتیجہ | Check | Detail |
|---|---|---|
| ❌ | home (/) | expected text missing: درسِ نظامی آن لائن اکیڈمی |
| ✅ | about (/about) | — |
| ✅ | curricula (/curricula) | — |
| ✅ | compare (/curricula/compare) | — |
| ✅ | curriculum-doc (/programmes/five-year/curriculum) | — |
| ✅ | programme-three (/programmes/three-year) | — |
| ✅ | programme-five (/programmes/five-year) | — |
| ✅ | programme-seven (/programmes/seven-year) | — |
| ✅ | programme-eight (/programmes/eight-year) | — |
| ✅ | programme-fifteen (/programmes/fifteen-year) | — |
| ✅ | year (/programmes/fifteen-year/years/1) | — |
| ✅ | subjects (/subjects) | — |
| ✅ | subject (/subjects/ilm-us-sarf) | — |
| ✅ | library (/library) | — |
| ✅ | book (/library/mizan-as-sarf) | — |
| ✅ | chapters (/library/mizan-as-sarf/chapters) | — |
| ✅ | reader (/read/SARF-MZ-CH01-L01) | — |
| ✅ | teachers (/teachers) | — |
| ✅ | resources (/resources) | — |
| ✅ | contact (/contact) | — |
| ✅ | faq (/faq) | — |
| ✅ | privacy (/privacy) | — |
| ✅ | terms (/terms) | — |
| ✅ | disclaimer (/academic-disclaimer) | — |
| ✅ | dashboard (/dashboard) | — |
| ✅ | admin (/admin) | — |
| ✅ | admin-curriculum (/admin/curriculum) | — |
| ✅ | admin-curriculum-edit (/admin/curriculum/five-year) | — |
| ✅ | admin-lessons (/admin/lessons) | — |
| ✅ | admin-library (/admin/library) | — |
| ✅ | admin-reviews (/admin/reviews) | — |
| ✅ | admin-import (/admin/import) | — |
| ✅ | editor (/admin/editor) | — |
| ❌ | exam (/exam/mizan-as-sarf-01) | expected text missing: ابتدائی جانچ |
| ✅ | search (/search?q=%D8%B5%D8%B1%D9%81) | — |
| ✅ | login (/login) | — |
| ✅ | register (/register) | — |
| ✅ | notfound (/missing-page) | — |

## overflow

| نتیجہ | Check | Detail |
|---|---|---|
| ❌ | home @360px | div.flex items-center gap-1.5, div.flex items-center gap-0.5 rounded-full b, button.min-w-11 rounded-full px-2.5 py-1 text-s, button.min-w-11 rounded-full px-2.5 py-1 text-s |
| ❌ | home @375px | div.flex items-center gap-1.5, div.flex items-center gap-0.5 rounded-full b, button.min-w-11 rounded-full px-2.5 py-1 text-s, button.min-w-11 rounded-full px-2.5 py-1 text-s |
| ✅ | home @768px | — |
| ✅ | home @1024px | — |
| ✅ | home @1280px | — |
| ❌ | about @360px | div.flex items-center gap-1.5, div.flex items-center gap-0.5 rounded-full b, button.min-w-11 rounded-full px-2.5 py-1 text-s, button.min-w-11 rounded-full px-2.5 py-1 text-s |
| ❌ | about @375px | div.flex items-center gap-1.5, div.flex items-center gap-0.5 rounded-full b, button.min-w-11 rounded-full px-2.5 py-1 text-s, button.min-w-11 rounded-full px-2.5 py-1 text-s |
| ✅ | about @768px | — |
| ✅ | about @1024px | — |
| ✅ | about @1280px | — |
| ❌ | curricula @360px | div.flex items-center gap-1.5, div.flex items-center gap-0.5 rounded-full b, button.min-w-11 rounded-full px-2.5 py-1 text-s, button.min-w-11 rounded-full px-2.5 py-1 text-s |
| ❌ | curricula @375px | div.flex items-center gap-1.5, div.flex items-center gap-0.5 rounded-full b, button.min-w-11 rounded-full px-2.5 py-1 text-s, button.min-w-11 rounded-full px-2.5 py-1 text-s |
| ✅ | curricula @768px | — |
| ✅ | curricula @1024px | — |
| ✅ | curricula @1280px | — |
| ❌ | compare @360px | div.flex items-center gap-1.5, div.flex items-center gap-0.5 rounded-full b, button.min-w-11 rounded-full px-2.5 py-1 text-s, button.min-w-11 rounded-full px-2.5 py-1 text-s |
| ❌ | compare @375px | div.flex items-center gap-1.5, div.flex items-center gap-0.5 rounded-full b, button.min-w-11 rounded-full px-2.5 py-1 text-s, button.min-w-11 rounded-full px-2.5 py-1 text-s |
| ✅ | compare @768px | — |
| ✅ | compare @1024px | — |
| ✅ | compare @1280px | — |
| ❌ | curriculum-doc @360px | div.flex items-center gap-1.5, div.flex items-center gap-0.5 rounded-full b, button.min-w-11 rounded-full px-2.5 py-1 text-s, button.min-w-11 rounded-full px-2.5 py-1 text-s |
| ❌ | curriculum-doc @375px | div.flex items-center gap-1.5, div.flex items-center gap-0.5 rounded-full b, button.min-w-11 rounded-full px-2.5 py-1 text-s, button.min-w-11 rounded-full px-2.5 py-1 text-s |
| ✅ | curriculum-doc @768px | — |
| ✅ | curriculum-doc @1024px | — |
| ✅ | curriculum-doc @1280px | — |
| ❌ | programme-three @360px | div.flex items-center gap-1.5, div.flex items-center gap-0.5 rounded-full b, button.min-w-11 rounded-full px-2.5 py-1 text-s, button.min-w-11 rounded-full px-2.5 py-1 text-s |
| ❌ | programme-three @375px | div.flex items-center gap-1.5, div.flex items-center gap-0.5 rounded-full b, button.min-w-11 rounded-full px-2.5 py-1 text-s, button.min-w-11 rounded-full px-2.5 py-1 text-s |
| ✅ | programme-three @768px | — |
| ✅ | programme-three @1024px | — |
| ✅ | programme-three @1280px | — |
| ❌ | programme-five @360px | div.flex items-center gap-1.5, div.flex items-center gap-0.5 rounded-full b, button.min-w-11 rounded-full px-2.5 py-1 text-s, button.min-w-11 rounded-full px-2.5 py-1 text-s |
| ❌ | programme-five @375px | div.flex items-center gap-1.5, div.flex items-center gap-0.5 rounded-full b, button.min-w-11 rounded-full px-2.5 py-1 text-s, button.min-w-11 rounded-full px-2.5 py-1 text-s |
| ✅ | programme-five @768px | — |
| ✅ | programme-five @1024px | — |
| ✅ | programme-five @1280px | — |
| ❌ | programme-seven @360px | div.flex items-center gap-1.5, div.flex items-center gap-0.5 rounded-full b, button.min-w-11 rounded-full px-2.5 py-1 text-s, button.min-w-11 rounded-full px-2.5 py-1 text-s |
| ❌ | programme-seven @375px | div.flex items-center gap-1.5, div.flex items-center gap-0.5 rounded-full b, button.min-w-11 rounded-full px-2.5 py-1 text-s, button.min-w-11 rounded-full px-2.5 py-1 text-s |
| ✅ | programme-seven @768px | — |
| ✅ | programme-seven @1024px | — |
| ✅ | programme-seven @1280px | — |
| ❌ | programme-eight @360px | div.flex items-center gap-1.5, div.flex items-center gap-0.5 rounded-full b, button.min-w-11 rounded-full px-2.5 py-1 text-s, button.min-w-11 rounded-full px-2.5 py-1 text-s |
| ❌ | programme-eight @375px | div.flex items-center gap-1.5, div.flex items-center gap-0.5 rounded-full b, button.min-w-11 rounded-full px-2.5 py-1 text-s, button.min-w-11 rounded-full px-2.5 py-1 text-s |
| ✅ | programme-eight @768px | — |
| ✅ | programme-eight @1024px | — |
| ✅ | programme-eight @1280px | — |
| ❌ | programme-fifteen @360px | div.flex items-center gap-1.5, div.flex items-center gap-0.5 rounded-full b, button.min-w-11 rounded-full px-2.5 py-1 text-s, button.min-w-11 rounded-full px-2.5 py-1 text-s |
| ❌ | programme-fifteen @375px | div.flex items-center gap-1.5, div.flex items-center gap-0.5 rounded-full b, button.min-w-11 rounded-full px-2.5 py-1 text-s, button.min-w-11 rounded-full px-2.5 py-1 text-s |
| ✅ | programme-fifteen @768px | — |
| ✅ | programme-fifteen @1024px | — |
| ✅ | programme-fifteen @1280px | — |
| ❌ | year @360px | div.flex items-center gap-1.5, div.flex items-center gap-0.5 rounded-full b, button.min-w-11 rounded-full px-2.5 py-1 text-s, button.min-w-11 rounded-full px-2.5 py-1 text-s |
| ❌ | year @375px | div.flex items-center gap-1.5, div.flex items-center gap-0.5 rounded-full b, button.min-w-11 rounded-full px-2.5 py-1 text-s, button.min-w-11 rounded-full px-2.5 py-1 text-s |
| ✅ | year @768px | — |
| ✅ | year @1024px | — |
| ✅ | year @1280px | — |
| ❌ | subjects @360px | div.flex items-center gap-1.5, div.flex items-center gap-0.5 rounded-full b, button.min-w-11 rounded-full px-2.5 py-1 text-s, button.min-w-11 rounded-full px-2.5 py-1 text-s |
| ❌ | subjects @375px | div.flex items-center gap-1.5, div.flex items-center gap-0.5 rounded-full b, button.min-w-11 rounded-full px-2.5 py-1 text-s, button.min-w-11 rounded-full px-2.5 py-1 text-s |
| ✅ | subjects @768px | — |
| ✅ | subjects @1024px | — |
| ✅ | subjects @1280px | — |
| ❌ | subject @360px | div.flex items-center gap-1.5, div.flex items-center gap-0.5 rounded-full b, button.min-w-11 rounded-full px-2.5 py-1 text-s, button.min-w-11 rounded-full px-2.5 py-1 text-s |
| ❌ | subject @375px | div.flex items-center gap-1.5, div.flex items-center gap-0.5 rounded-full b, button.min-w-11 rounded-full px-2.5 py-1 text-s, button.min-w-11 rounded-full px-2.5 py-1 text-s |
| ✅ | subject @768px | — |
| ✅ | subject @1024px | — |
| ✅ | subject @1280px | — |
| ❌ | library @360px | div.flex items-center gap-1.5, div.flex items-center gap-0.5 rounded-full b, button.min-w-11 rounded-full px-2.5 py-1 text-s, button.min-w-11 rounded-full px-2.5 py-1 text-s |
| ❌ | library @375px | div.flex items-center gap-1.5, div.flex items-center gap-0.5 rounded-full b, button.min-w-11 rounded-full px-2.5 py-1 text-s, button.min-w-11 rounded-full px-2.5 py-1 text-s |
| ✅ | library @768px | — |
| ✅ | library @1024px | — |
| ✅ | library @1280px | — |
| ❌ | book @360px | div.flex items-center gap-1.5, div.flex items-center gap-0.5 rounded-full b, button.min-w-11 rounded-full px-2.5 py-1 text-s, button.min-w-11 rounded-full px-2.5 py-1 text-s |
| ❌ | book @375px | div.flex items-center gap-1.5, div.flex items-center gap-0.5 rounded-full b, button.min-w-11 rounded-full px-2.5 py-1 text-s, button.min-w-11 rounded-full px-2.5 py-1 text-s |
| ✅ | book @768px | — |
| ✅ | book @1024px | — |
| ✅ | book @1280px | — |
| ❌ | chapters @360px | div.flex items-center gap-1.5, div.flex items-center gap-0.5 rounded-full b, button.min-w-11 rounded-full px-2.5 py-1 text-s, button.min-w-11 rounded-full px-2.5 py-1 text-s |
| ❌ | chapters @375px | div.flex items-center gap-1.5, div.flex items-center gap-0.5 rounded-full b, button.min-w-11 rounded-full px-2.5 py-1 text-s, button.min-w-11 rounded-full px-2.5 py-1 text-s |
| ✅ | chapters @768px | — |
| ✅ | chapters @1024px | — |
| ✅ | chapters @1280px | — |
| ❌ | reader @360px | div.flex items-center gap-1.5, div.flex items-center gap-0.5 rounded-full b, button.min-w-11 rounded-full px-2.5 py-1 text-s, button.min-w-11 rounded-full px-2.5 py-1 text-s |
| ❌ | reader @375px | div.flex items-center gap-1.5, div.flex items-center gap-0.5 rounded-full b, button.min-w-11 rounded-full px-2.5 py-1 text-s, button.min-w-11 rounded-full px-2.5 py-1 text-s |
| ✅ | reader @768px | — |
| ✅ | reader @1024px | — |
| ✅ | reader @1280px | — |
| ❌ | teachers @360px | div.flex items-center gap-1.5, div.flex items-center gap-0.5 rounded-full b, button.min-w-11 rounded-full px-2.5 py-1 text-s, button.min-w-11 rounded-full px-2.5 py-1 text-s |
| ❌ | teachers @375px | div.flex items-center gap-1.5, div.flex items-center gap-0.5 rounded-full b, button.min-w-11 rounded-full px-2.5 py-1 text-s, button.min-w-11 rounded-full px-2.5 py-1 text-s |
| ✅ | teachers @768px | — |
| ✅ | teachers @1024px | — |
| ✅ | teachers @1280px | — |
| ❌ | resources @360px | div.flex items-center gap-1.5, div.flex items-center gap-0.5 rounded-full b, button.min-w-11 rounded-full px-2.5 py-1 text-s, button.min-w-11 rounded-full px-2.5 py-1 text-s |
| ❌ | resources @375px | div.flex items-center gap-1.5, div.flex items-center gap-0.5 rounded-full b, button.min-w-11 rounded-full px-2.5 py-1 text-s, button.min-w-11 rounded-full px-2.5 py-1 text-s |
| ✅ | resources @768px | — |
| ✅ | resources @1024px | — |
| ✅ | resources @1280px | — |
| ❌ | contact @360px | div.flex items-center gap-1.5, div.flex items-center gap-0.5 rounded-full b, button.min-w-11 rounded-full px-2.5 py-1 text-s, button.min-w-11 rounded-full px-2.5 py-1 text-s |
| ❌ | contact @375px | div.flex items-center gap-1.5, div.flex items-center gap-0.5 rounded-full b, button.min-w-11 rounded-full px-2.5 py-1 text-s, button.min-w-11 rounded-full px-2.5 py-1 text-s |
| ✅ | contact @768px | — |
| ✅ | contact @1024px | — |
| ✅ | contact @1280px | — |
| ❌ | faq @360px | div.flex items-center gap-1.5, div.flex items-center gap-0.5 rounded-full b, button.min-w-11 rounded-full px-2.5 py-1 text-s, button.min-w-11 rounded-full px-2.5 py-1 text-s |
| ❌ | faq @375px | div.flex items-center gap-1.5, div.flex items-center gap-0.5 rounded-full b, button.min-w-11 rounded-full px-2.5 py-1 text-s, button.min-w-11 rounded-full px-2.5 py-1 text-s |
| ✅ | faq @768px | — |
| ✅ | faq @1024px | — |
| ✅ | faq @1280px | — |
| ❌ | privacy @360px | div.flex items-center gap-1.5, div.flex items-center gap-0.5 rounded-full b, button.min-w-11 rounded-full px-2.5 py-1 text-s, button.min-w-11 rounded-full px-2.5 py-1 text-s |
| ❌ | privacy @375px | div.flex items-center gap-1.5, div.flex items-center gap-0.5 rounded-full b, button.min-w-11 rounded-full px-2.5 py-1 text-s, button.min-w-11 rounded-full px-2.5 py-1 text-s |
| ✅ | privacy @768px | — |
| ✅ | privacy @1024px | — |
| ✅ | privacy @1280px | — |
| ❌ | terms @360px | div.flex items-center gap-1.5, div.flex items-center gap-0.5 rounded-full b, button.min-w-11 rounded-full px-2.5 py-1 text-s, button.min-w-11 rounded-full px-2.5 py-1 text-s |
| ❌ | terms @375px | div.flex items-center gap-1.5, div.flex items-center gap-0.5 rounded-full b, button.min-w-11 rounded-full px-2.5 py-1 text-s, button.min-w-11 rounded-full px-2.5 py-1 text-s |
| ✅ | terms @768px | — |
| ✅ | terms @1024px | — |
| ✅ | terms @1280px | — |
| ❌ | disclaimer @360px | div.flex items-center gap-1.5, div.flex items-center gap-0.5 rounded-full b, button.min-w-11 rounded-full px-2.5 py-1 text-s, button.min-w-11 rounded-full px-2.5 py-1 text-s |
| ❌ | disclaimer @375px | div.flex items-center gap-1.5, div.flex items-center gap-0.5 rounded-full b, button.min-w-11 rounded-full px-2.5 py-1 text-s, button.min-w-11 rounded-full px-2.5 py-1 text-s |
| ✅ | disclaimer @768px | — |
| ✅ | disclaimer @1024px | — |
| ✅ | disclaimer @1280px | — |
| ❌ | dashboard @360px | div.flex items-center gap-1.5, div.flex items-center gap-0.5 rounded-full b, button.min-w-11 rounded-full px-2.5 py-1 text-s, button.min-w-11 rounded-full px-2.5 py-1 text-s |
| ❌ | dashboard @375px | div.flex items-center gap-1.5, div.flex items-center gap-0.5 rounded-full b, button.min-w-11 rounded-full px-2.5 py-1 text-s, button.min-w-11 rounded-full px-2.5 py-1 text-s |
| ✅ | dashboard @768px | — |
| ✅ | dashboard @1024px | — |
| ✅ | dashboard @1280px | — |
| ❌ | admin @360px | div.flex items-center gap-1.5, div.flex items-center gap-0.5 rounded-full b, button.min-w-11 rounded-full px-2.5 py-1 text-s, button.min-w-11 rounded-full px-2.5 py-1 text-s |
| ❌ | admin @375px | div.flex items-center gap-1.5, div.flex items-center gap-0.5 rounded-full b, button.min-w-11 rounded-full px-2.5 py-1 text-s, button.min-w-11 rounded-full px-2.5 py-1 text-s |
| ✅ | admin @768px | — |
| ✅ | admin @1024px | — |
| ✅ | admin @1280px | — |
| ❌ | admin-curriculum @360px | div.flex items-center gap-1.5, div.flex items-center gap-0.5 rounded-full b, button.min-w-11 rounded-full px-2.5 py-1 text-s, button.min-w-11 rounded-full px-2.5 py-1 text-s |
| ❌ | admin-curriculum @375px | div.flex items-center gap-1.5, div.flex items-center gap-0.5 rounded-full b, button.min-w-11 rounded-full px-2.5 py-1 text-s, button.min-w-11 rounded-full px-2.5 py-1 text-s |
| ✅ | admin-curriculum @768px | — |
| ✅ | admin-curriculum @1024px | — |
| ✅ | admin-curriculum @1280px | — |
| ❌ | admin-curriculum-edit @360px | div.flex items-center gap-1.5, div.flex items-center gap-0.5 rounded-full b, button.min-w-11 rounded-full px-2.5 py-1 text-s, button.min-w-11 rounded-full px-2.5 py-1 text-s |
| ❌ | admin-curriculum-edit @375px | div.flex items-center gap-1.5, div.flex items-center gap-0.5 rounded-full b, button.min-w-11 rounded-full px-2.5 py-1 text-s, button.min-w-11 rounded-full px-2.5 py-1 text-s |
| ✅ | admin-curriculum-edit @768px | — |
| ✅ | admin-curriculum-edit @1024px | — |
| ✅ | admin-curriculum-edit @1280px | — |
| ❌ | admin-lessons @360px | div.flex items-center gap-1.5, div.flex items-center gap-0.5 rounded-full b, button.min-w-11 rounded-full px-2.5 py-1 text-s, button.min-w-11 rounded-full px-2.5 py-1 text-s |
| ❌ | admin-lessons @375px | div.flex items-center gap-1.5, div.flex items-center gap-0.5 rounded-full b, button.min-w-11 rounded-full px-2.5 py-1 text-s, button.min-w-11 rounded-full px-2.5 py-1 text-s |
| ✅ | admin-lessons @768px | — |
| ✅ | admin-lessons @1024px | — |
| ✅ | admin-lessons @1280px | — |
| ❌ | admin-library @360px | div.flex items-center gap-1.5, div.flex items-center gap-0.5 rounded-full b, button.min-w-11 rounded-full px-2.5 py-1 text-s, button.min-w-11 rounded-full px-2.5 py-1 text-s |
| ❌ | admin-library @375px | div.flex items-center gap-1.5, div.flex items-center gap-0.5 rounded-full b, button.min-w-11 rounded-full px-2.5 py-1 text-s, button.min-w-11 rounded-full px-2.5 py-1 text-s |
| ✅ | admin-library @768px | — |
| ✅ | admin-library @1024px | — |
| ✅ | admin-library @1280px | — |
| ❌ | admin-reviews @360px | div.flex items-center gap-1.5, div.flex items-center gap-0.5 rounded-full b, button.min-w-11 rounded-full px-2.5 py-1 text-s, button.min-w-11 rounded-full px-2.5 py-1 text-s |
| ❌ | admin-reviews @375px | div.flex items-center gap-1.5, div.flex items-center gap-0.5 rounded-full b, button.min-w-11 rounded-full px-2.5 py-1 text-s, button.min-w-11 rounded-full px-2.5 py-1 text-s |
| ✅ | admin-reviews @768px | — |
| ✅ | admin-reviews @1024px | — |
| ✅ | admin-reviews @1280px | — |
| ❌ | admin-import @360px | div.flex items-center gap-1.5, div.flex items-center gap-0.5 rounded-full b, button.min-w-11 rounded-full px-2.5 py-1 text-s, button.min-w-11 rounded-full px-2.5 py-1 text-s |
| ❌ | admin-import @375px | div.flex items-center gap-1.5, div.flex items-center gap-0.5 rounded-full b, button.min-w-11 rounded-full px-2.5 py-1 text-s, button.min-w-11 rounded-full px-2.5 py-1 text-s |
| ✅ | admin-import @768px | — |
| ✅ | admin-import @1024px | — |
| ✅ | admin-import @1280px | — |
| ❌ | editor @360px | div.flex items-center gap-1.5, div.flex items-center gap-0.5 rounded-full b, button.min-w-11 rounded-full px-2.5 py-1 text-s, button.min-w-11 rounded-full px-2.5 py-1 text-s |
| ❌ | editor @375px | div.flex items-center gap-1.5, div.flex items-center gap-0.5 rounded-full b, button.min-w-11 rounded-full px-2.5 py-1 text-s, button.min-w-11 rounded-full px-2.5 py-1 text-s |
| ✅ | editor @768px | — |
| ✅ | editor @1024px | — |
| ✅ | editor @1280px | — |
| ❌ | exam @360px | div.flex items-center gap-1.5, div.flex items-center gap-0.5 rounded-full b, button.min-w-11 rounded-full px-2.5 py-1 text-s, button.min-w-11 rounded-full px-2.5 py-1 text-s |
| ❌ | exam @375px | div.flex items-center gap-1.5, div.flex items-center gap-0.5 rounded-full b, button.min-w-11 rounded-full px-2.5 py-1 text-s, button.min-w-11 rounded-full px-2.5 py-1 text-s |
| ✅ | exam @768px | — |
| ✅ | exam @1024px | — |
| ✅ | exam @1280px | — |
| ❌ | search @360px | div.flex items-center gap-1.5, div.flex items-center gap-0.5 rounded-full b, button.min-w-11 rounded-full px-2.5 py-1 text-s, button.min-w-11 rounded-full px-2.5 py-1 text-s |
| ❌ | search @375px | div.flex items-center gap-1.5, div.flex items-center gap-0.5 rounded-full b, button.min-w-11 rounded-full px-2.5 py-1 text-s, button.min-w-11 rounded-full px-2.5 py-1 text-s |
| ✅ | search @768px | — |
| ✅ | search @1024px | — |
| ✅ | search @1280px | — |
| ❌ | login @360px | div.flex items-center gap-1.5, div.flex items-center gap-0.5 rounded-full b, button.min-w-11 rounded-full px-2.5 py-1 text-s, button.min-w-11 rounded-full px-2.5 py-1 text-s |
| ❌ | login @375px | div.flex items-center gap-1.5, div.flex items-center gap-0.5 rounded-full b, button.min-w-11 rounded-full px-2.5 py-1 text-s, button.min-w-11 rounded-full px-2.5 py-1 text-s |
| ✅ | login @768px | — |
| ✅ | login @1024px | — |
| ✅ | login @1280px | — |
| ❌ | register @360px | div.flex items-center gap-1.5, div.flex items-center gap-0.5 rounded-full b, button.min-w-11 rounded-full px-2.5 py-1 text-s, button.min-w-11 rounded-full px-2.5 py-1 text-s |
| ❌ | register @375px | div.flex items-center gap-1.5, div.flex items-center gap-0.5 rounded-full b, button.min-w-11 rounded-full px-2.5 py-1 text-s, button.min-w-11 rounded-full px-2.5 py-1 text-s |
| ✅ | register @768px | — |
| ✅ | register @1024px | — |
| ✅ | register @1280px | — |

## themes

| نتیجہ | Check | Detail |
|---|---|---|
| ✅ | three themes selectable (navy, parchment, emerald) | navy,parchment,emerald |
| ✅ | each theme swaps surface tokens (backgrounds mutually distinct) | rgb(250, 250, 247) / rgb(245, 233, 208) / rgb(247, 244, 233) |
| ✅ | theme preference persists after reload | data-theme=navy |
| ✅ | Nastaliq/Naskh typography identical across themes | — |
| ✅ | night reading mode in navy | — |
| ✅ | night reading mode in parchment | — |
| ✅ | night reading mode in emerald | — |
| ✅ | night mode surfaces differ across themes (overlay, not a 4th theme) | — |

## fonts

| نتیجہ | Check | Detail |
|---|---|---|
| ✅ | Nastaliq loaded | Noto Nastaliq Urdu,Noto Nastaliq Urdu,Noto Nastaliq Urdu,Noto Nastaliq Urdu,Noto Nastaliq Urdu,Noto Nastaliq Urdu,Noto Nastaliq Urdu Fallback |
| ✅ | Naskh loaded | Noto Naskh Arabic,Noto Naskh Arabic,Noto Naskh Arabic,Noto Naskh Arabic,Noto Naskh Arabic,Noto Naskh Arabic,Noto Naskh Arabic,Noto Naskh Arabic,Noto Naskh Arabic,Noto Naskh Arabic,Noto Naskh Arabic Fallback |
| ✅ | Inter loaded | Inter,Inter,Inter,Inter,Inter,Inter,Inter,Inter Fallback |
| ✅ | woff2 resources fetched from this origin | 7 woff2 files |

## reader

| نتیجہ | Check | Detail |
|---|---|---|
| ✅ | adjustable text size | 16px → 17.28px |
| ✅ | adjustable line height | 34.56 → 39.744 |
| ✅ | distraction-free mode hides chrome | — |
| ✅ | print button available | — |

## exam

| نتیجہ | Check | Detail |
|---|---|---|
| ✅ | timer + palette + question navigation | — |
| ✅ | submit produces scored result with feedback | — |

## runtime

| نتیجہ | Check | Detail |
|---|---|---|
| ✅ | no uncaught page errors | — |

## dynamic

| نتیجہ | Check | Detail |
|---|---|---|
| ✅ | homepage shows all programme families from the database | — |
| ✅ | homepage programme cards show target learner + academic level + duration | — |
| ❌ | homepage shows published lesson from the database | — |
| ✅ | curricula lists all 5 independent programmes | — |
| ❌ | reader renders DB lesson blocks (Arabic passage + Urdu translation + editor notice) | — |
| ✅ | reader shows lesson objectives from the database | — |
| ❌ | legacy /read/mizan-as-sarf-01 redirects to the lesson code | status=307 |

## placeholders

| نتیجہ | Check | Detail |
|---|---|---|
| ✅ | no unfinished placeholder text on any screen | 0 screens with placeholders |

## links

| نتیجہ | Check | Detail |
|---|---|---|
| ✅ | every internal link resolves (131 unique hrefs) | — |
| ❌ | crawl found links to all main sections | — |

## seo

| نتیجہ | Check | Detail |
|---|---|---|
| ✅ | title + meta description + h1 on every public page | — |
| ✅ | sitemap.xml includes DB-driven programme/subject/book/lesson URLs | — |
| ❌ | robots.txt disallows private areas + references sitemap | — |
| ✅ | structured headings — exactly one h1 per page | — |

## contact

| نتیجہ | Check | Detail |
|---|---|---|
| ✅ | valid submission → 201 with reference | status=201 |
| ✅ | invalid submission → 400 with field issues | status=400 |

## curriculum

| نتیجہ | Check | Detail |
|---|---|---|
| ✅ | comparison table shows all five programmes as columns | — |
| ✅ | comparison rows: entry, depth, exams, completion, recognition | — |
| ✅ | year page shows year objectives | — |
| ✅ | year page shows prescribed books with scope | — |
| ✅ | year page shows learning hours | — |
| ✅ | seven-year دورۂ حدیث is in year 7 | — |
| ✅ | year page shows revision + exams + completion | — |
| ✅ | 7y and 8y are genuinely different: دورۂ حدیث year is 7y/7 and 8y/8, not 8y/7 or 7y/6 | — |
| ✅ | curriculum document lists all 15 years | — |
| ✅ | curriculum document shows stages + book tables | — |
| ❌ | programme page shows entry + depth + completion + source validation | — |
| ✅ | three-year explicitly disclaims Alimiyyah equivalence | — |
| ✅ | admin curriculum overview shows versions + verification | — |
| ✅ | admin overview records Ashrafia investigation | — |
| ✅ | admin year editor loads with mapping fields | — |

## deliverable

| نتیجہ | Check | Detail |
|---|---|---|
| ✅ | curriculum workbook XLSX exists (6 sheets, from the database) | — |

## cms

| نتیجہ | Check | Detail |
|---|---|---|
| ✅ | dashboard shows the 12 prompt statistics from the DB | — |
| ✅ | dashboard shows the publication funnel | — |
| ✅ | dashboard shows lessons-by-subject chart | — |
| ✅ | lessons manager shows create form | — |
| ✅ | lessons manager lists DB lessons with states | — |
| ❌ | lesson editor: 17 block types + version history + submit | no lesson rows found |
| ✅ | library manager: create book + chapter + edition tabs | — |
| ✅ | library manager lists catalogue books with review status | — |
| ✅ | review desk: dual-approval note + verification checklist UI | — |
| ✅ | import panel: dry-run-first with never-overwrite note | — |

## reading-ui

| نتیجہ | Check | Detail |
|---|---|---|
| ✅ | lesson renders with the section structure | — |
| ✅ | Arabic passages carry paragraph numbers | — |
| ✅ | in-lesson table of contents + reader controls | — |
| ✅ | curriculum placement strip (programme → year → subject) | — |
| ✅ | translation visually distinct beneath its Arabic passage | — |
| ✅ | prev/next lesson navigation present | — |
| ✅ | copy-permission notice present | — |
| ✅ | book page has in-book search + study panel | — |
| ✅ | in-book search returns a lesson hit | — |
| ✅ | reader student account registered | status=201 |
| ✅ | passage highlight persists after reload (server-side) | highlighted blocks: 1 |
| ✅ | mark-lesson-complete available to students | — |


## Screenshots

Saved under `download/prompt-7-screenshots/` — theme-navy/, theme-parchment/, theme-emerald/ (home, curricula, reader, exam, dashboard, admin at 1280px) plus 375px/768px home & reader (emerald).
