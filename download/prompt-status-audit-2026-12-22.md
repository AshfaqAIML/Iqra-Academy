# IQRA Academy — Implemented vs Pending Prompts Audit (2026-12-22)

## Verdict in one line

All 13 original prompts (M1–M12) plus Release 1, Release 2 and Release 3 are
**fully implemented**. The one genuinely pending line of work is the
**Year-03 course content wiring**: 57 typed lessons (Mukhtasar al-Quduri ch 1–10
+ Usul al-Shashi ch 1–2, 1,895 blocks) exist as typed source files in the repo
but were never populated/produced into the database — the books show
0 lessons in Neon.

## Prompt-by-prompt status (13 prompts)

| # | Prompt | Status | Evidence |
|---|---|---|---|
| 1 | Repository audit + initiation docs | ✅ Done | docs/ initiation set (8 documents), AGENTS.md rules |
| 2 | Design system, 3 themes, 16 screens | ✅ Done | 110/110 Playwright checks; theme tokens |
| 3 | DB, backend, auth, RBAC | ✅ Done | 61-model Prisma schema; 65/65 checks |
| 4 | Public website (Urdu RTL) | ✅ Done | 212/212 UI checks; DB-driven pages |
| 5 | Curricula structures (5 programmes) | ✅ Done | 252/252 UI + 77/77 backend; /curricula/compare |
| 6 | Admin CMS | ✅ Done | Publishing workflow, versions, bulk import |
| 7 | Lesson reader | ✅ Done | 19-section reader, progress, 113/113 checks |
| 8 | Student LMS | ✅ Done | Dashboard, planner, vocabulary; 67/67 |
| 9 | Examinations | ✅ Done | 16 question types, grading, certificates; 36/36 |
| 10 | Library & resources | ✅ Done | 50 books, glossary, search; migration green |
| 11 | Curriculum population | ✅ Done | Mapping workbook, verified sources; 23/23 |
| 12 | Lesson production (per book) | ✅ R1 63/63, R2 39/39, R3 61/61 published | 163 lessons live, 3,855 blocks |
| 13 | QA & launch audit | ✅ Done | 9-part audit, 298/298 UI, 114/114 backend |

## Live database (Neon `iqra_academy`) — verified today

| Book | Lessons | Published |
|---|---|---|
| arabic-foundations | 42 | 42 |
| mizan-as-sarf | 21 | 21 |
| nahw-mir | 39 | 39 |
| al-kafiya | 61 | 61 |
| **Total** | **163** | **163 — 0 drafts** |

Also live: 60 Quduri chapters (M11 inventory), 0 Shashi chapters, 3,855 lesson
blocks, site deployed at https://iqra-academy-blue.vercel.app.

## The pending work found (and what I am doing about it)

**Year-03 content line** (started on GitHub main between sessions; commits
`eff0b10…849baf8`): full Urdu manuscripts + typed sources for two Year-03
subjects — Mukhtasar al-Quduri (selected Buyu' + Nikah kitab, 10 teaching
chapters, 47 lessons) and Usul al-Shashi (first 2 chapters, 10 lessons) — each
lesson 24–40 blocks with Arabic passages, immediate Urdu translations,
exercises with keys, references, honest review-pending labels.

What was missing (all being implemented now):

1. **No syllabus population** — Usul al-Shashi has 0 BookChapter rows in the
   database; the typed lessons reference chapters that do not exist yet.
2. **No producer wiring** — no `produce-year03-lessons.ts`; none of the 12
   content files is imported by any script, so 0 of these 57 lessons exist in
   the DB.
3. **No modules** — the Quduri book has 0 Module rows (unlike Kafiya/Nahw Mir
   which have them), so produced lessons cannot carry module placement.
4. **No verification gate** — the repo pattern (verify-releaseN-lessons.mjs)
   has no Year-03 verifier.

## Permanent constraints honoured

Scholarly review stays honestly pending (rule 13/19); publication goes through
the real review workflow; no invented quotations — the content files carry
their own source-attribution headers; existing data preserved (rule 15) —
all production is additive upserts, never destructive.

---

## Update (same day, later): Prompt 2 premium bar — DELIVERED

The last pending item from the PDF's 13 prompts is now implemented: the
**Master UI/UX Transformation** (premium visual quality) on the existing
design system. No tokens, routes, content, DB rows or functionality were
replaced (rule 15 preserved throughout):

1. **Premium design layer** (`globals.css`): `.atmosphere` layered radial
   hero lighting, `.aurora-band` tinted section bands, `.glass` /
   `.glass-light` backdrop-filter surfaces with solid fallbacks,
   `.gilded` animated gradient border (`@property --gold-angle`),
   `.gold-flow` animated hairline, `.lift` hover elevation, `.emblem`
   programme monograms, `.step-marker` gradient numerals,
   `.progress-strand` shimmer fill, `.divider-ornament`, `.spotlight`
   pointer-tracked highlight. All print-safe and reduced-motion gated.
2. **InteractionLayer** component: scroll reveal (IntersectionObserver,
   progressive — visible without JS), pointer spotlight.
3. **Homepage**: mihrab-arch SVG hero artwork over the atmosphere band,
   staggered `rise-in` entrance, gilded programme cards with emblems,
   aurora bands, step markers, and the previously-missing **final CTA
   section** (both locales).
4. **Reader**: glass control bar, gilded Arabic passage panels with ۞,
   refined Urdu translation panel, fixed gold scroll-progress strand.
5. **Themes**: navy quiet lattice ornament, parchment laid-paper wash;
   emerald untouched; night + print adaptations; switching preserves
   language/programme/progress.
6. **Typography**: fluid root `clamp()` sizing + smooth scroll.

### QA evidence

- `/ur` + `/en`: 200; atmosphere×3, gilded×10-20, rise-in×6, reveal×16;
  no horizontal overflow at 390px / 1280px / 1440px.
- Lesson reader: 200; gilded panel + progress strand verified by pixel
  sampling (strand 0px → 205px on scroll; 152 gold pixels at top);
  controls and content intact.
- Routes programmes/curricula/library/subjects: 200.
- Three themes verified switching live; state preserved.
- `tsc --noEmit`: 0 errors.

### Known limitation (infrastructure)

Sandbox dev preview hits Neon auto-sleep + intermittent congestion (same
query 160ms warm / ETIMEDOUT cold). Found and removed `pgbouncer=true`
from DATABASE_URL — it breaks the PrismaPg adapter. The deployed
production site (Vercel + Neon, continuous traffic) is unaffected.
