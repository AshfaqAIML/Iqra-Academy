// TEMP fixture check for video resources (insert → verify → delete).
// Usage: node video-fixture-test.mjs insert|delete
import pg from "../pgenv/node_modules/pg/lib/index.js";

const mode = process.argv[2] ?? "insert";
const client = new pg.Client({ connectionString: "postgresql://z@127.0.0.1:5433/darsacademy" });
await client.connect();

if (mode === "insert") {
  await client.query(`delete from "VideoResource" where id like 'vidtest-%'`);
  await client.query(`delete from "VideoPlaylist" where id like 'pltest-%'`);
  const lesson = await client.query(
    `select l.id, l."uniqueLessonCode", s.id as "subjectId", b.id as "bookId", b.slug as "bookSlug" from "Lesson" l join "Subject" s on s.id = l."subjectId" join "Book" b on b.id = l."bookId" where l."publicationStatus" = 'PUBLISHED' limit 1`,
  );
  console.log("lesson:", lesson.rows[0]);
  await client.query(
    `insert into "VideoPlaylist" (id, "titleUr", "descriptionUr", "subjectId", "updatedAt") values ('pltest-1', 'میزان الصرف کے اسباق', 'صرف کے ابتدائی اسباق کی ویڈیوز', $1, now())`,
    [lesson.rows[0].subjectId],
  );
  await client.query(
    `insert into "VideoResource" (id, "youtubeUrl", "titleUr", "channelName", "thumbnailUrl", language, "descriptionUr", "subjectId", "bookId", "lessonId", "playlistId", position, "copyrightStatus", "publicationStatus", "updatedAt")
     values
     ('vidtest-1', 'https://www.youtube.com/watch?v=dQw4w9WgXcQ', 'سبق اول: تعریفِ علمِ صرف', 'اکیڈمی چینل', 'https://i.ytimg.com/vi/dQw4w9WgXcQ/hqdefault.jpg', 'UR', 'علمِ صرف کی تعارفی ویڈیو۔', $1, $2, $3, 'pltest-1', 0, 'PUBLIC_DOMAIN', 'PUBLISHED', now()),
     ('vidtest-2', 'https://www.youtube.com/watch?v=aqz-KE-bpKQ', 'سبق دوم: اسم و فعل', 'اکیڈمی چینل', null, 'UR_AR', 'اسم اور فعل کا فرق۔', $1, $2, $3, 'pltest-1', 1, 'LICENSED', 'PUBLISHED', now()),
     ('vidtest-3', 'https://www.youtube.com/watch?v=ScMzIvxBSi4', 'خودآزمائی ویڈیو', 'دوسرا چینل', null, 'UR', null, $1, null, null, null, 0, 'RESEARCHING', 'PUBLISHED', now()),
     ('vidtest-4', 'https://www.youtube.com/watch?v=eVTXPUH4KLM', 'ڈرافٹ ویڈیو (شائع نہیں)', 'ڈرافٹ چینل', null, 'UR', null, $1, null, $3, null, 0, 'RESEARCHING', 'DRAFT', now())`,
    [lesson.rows[0].subjectId, lesson.rows[0].bookId, lesson.rows[0].id],
  );
  const r = await client.query(`select id, "titleUr", "publicationStatus", "playlistId" from "VideoResource" where id like 'vidtest-%'`);
  console.log("inserted:", r.rows);
} else {
  await client.query(`delete from "VideoResource" where id like 'vidtest-%'`);
  await client.query(`delete from "VideoPlaylist" where id like 'pltest-%'`);
  console.log("deleted");
}

await client.end();
