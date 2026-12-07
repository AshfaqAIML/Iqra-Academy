import "dotenv/config";
import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

/**
 * Bilingual platform backfill — curated English values for STRUCTURAL and
 * ADMINISTRATIVE catalogue fields (migration 20261207031733_bilingual_interface_fields).
 *
 * Scope (AGENTS.md rule 5 / bilingual prompt §4): these fields are interface
 * labels (programme summaries, classification labels, stage and year names,
 * transliterated book titles and author names). SCHOLARLY PROSE (year and
 * subject objectives, assessments, book descriptions) is intentionally NOT
 * translated here — it stays in its original language unless an academically
 * reviewed translation is recorded.
 *
 * Book titles and author names use established English transliterations
 * (scholarly convention, glossary §10); traditional attributions keep their
 * parenthetical qualification.
 *
 * Idempotent: safe to re-run after `populate-catalog` / `populate-curriculum`.
 * Run: npx tsx prisma/backfill-english.ts
 */
const connectionString =
  process.env.DATABASE_URL ?? "postgresql://z@127.0.0.1:5433/darsacademy";
const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString }) });

/** Programme-level administrative fields, keyed by family|variant. */
const PROGRAMME_EN: Record<string, {
  descriptionEn: string;
  recognitionStatusEn: string;
  targetLearnerEn: string;
  academicLevelEn: string;
}> = {
  "A|STANDARD": {
    descriptionEn:
      "A concise but structured programme that begins with the foundational Arabic sciences and progresses to selected intermediate and advanced preparatory studies. This curriculum is not presented as equivalent to the traditional Alimiyyah.",
    recognitionStatusEn: "Academy-designed condensed syllabus",
    targetLearnerEn:
      "Students who wish to acquire an organised grounding in the foundational religious sciences within a few years.",
    academicLevelEn: "Elementary to advanced preparatory level",
  },
  "B|STANDARD": {
    descriptionEn:
      "A programme of greater depth than the three-year course: organised Arabic sciences, fiqh, aqeedah, tafsir, hadith, usul al-fiqh and logic. The syllabus states explicitly which advanced topics are included and which require further specialisation.",
    recognitionStatusEn: "Academy-designed detailed syllabus",
    targetLearnerEn:
      "Students who wish to complete the foundations of the principal sciences of the traditional Dars-e-Nizami over a relatively longer period.",
    academicLevelEn: "Elementary to upper-intermediate level",
  },
  "C|SEVEN_YEAR": {
    descriptionEn:
      "A seven-year independent curriculum on the traditional Dars-e-Nizami structure — year-by-year objectives, prescribed books, and the concluding Daura-e-Hadith phase. Completely separate from, and independent of, the eight-year curriculum.",
    recognitionStatusEn: "Traditional Dars-e-Nizami structure (independent variant 1)",
    targetLearnerEn:
      "Students who wish to work through the outline of the Alimiyyah sciences within the traditional curricular sequence over a comparatively shorter period.",
    academicLevelEn: "Elementary to Alimiyyah (including Daura-e-Hadith)",
  },
  "C|EIGHT_YEAR": {
    descriptionEn:
      "An eight-year independent curriculum on the traditional Dars-e-Nizami structure — extended time for the Arabic sciences and fiqh, with a detailed Daura-e-Hadith phase. Completely separate from, and independent of, the seven-year curriculum.",
    recognitionStatusEn: "Traditional Dars-e-Nizami structure (independent variant 2)",
    targetLearnerEn:
      "Students who wish to study the classical sciences in depth within the traditional complete sequence over an extended period.",
    academicLevelEn: "Elementary to Fazilat — including research specialisation",
  },
  "D|STANDARD": {
    descriptionEn:
      "An extended programme across five educational stages (Ta'dib, Primary, Secondary, Alimiyyah, Fazilat) — the complete journey from elementary education to Daura-e-Hadith and specialisation. The final year-by-year detail will be compiled only from an institutionally verified curriculum.",
    recognitionStatusEn: "Academy's staged curriculum (Ta'dib through Fazilat)",
    targetLearnerEn:
      "New and younger students — from elementary to advanced education within one continuous system.",
    academicLevelEn: "Ta'dib to Fazilat (from elementary education to specialisation)",
  },
};

/** Stage titles by stageKey (established scholarly terms stay transliterated). */
const STAGE_EN: Record<string, string> = {
  PREPARATORY: "Ta'dib (Preparatory) Stage",
  PRIMARY: "Primary Stage",
  SECONDARY: "Secondary Stage",
  ALIMIYYAH: "Alimiyyah Stage",
  FAZILAT: "Fazilat Stage",
};

