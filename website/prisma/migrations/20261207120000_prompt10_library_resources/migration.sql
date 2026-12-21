-- Prompt 10 — Digital library & educational resource centre (M9)
-- Additive + reversible; Author.slug is backfilled from nameEn before NOT NULL.

-- Author public directory slugs (from nameEn; Urdu fallback never needed — all rows have nameEn)
ALTER TABLE "Author" ADD COLUMN "slug" TEXT;
WITH base AS (
  SELECT id, lower(trim(both '-' from regexp_replace(coalesce("nameEn", "nameUr"), '[^a-zA-Z0-9]+', '-', 'g'))) AS b
  FROM "Author"
),
ranked AS (
  SELECT id, b, row_number() OVER (PARTITION BY b ORDER BY id) AS rn FROM base
)
UPDATE "Author" a
SET slug = CASE WHEN r.rn = 1 THEN r.b ELSE r.b || '-' || r.rn END
FROM ranked r WHERE a.id = r.id AND a.slug IS NULL;
ALTER TABLE "Author" ALTER COLUMN "slug" SET NOT NULL;
CREATE UNIQUE INDEX "Author_slug_key" ON "Author"("slug");

-- Glossary: the 8 classical-science categories, Urdu examples, related terms
ALTER TABLE "GlossaryEntry" ADD COLUMN "exampleUr" TEXT;
ALTER TABLE "GlossaryEntry" ADD COLUMN "category" TEXT NOT NULL DEFAULT 'GENERAL';
ALTER TABLE "GlossaryEntry" ADD COLUMN "relatedTermIds" TEXT[] NOT NULL DEFAULT '{}';
CREATE INDEX "GlossaryEntry_category_idx" ON "GlossaryEntry"("category");

-- Video playlists (ordered groups of video resources)
CREATE TABLE "VideoPlaylist" (
    "id" TEXT NOT NULL,
    "titleUr" TEXT NOT NULL,
    "titleEn" TEXT,
    "descriptionUr" TEXT,
    "subjectId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "VideoPlaylist_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "VideoPlaylist_subjectId_idx" ON "VideoPlaylist"("subjectId");
ALTER TABLE "VideoPlaylist" ADD CONSTRAINT "VideoPlaylist_subjectId_fkey" FOREIGN KEY ("subjectId") REFERENCES "Subject"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- Video resources: full Prompt-10 metadata (0 rows exist, so the languageUr rename is loss-free)
ALTER TABLE "VideoResource" DROP COLUMN "languageUr";
ALTER TABLE "VideoResource" ADD COLUMN "titleEn" TEXT;
ALTER TABLE "VideoResource" ADD COLUMN "thumbnailUrl" TEXT;
ALTER TABLE "VideoResource" ADD COLUMN "language" TEXT NOT NULL DEFAULT 'UR';
ALTER TABLE "VideoResource" ADD COLUMN "descriptionUr" TEXT;
ALTER TABLE "VideoResource" ADD COLUMN "playlistId" TEXT;
ALTER TABLE "VideoResource" ADD COLUMN "position" INTEGER NOT NULL DEFAULT 0;
ALTER TABLE "VideoResource" ADD COLUMN "externalUrl" TEXT;
ALTER TABLE "VideoResource" ADD COLUMN "copyrightStatus" TEXT NOT NULL DEFAULT 'RESEARCHING';
ALTER TABLE "VideoResource" ADD COLUMN "publicationStatus" TEXT NOT NULL DEFAULT 'DRAFT';
ALTER TABLE "VideoResource" ADD COLUMN "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;
CREATE INDEX "VideoResource_playlistId_idx" ON "VideoResource"("playlistId");
CREATE INDEX "VideoResource_publicationStatus_idx" ON "VideoResource"("publicationStatus");
ALTER TABLE "VideoResource" ADD CONSTRAINT "VideoResource_playlistId_fkey" FOREIGN KEY ("playlistId") REFERENCES "VideoPlaylist"("id") ON DELETE SET NULL ON UPDATE CASCADE;
