// TEMP fixture check for the glossary page rendering (insert → verify → delete).
// Usage: node glossary-fixture-test.mjs insert|delete
import pg from "../pgenv/node_modules/pg/lib/index.js";

const mode = process.argv[2] ?? "insert";
const client = new pg.Client({ connectionString: "postgresql://z@127.0.0.1:5433/darsacademy" });
await client.connect();

if (mode === "insert") {
  await client.query(`delete from "GlossaryEntry" where id like 'glosstest-%'`);
  await client.query(`
    insert into "GlossaryEntry" (id, "termAr", "urduMeaning", "urduDefinition", "englishEquivalent", "rootLetters", "grammaticalCategory", "exampleAr", "exampleUr", "sourceUr", category, "relatedTermIds", "updatedAt")
    values
    ('glosstest-1', 'عِلْم', 'علم، جاننا', 'کسی چیز کی حقیقت کو جیں جیسی ہے جاننا۔', 'knowledge', 'ع-ل-م', 'مصدر', 'العِلْمُ نُورٌ', 'علم نور ہے۔', 'SARF-MZ-CH01-L01 — پہلا سبق', 'SARF', '{glosstest-2}', now()),
    ('glosstest-2', 'مَعْرِفَة', 'پہچان، شناحت', 'کسی چیز کے ذریعے حاصل ہونے والی معرفت۔', 'cognition', 'ع-ر-ف', 'مصدر', null, null, 'SARF-MZ-CH01-L01 — پہلا سبق', 'SARF', '{glosstest-1}', now()),
    ('glosstest-3', 'قَلَب', 'دل', 'سینے کے بائیں جانب واقع عضو، طاقت کا مرکز۔', 'heart', 'ق-ل-ب', 'اسم', 'وَالْقَلْبُ يَخْدَعُ', 'اور دل دھوکہ دیتا ہے۔', 'SARF-MZ-CH01-L01 — پہلا سبق', 'FIQH', '{}', now())
  `);
  const r = await client.query(`select id, "termAr", category from "GlossaryEntry" where id like 'glosstest-%'`);
  console.log("inserted:", r.rows);
} else {
  await client.query(`delete from "GlossaryEntry" where id like 'glosstest-%'`);
  console.log("deleted");
}

await client.end();