/** Year titles by their recorded Urdu title (mechanical ordinal mapping). */
const YEAR_EN: Record<string, string> = {
  "پہلا سال": "Year 1",
  "دوسرا سال": "Year 2",
  "تیسرا سال": "Year 3",
  "چوتھا سال": "Year 4",
  "پانچواں سال": "Year 5",
  "چھٹا سال": "Year 6",
  "ساتواں سال": "Year 7",
  "آٹھواں سال": "Year 8",
  "نواں سال": "Year 9",
  "دسواں سال": "Year 10",
  "گیارھواں سال": "Year 11",
  "بارھواں سال": "Year 12",
  "تیرھواں سال": "Year 13",
  "چودھواں سال": "Year 14",
  "پندرھواں سال": "Year 15",
  "ساتواں سال (دورۂ حدیث)": "Year 7 (Daura-e-Hadith)",
  "آٹھواں سال (دورۂ حدیث)": "Year 8 (Daura-e-Hadith)",
};

/** Book titles by slug — established English transliterations. */
const BOOK_EN: Record<string, string> = {
  "al-fawz-al-kabir": "Al-Fawz al-Kabir",
  "al-hidayah": "Al-Hidaya",
  "al-kafiya": "Al-Kafiya fi al-Nahw",
  "al-manar": "Al-Manar",
  "al-mirqat": "Mirqat al-Mafatih",
  "al-sirajiyya": "Al-Sirajiyya fi al-Fara'id",
  "aqaid-nasafiyyah": "Al-Aqa'id al-Nasafiyya",
  "aqeedah-tahawiyyah": "Al-Aqida al-Tahawiyya",
  "arbaeen-nawawiyyah": "Al-Arba'in al-Nawawiyya",
  "bahar-e-shariat": "Bahar-e-Shariat",
  "balagha-wadihah": "Al-Balagha al-Wadiha",
  "fatawa-alamgiri": "Al-Fatawa al-Hindiyya (Fatawa Alamgiri)",
  "fatawa-razawiyya": "Fatawa Razawiyya",
  isaghuji: "Isaghuji",
  "jami-tirmidhi": "Jami' al-Tirmidhi",
  "kanz-ul-iman": "Kanz al-Iman",
  "khazain-ul-irfan": "Khazain al-Irfan",
  "maqamat-al-hariri": "Maqamat al-Hariri",
  "maraqi-al-falah": "Maraqi al-Falah",
  "mishkat-al-masabih": "Mishkat al-Masabih",
  "mizan-as-sarf": "Mizan al-Sarf",
  "mughni-al-labib": "Mughni al-Labib",
  "mukhtasar-al-maani": "Mukhtasar al-Ma'ani",
  "mukhtasar-al-quduri": "Mukhtasar al-Quduri",
  "muwatta-malik": "Al-Muwatta (Imam Malik)",
  "muwatta-muhammad": "Al-Muwatta (Imam Muhammad)",
  "nahw-mir": "Nahw Mir (Mukhtasar fi al-Nahw)",
  "noor-ul-anwar": "Nur al-Anwar",
  "noor-ul-idah": "Nur al-Idah",
  "noor-ul-irfan": "Nur al-Irfan",
  "qanoon-e-shariat": "Qanun-e-Shariat",
  qutbi: "Sharh al-Shamsiyya (al-Qutbi)",
  "radd-al-muhtar": "Radd al-Muhtar",
  "riyad-us-saliheen": "Riyad al-Salihin",
  "sahih-bukhari": "Sahih al-Bukhari",
  "sahih-muslim": "Sahih Muslim",
  "sharh-al-aqaid": "Sharh al-Aqa'id",
  "sharh-al-waqaya": "Sharh al-Waqaya",
  "sharh-maani-al-athar": "Sharh Ma'ani al-Athar",
  "sharh-mulla-jami": "Sharh al-Kafiya (Sharh Mulla Jami)",
  "sharh-tahdhib": "Sharh al-Tahdhib",
  "sirat-e-halabiyya": "Insan al-'Uyun (Sirat Halabiyya)",
  "sunan-abu-dawud": "Sunan Abu Dawud",
  "sunan-ibn-majah": "Sunan Ibn Majah",
  "sunan-nasai": "Sunan al-Nasa'i",
  "tafsir-al-jalalayn": "Tafsir al-Jalalayn",
  "tafsir-naeemi": "Tafsir Na'eemi",
  "talkhis-al-miftah": "Talkhis al-Miftah",
  "usul-al-shashi": "Usul al-Shashi",
};

