-- Prompt 12 — Classical Islamic Textbook and Lesson Production Engine
-- Part 7 completeness rule: per-chapter required topics (mapped from the
-- book's verified TOC) and per-lesson covered topics (subset of the
-- chapter's list). Coverage is COMPUTED from these fields — never claimed.
-- Purely additive and reversible.

-- AlterTable
ALTER TABLE "BookChapter" ADD COLUMN "requiredTopicsUr" JSONB;

-- AlterTable
ALTER TABLE "Lesson" ADD COLUMN "coveredTopicsUr" JSONB;
