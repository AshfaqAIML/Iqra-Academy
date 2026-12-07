// Scratch DB inspection (Prompt 10 public UI) — direct SQL via the pg driver.
import pg from "../pgenv/node_modules/pg/lib/index.js";

const client = new pg.Client({ connectionString: "postgresql://z@127.0.0.1:5433/darsacademy" });
await client.connect();

const q = async (label, sql) => {
  const r = await client.query(sql);
  console.log("=== " + label + " ===");
  console.log(JSON.stringify(r.rows, null, 1));
};

await q("counts", `
  select
    (select count(*) from "Author" where "deletedAt" is null) as authors,
    (select count(*) from "Author" where "deletedAt" is null and "bioUr" is not null) as authors_bio,
    (select count(*) from "GlossaryEntry") as glossary,
    (select count(*) from "VideoResource") as videos,
    (select count(*) from "VideoResource" where "publicationStatus" = 'PUBLISHED') as videos_pub,
    (select count(*) from "VideoPlaylist") as playlists,
    (select count(*) from "BookEdition") as editions,
    (select count(*) from "Publisher") as publishers,
    (select count(*) from "ScholarlyReference" where "verificationStatus" = 'VERIFIED') as verified_refs,
    (select count(*) from "Book" where "deletedAt" is null) as books,
    (select count(*) from "BookSubject") as book_subjects,
    (select count(*) from "ProgramBookMapping") as pbm,
    (select count(*) from "Lesson" where "publicationStatus" = 'PUBLISHED' and "deletedAt" is null) as lessons_pub
`);

await q("authors", `select slug, "nameUr", ("bioUr" is not null) as has_bio, "birthYear", "deathYear", "deathYearHijri", ("verifiedAt" is not null) as verified, (select count(*) from "Book" b where b."authorId" = a.id and b."deletedAt" is null) as books from "Author" a where a."deletedAt" is null order by "nameUr" asc limit 40`);

await q("glossary cats", `select category, count(*)::int from "GlossaryEntry" group by category`);
await q("glossary sample", `select id, "termAr", "urduMeaning", category, "relatedTermIds", "sourceUr", "subjectId" from "GlossaryEntry" limit 6`);

await q("playlists", `select p.id, p."titleUr", p."descriptionUr", s.slug as subject_slug, (select count(*) from "VideoResource" v where v."playlistId" = p.id and v."publicationStatus" = 'PUBLISHED') as videos from "VideoPlaylist" p left join "Subject" s on s.id = p."subjectId"`);

await q("published videos", `select v."titleUr", v.language, v."channelName", (v."thumbnailUrl" is not null) as has_thumb, (v."externalUrl" is not null) as has_external, v."youtubeUrl", v."copyrightStatus", v."playlistId", s.slug as subject_slug, b.slug as book_slug, l."uniqueLessonCode" as lesson_code, v."descriptionUr" from "VideoResource" v left join "Subject" s on s.id = v."subjectId" left join "Book" b on b.id = v."bookId" left join "Lesson" l on l.id = v."lessonId" where v."publicationStatus" = 'PUBLISHED' limit 30`);

await q("editions", `select e."editionLabel", pub."nameUr" as publisher, e."yearPublishedGregorian", e."volumeCount", e."licenseStatus", b.slug as book from "BookEdition" e left join "Publisher" pub on pub.id = e."publisherId" left join "Book" b on b.id = e."bookId" limit 15`);

await q("author refs", `select r."authorId", a.slug, r."citationUr", r."verificationStatus" from "ScholarlyReference" r left join "Author" a on a.id = r."authorId" where r."authorId" is not null limit 12`);

await client.end();