/** Author names by recorded Urdu name — established transliterations. */
const AUTHOR_EN: Record<string, string> = {
  "ابن حاجب": "Ibn al-Hajib",
  "ابن عابدین شامی": "Ibn Abidin al-Shami",
  "ابن ہشام انصاری": "Ibn Hisham al-Ansari",
  "ابو الحسین قدوری": "Abu al-Husayn al-Quduri",
  "اثیر الدین ابری": "Athir al-Din al-Abhari",
  "احمد رضا خان بریلوی": "Ahmad Rida Khan Barelvi",
  "اشرف علی تھانوی": "Ashraf Ali Thanawi",
  "امام ابن ماجہ": "Imam Ibn Majah",
  "امام ابو داؤد": "Imam Abu Dawud",
  "امام بخاری": "Imam al-Bukhari",
  "امام ترمذی": "Imam al-Tirmidhi",
  "امام طحاوی": "Imam al-Tahawi",
  "امام مالک": "Imam Malik",
  "امام محمد شیبانی": "Imam Muhammad al-Shaybani",
  "امام مسلم": "Imam Muslim",
  "امام نسائی": "Imam al-Nasa'i",
  "امام نووی": "Imam al-Nawawi",
  "امجد علی اعظمی": "Amjad Ali A'zami",
  "برہان الدین مرغینانی": "Burhan al-Din al-Marghinani",
  "جلال الدین محلّی و جلال الدین سیوطی": "Jalal al-Din al-Mahalli and Jalal al-Din al-Suyuti",
  "حافظ الدین نسفی": "Hafiz al-Din al-Nasafi",
  "حریری بصری": "al-Hariri al-Basri",
  "حسن بن عمّان شرونبلالی": "Hasan ibn Umm Shurunbulali",
  "خطیب تبریزی": "al-Khatib al-Tabrizi",
  "سراج الدین سجاوندی": "Siraj al-Din al-Sajawandi",
  "سعد الدین تفتازانی": "Sa'd al-Din al-Taftazani",
  "شاہ ولی اللہ دہلوی": "Shah Wali Allah al-Dihlawi",
  "صدر الشریعہ ثانی": "Sadr al-Shari'a al-Thani",
  "عبد الرحمن جامی": "Abd al-Rahman al-Jami",
  "علی بن برہان الدین حلبی": "Ali ibn Burhan al-Din al-Halabi",
  "علی جریم و مصطفیٰ امین": "Ali al-Jarim and Mustafa Amin",
  "عمر نسفی": "Umar al-Nasafi",
  "عہدِ عالمگیری میں مجلسِ علماء کی ترتیب": "A board of scholars of the Alamgiri era",
  "قاضی احمد بن محمد شاشی (روایتی نسبت)": "Qadi Ahmad ibn Muhammad al-Shashi (traditional attribution)",
  "قزوینی": "al-Qazwini",
  "قطب الدین رازی": "Qutb al-Din al-Razi",
  "مفتی احمد یار خان نعیمی": "Mufti Ahmad Yar Khan Na'imi",
  "ملا جیون سندھی": "Mulla Jivan al-Sindhi",
  "ملا علی قاری": "Mulla Ali al-Qari",
  "ملّا نظام الدین سہالوی (روایتی نسبت)": "Mulla Nizam al-Din Sihalawi (traditional attribution)",
  "میر سید شریف جرجانی": "Mir Sayyid Sharif al-Jurjani",
};

async function main() {
  // Programmes
  let n = 0;
  for (const program of await prisma.curriculumProgram.findMany({ select: { id: true, familyKey: true, variantKey: true } })) {
    const en = PROGRAMME_EN[`${program.familyKey}|${program.variantKey}`];
    if (!en) continue;
    await prisma.curriculumProgram.update({ where: { id: program.id }, data: en });
    n++;
  }
  console.log(`programmes: ${n} updated`);

  // Stages
  n = 0;
  for (const stage of await prisma.academicStage.findMany({ select: { id: true, stageKey: true } })) {
    const titleEn = STAGE_EN[stage.stageKey];
    if (!titleEn) continue;
    await prisma.academicStage.update({ where: { id: stage.id }, data: { titleEn } });
    n++;
  }
  console.log(`stages: ${n} updated`);

  // Years
  n = 0;
  for (const year of await prisma.academicYear.findMany({ select: { id: true, titleUr: true } })) {
    const titleEn = YEAR_EN[year.titleUr];
    if (!titleEn) continue;
    await prisma.academicYear.update({ where: { id: year.id }, data: { titleEn } });
    n++;
  }
  console.log(`years: ${n} updated`);

  // Books
  n = 0;
  for (const book of await prisma.book.findMany({ select: { id: true, slug: true } })) {
    const titleEn = BOOK_EN[book.slug];
    if (!titleEn) continue;
    await prisma.book.update({ where: { id: book.id }, data: { titleEn } });
    n++;
  }
  console.log(`books: ${n} updated`);

  // Authors
  n = 0;
  for (const author of await prisma.author.findMany({ select: { id: true, nameUr: true } })) {
    const nameEn = AUTHOR_EN[author.nameUr];
    if (!nameEn) continue;
    await prisma.author.update({ where: { id: author.id }, data: { nameEn } });
    n++;
  }
  console.log(`authors: ${n} updated`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
