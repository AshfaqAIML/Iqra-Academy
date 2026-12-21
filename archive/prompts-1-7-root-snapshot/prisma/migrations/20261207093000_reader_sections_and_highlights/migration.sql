-- Prompt 7 — reading experience:
--  * LessonBlock.sectionKey: the 19-section lesson structure (constants/content);
--    blocks group into configurable, per-subject sections in the reader.
--  * Bookmark.kind: passage bookmarks and highlights share one private model
--    (own rows only — Group 5 privacy). Prisma @@unique maps to a unique INDEX
--    on PostgreSQL, not a constraint — the old index is swapped for (…, kind).
ALTER TABLE "LessonBlock" ADD COLUMN IF NOT EXISTS "sectionKey" TEXT;
ALTER TABLE "Bookmark" ADD COLUMN IF NOT EXISTS "kind" TEXT NOT NULL DEFAULT 'BOOKMARK';
DROP INDEX IF EXISTS "Bookmark_userId_lessonId_blockOrderIndex_key";
CREATE UNIQUE INDEX IF NOT EXISTS "Bookmark_userId_lessonId_blockOrderIndex_kind_key"
  ON "Bookmark" ("userId", "lessonId", "blockOrderIndex", "kind");
