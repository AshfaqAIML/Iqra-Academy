// m12-fix-review-records.mjs — Prompt 13 Part 6 remediation:
// the Release-1 production engine hardcoded citationsVerified=true on every
// ContentReview it created, contradicting the lessons' own honest reference
// notices (sourceVerificationStatus=PENDING, "مصدر کی تصدیق زیرِ جائزہ").
// This script makes the existing records honest:
//   1. citationsVerified → false on all engine-created reviews
//   2. a CITATION_CHECK ReviewComment on each, documenting what the recorded
//      review actually consisted of and that scholarly verification is pending.
import pg from "../pgenv/node_modules/pg/lib/index.js";

const client = new pg.Client({
  host: "127.0.0.1", port: 5433, user: "z", database: "darsacademy",
});

const NOTE_UR =
  "تصدیقی نوٹ (M12 آڈٹ): یہ جائزہ نصابی پیداواری عمل نے خودکار ساختی جانچوں (عربی–اردو جوڑاں، سانچۂ سبق، رخاسی جانچ) کی بنیاد پر درج کیا — علمی حوالوں کی مصدقیت زیرِ کار ہے، اور سبق کے حوالہ جات میں درج صورتِ حال ہی معتبر ہے۔ ماہرِ علمی جائزہ لانچ کے بعد مکمل کیا جائے گا۔";

await client.connect();

// 0. the target reviews (engine-created: dev-admin reviewer)
const targets = await client.query(
  `SELECT id FROM "ContentReview"
   WHERE "reviewerId" = (SELECT id FROM "User" WHERE email = 'dev-admin@dars-e-nizami.local')`);
console.log(`engine-created ContentReview rows: ${targets.rowCount}`);

// 1. flip the checkbox (idempotent)
const upd = await client.query(
  `UPDATE "ContentReview" SET "citationsVerified" = false
   WHERE "reviewerId" = (SELECT id FROM "User" WHERE email = 'dev-admin@dars-e-nizami.local')
     AND "citationsVerified" = true`
);
console.log(`citationsVerified → false on ${upd.rowCount} ContentReview rows`);

// 2. document each with a CITATION_CHECK comment (idempotent: only if absent)
//    id must be generated client-side (Prisma cuid default is not a DB default)
import { randomBytes } from "node:crypto";
const cuidish = () => "c" + Date.now().toString(36) + randomBytes(8).toString("hex");
let added = 0;
for (const r of targets.rows) {
  const existing = await client.query(
    `SELECT 1 FROM "ReviewComment" WHERE "contentReviewId" = $1 LIMIT 1`, [r.id]);
  if (existing.rowCount === 0) {
    await client.query(
      `INSERT INTO "ReviewComment" (id, "contentReviewId", "commentType", "bodyUr")
       VALUES ($1, $2, 'CITATION_CHECK', $3)`, [cuidish(), r.id, NOTE_UR]);
    added++;
  }
}
console.log(`CITATION_CHECK ReviewComment added: ${added}`);

// 3. verify final state
const final = await client.query(
  `SELECT "citationsVerified", count(*) FROM "ContentReview" GROUP BY 1`);
for (const row of final.rows) console.log(JSON.stringify(row));
await client.end();
