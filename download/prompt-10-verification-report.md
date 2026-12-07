# Prompt 10 — Digital Library & Educational Resource Centre: Verification Report

**Date:** 2026-12-07 · **Scope:** PDF "Prompt 10 — Digital Islamic library and educational resource centre" (M9, Phase 4) · **Codebase:** `Dars-e-Nizami-Online-Academy/` on real PostgreSQL 19 (embedded sandbox instance)

## What was built

| Layer | Delivered |
|---|---|
| **Schema** | Migration `20261207120000_prompt10_library_resources` (additive, reversible): `Author.slug` (unique, backfilled from `nameEn` inside the migration — 41/41), `GlossaryEntry.category`/`exampleUr`/`relatedTermIds` (8 classical-science categories + cross-links), new `VideoPlaylist` model, `VideoResource` extended to full metadata (English title, thumbnail, language enum, description, playlist + position, external URL, copyright + publication status; the empty `languageUr` column replaced — 0 rows existed). RBAC: new `glossary.manage` permission; `video.create`/`video.delete` granted to TEACHER (the spec requires teachers can add videos); permission matrix re-synced through the idempotent seed. All three existing author-creation paths (catalog populate, admin author API, bulk import) now derive unique slugs via the new `src/lib/slug.ts` |
| **Services** | `src/server/queries/library.ts` — nine-facet catalogue (text, subject, author, period, language, programme via family/variant resolution, academic year, publisher), facet counts, book-detail aggregate (bio, related subjects, curriculum placements, editions+publishers, chapters, lessons, videos), author directory/detail, glossary search with related-term resolution, PUBLISHED-only video queries incl. the reader's lesson-video gate; `src/server/services/search.ts` — global search across **nine types** (subject, book, author, chapter, lesson, Arabic passage, glossary, reference, video) with programme/year/subject/book/type filters, Arabic/Urdu normalisation (harakat/alef/yeh/teh-marbuta folding; normalised columns matched in SQL, originals never modified, JS-confirmed on the normalised form), passage/references restricted to VERIFIED public records |
| **APIs** | Public: `GET /api/library` (facets + filtered catalogue), `GET /api/glossary` (category-filtered search), `GET /api/videos` (PUBLISHED only + playlists), `GET /api/search` **rewritten** from the 4-type M2 version to the nine-type engine. Admin (RBAC + Zod + audit-logged): `GET/POST/PATCH/DELETE /api/admin/videos` (YouTube-URL validation, link existence checks), `/api/admin/videos/playlists` CRUD, `/api/admin/glossary` CRUD (dup guard on term+subject, dangling related-term cleanup on delete) |
| **Public UI** | `/library` — server-rendered catalogue with the full filter bar (auto-submit selects, facet counts, result count, pagination, honest copyright labels); `/library/[slug]` — complete spec checklist (titles, author bio, introduction, related subjects, academic importance, chapter TOC, programmes using the book with year + subject, authorised editions + licences, related lessons, published videos); **NEW** `/authors` + `/authors/[slug]` (verified fields only — biographies and life dates show honest empty states, never invented); **NEW** `/glossary` (8-category bar with counts, search, full term cards with related-term links); `/search` **rewritten** from demo data to the real engine (grouped by the 9 types, filters, Arabic-script-aware rendering); `/resources` upgraded to playlist-aware video cards (lazy thumbnails, channel/language/copyright labels, external links with `rel="noopener noreferrer"`); reader OPTIONAL_VIDEO section now serves PUBLISHED videos only |
| **Admin UI** | **NEW** `/admin/videos` (list + create/edit with live youtube-nocookie preview, publish/unpublish, confirm-first delete, playlist manager) and **NEW** `/admin/glossary` (term table, category badges, full form with related-terms multi-select, confirm-first delete); admin nav extended |
| **Content** | `prisma/seed-glossary.ts` (idempotent): **21 Sarf glossary terms derived strictly from the published lesson `SARF-MZ-CH01-L01`** — definitions quoted from the lesson's own Urdu text (the seed hard-fails unless every quoted token exists in the lesson blocks), root letters on all 10 verb/masdar entries, 108 cross-links, source recorded on every term. The other categories correctly show honest "no entries yet" states — nothing invented (no videos seeded: teachers add them through the CMS) |

## Compliance notes
- **§3 videos:** privacy-conscious youtube-nocookie embeds; optional; DRAFT gate (teacher additions go live only after publish); playlists + external links when embedding is unavailable; URLs restricted to youtube.com/youtu.be — never scraped or reproduced.
- **§2 authors:** only DB-recorded verified fields rendered; empty states where data is missing.
- **§6 copyright:** licensing metadata on books/editions/videos; the catalogue shows copyright labels honestly; no download mechanism exists for copyrighted works.
- **Rules 11/14:** all seeded definitions trace to the published lesson's own text.

## Verification results

| Check | Result |
|---|---|
| `tsc --noEmit` | 0 errors |
| Dictionary parity (`node scripts/i18n-build.mjs`) | **2064 keys, full EN/UR parity, 31 modules** (new authors + glossary modules) |
| Page matrix × `en`/`ur` (library, book detail, authors ×2, glossary, search, resources, reader) | **All 200** |
| Public APIs (search normalised Arabic `ضرب`, library author filter, glossary category, videos, type filter) | **All 200**, normalised search verified (`ضرب` matches `ضَرَبَ` lesson content) |
| Admin Playwright (`scripts/verify-prompt10.mjs`) | **10/10** (both admin pages, form labels, seeded term rendering, Urdu h1) |
| Admin API roundtrips (login → create → publish → list → delete; playlists; glossary CRUD) | All verified by the admin agent, test rows cleaned |
| Production `next build` | **OK** |
| Final DB state | 21 glossary terms (seed), 0 videos/playlists (no test residue), 41 authors with slugs |

## Artifacts
- Report: `download/prompt-10-verification-report.md` (this file) · Screenshots: `download/prompt-10-screenshots/` · Re-seed: `env DATABASE_URL=… npx tsx prisma/seed-glossary.ts` (idempotent)

**Status: Prompt 10 (M9 — Library & Resources) COMPLETE and verified.**
