# Visual Retrofit of Previously Generated Dars-e-Nizami Courses

## Purpose

This tracker records the retrospective addition of chapter-specific visual teaching aids to course material that already existed in the repository. It is a backlog for existing chapters, not a replacement for their Urdu-first learner text, source registers, scholarly audits, or instructor materials.

## Repository baseline

The initial repository-wide audit of `main` found five Dars-e-Nizami programme tracks and approximately 1,400 Markdown files under `courses/`. The course directories themselves contained no dedicated SVG or raster teaching assets at that baseline. The repository did contain website screenshots and generic site artwork outside the course directories; those are not counted as lesson illustrations.

| Programme track | Markdown files at baseline |
|---|---:|
| A-3 Year Dars-e-Nizami | 152 |
| B-5 Year Dars-e-Nizami | 293 |
| C-7 Year Dars-e-Nizami | 198 |
| C-8 Year Dars-e-Nizami | 220 |
| D-15 Year Dars-e-Nizami | 536 |
| Course root index | 1 |
| **Total** | **1,400** |

These are repository file counts, not counts of unique learner chapters: some books have separate outline, learner-lesson, instructor, source-register, and README files.

## Retrofitting standard

1. Place editable SVG assets in a chapter-specific `assets/chapter-XX/` folder beside the relevant book files.
2. Embed each diagram in the learner-facing chapter Markdown with a relative image link and meaningful alt text.
3. Add a short Urdu caption and list the SVG in the subject README and `assets/README.md`.
4. Use diagrams only where they clarify the actual chapter: grammar structures, reading sequences, timelines, maps, comparisons, processes, or other topic-appropriate content.
5. Do not add decorative or generic graphics merely to increase image count. Do not alter the underlying scholarly claim, edition data, or audit status when adding visuals.
6. Verify every changed Markdown file and SVG from GitHub `main`; check relative paths and report CI status accurately.

## Completed batches

### Batch 001 — A-3 / Year 01 / Arabic Foundations

**Status: committed in this batch.**

Eight existing learner chapters were retrofitted: introduction to Arabic and script; alphabet and pronunciation; Arabic reading skills; basic vocabulary; sentence formation; introductory grammar; Arabic-to-Urdu translation; and comprehensive practice/revision.

Deliverables: eight chapter-specific SVGs, eight embedded Markdown image references with Urdu captions and alt text, an updated subject README, and an asset manifest. The original learner text was preserved; the diagrams use illustrative language examples and do not present them as Qur'anic or hadith quotations.

## Remaining backlog

All other previously generated learner-facing chapter manuscripts across A-3, B-5, C-7, C-8, and D-15 remain in scope. Continue in syllabus order, completing a subject/year batch at a time. Suggested order: remaining A-3 Year 01 subjects; A-3 Years 02–03; B-5; C-7; C-8; D-15. Where two programmes reuse a canonical lesson, retain the appropriate track-level references and avoid creating redundant copies of the same diagram without an educational reason.

## Not yet completed

- A-3 subjects other than Year 01 Arabic Foundations.
- All remaining A-3 years.
- B-5, C-7, C-8, and D-15 learner chapters.
- Any platform-specific rendering verification for SVGs inside the website reader; this batch verifies the Markdown references and GitHub-hosted SVG files, not the website renderer.

### Batch 002 — A-3 / Year 01 / Mizan al-Sarf and Nahw Mir

**Status: committed.**

Thirteen existing chapter files were retrofitted: five Mizan al-Sarf chapters and eight Nahw Mir chapters. Each file now embeds a subject-specific SVG in its learner-facing text; both subject READMEs and asset manifests were updated. The Mizan al-Sarf Chapter 02 file is an outline whose lesson content is marked as under production; its diagram is therefore an outline map, not evidence that the unfinished lesson manuscript is complete.

