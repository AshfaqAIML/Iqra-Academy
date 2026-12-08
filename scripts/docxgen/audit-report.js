/**
 * audit-report.js — Release-1 syllabus audit report (English, verification
 * report). All figures from actual DB state (scripts/verify-release1-syllabus.mjs)
 * and the population run — nothing inflated. Run: node scripts/docxgen/audit-report.js
 */
const {
  Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell,
  Header, Footer, SimpleField, AlignmentType, HeadingLevel, WidthType,
  BorderStyle, ShadingType, SectionType, NumberFormat, TableOfContents,
  TableLayoutType, PageBreak,
} = require("docx");
const fs = require("fs");

const OUT = "/home/z/my-project/download/release1-syllabus-audit-report.docx";

// WM-1 Warm Teal (education)
const P = {
  bg: "F4F1E9", primary: "15857A", accent: "FF6A3B", body: "000000",
  secondary: "5A5A52",
  table: { headerBg: "15857A", headerText: "FFFFFF", innerLine: "D5D0C8", surface: "F0EDE5" },
};
const EN = { ascii: "Times New Roman", hAnsi: "Times New Roman" };
const HD = { ascii: "Calibri", hAnsi: "Calibri" };
const NB = { style: BorderStyle.NONE, size: 0, color: "FFFFFF" };
const allNoBorders = { top: NB, bottom: NB, left: NB, right: NB, insideHorizontal: NB, insideVertical: NB };

function h1(t) {
  return new Paragraph({
    heading: HeadingLevel.HEADING_1, spacing: { before: 400, after: 180 },
    children: [new TextRun({ text: t, bold: true, size: 32, color: P.primary, font: HD })],
  });
}
function h2(t) {
  return new Paragraph({
    heading: HeadingLevel.HEADING_2, spacing: { before: 280, after: 140 },
    children: [new TextRun({ text: t, bold: true, size: 27, color: "24413C", font: HD })],
  });
}
function p(t, opts = {}) {
  return new Paragraph({
    alignment: AlignmentType.JUSTIFIED, spacing: { line: 300, after: 140 },
    children: [new TextRun({ text: t, size: 22, color: P.body, font: EN, italics: opts.italics, bold: opts.bold })],
  });
}
function bullet(t, n) {
  return new Paragraph({
    alignment: AlignmentType.LEFT, spacing: { line: 300, after: 80 },
    indent: { left: 360 },
    children: [
      new TextRun({ text: `${n}. `, bold: true, size: 22, color: P.primary, font: EN }),
      new TextRun({ text: t, size: 22, font: EN }),
    ],
  });
}
function tblTitle(t) {
  return new Paragraph({
    keepNext: true, spacing: { before: 140, after: 70 },
    children: [new TextRun({ text: t, bold: true, size: 21, color: P.secondary, font: HD })],
  });
}
function tbl(headers, rows, widths) {
  const cell = (t, hdr) => new TableCell({
    children: [new Paragraph({
      spacing: { line: 280, before: 16, after: 16 },
      children: [new TextRun({ text: t, size: hdr ? 21 : 20, bold: hdr, color: hdr ? P.table.headerText : "000000", font: HD })],
    })],
    shading: hdr ? { type: ShadingType.CLEAR, fill: P.table.headerBg } : undefined,
    margins: { top: 60, bottom: 60, left: 100, right: 100 },
    width: { size: 0, type: WidthType.AUTO },
  });
  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    layout: TableLayoutType.FIXED,
    borders: {
      top: { style: BorderStyle.SINGLE, size: 4, color: P.table.headerBg },
      bottom: { style: BorderStyle.SINGLE, size: 4, color: P.table.headerBg },
      left: NB, right: NB,
      insideHorizontal: { style: BorderStyle.SINGLE, size: 2, color: P.table.innerLine },
      insideVertical: NB,
    },
    rows: [
      new TableRow({ tableHeader: true, cantSplit: true, children: headers.map((t, i) => { const c = cell(t, true); return c; }) }),
      ...rows.map((r) => new TableRow({ cantSplit: true, children: r.map((t) => cell(String(t), false)) })),
    ],
  });
}

// ── R1 cover (LTR, standard recipe) ─────────────────────────────────────
function cover() {
  const title = "Release 1 Detailed Syllabus Audit Report";
  const meta = [
    "Courses audited: Arabic Foundations + Mizan al-Sarf",
    "Programmes: 3-year · 5-year · 7-year · 8-year · 15-year",
    "Database: darsacademy (PostgreSQL 19) — actual figures, never inflated",
    "Status: syllabus structure saved; lesson production (Prompt 12) is the next step",
  ];
  const children = [
    new Paragraph({ spacing: { before: 3200 } }),
    new Paragraph({
      indent: { left: 1200, right: 800 }, spacing: { after: 500 },
      border: { bottom: { style: BorderStyle.SINGLE, size: 6, color: P.accent, space: 8 } },
      children: [new TextRun({ text: "DARS-E-NIZAMI ONLINE ACADEMY", size: 18, bold: true, color: P.accent, font: HD, characterSpacing: 40 })],
    }),
    new Paragraph({
      indent: { left: 1200, right: 800 },
      spacing: { after: 120, line: 950, lineRule: "atLeast" },
      children: [new TextRun({ text: title, size: 66, bold: true, color: P.primary, font: HD })],
    }),
    new Paragraph({
      indent: { left: 1200, right: 800 }, spacing: { after: 700, line: 340, lineRule: "atLeast" },
      children: [new TextRun({ text: "Chapter-wise, topic-wise and lesson-wise syllabus audit — Release 1 (per the master syllabus prompt, Part 12)", size: 24, color: P.secondary, font: HD })],
    }),
    ...meta.map((m) => new Paragraph({
      indent: { left: 1400, right: 800 }, spacing: { after: 90, line: 330, lineRule: "atLeast" },
      border: { left: { style: BorderStyle.SINGLE, size: 8, color: P.accent, space: 12 } },
      children: [new TextRun({ text: m, size: 22, color: "6A6A60", font: HD })],
    })),
    new Paragraph({ spacing: { before: 2600 } }),
    new Paragraph({
      indent: { left: 1200, right: 800 },
      border: { top: { style: BorderStyle.SINGLE, size: 2, color: P.accent, space: 8 } },
      spacing: { before: 200 },
      children: [
        new TextRun({ text: "December 2026", size: 18, color: "9A9A90", font: HD }),
        new TextRun({ text: "                                                              ", size: 18 }),
        new TextRun({ text: "Curriculum Board — Dars-e-Nizami Online Academy", size: 18, color: "9A9A90", font: HD }),
      ],
    }),
  ];
  return [new Table({
    width: { size: 100, type: WidthType.PERCENTAGE }, layout: TableLayoutType.FIXED,
    borders: allNoBorders,
    rows: [new TableRow({
      height: { value: 16838, rule: "exact" },
      children: [new TableCell({ shading: { type: ShadingType.CLEAR, fill: P.bg }, borders: { top: NB, bottom: NB, left: NB, right: NB }, children })],
    })],
  })];
}

// ── Body ────────────────────────────────────────────────────────────────
const body = [];

body.push(h1("1. Executive Summary"));
body.push(p("Both Release-1 courses now have a complete, detailed, chapter-wise syllabus saved through the existing curriculum hierarchy (Programme → Academic Year → Subject → Book → Module → Chapter → Lesson), with per-programme chapter coverage and lesson-allocation policies kept independent for all five programme variants — including the seven-year and eight-year pair. The Mizan al-Sarf chapter inventory was rebuilt from the verified structure of the actual printed edition (transcribed topic-by-topic, page-anchored, from two independent teaching series of the book), replacing three generic placeholder chapters while preserving every existing row. Arabic Foundations was created as an honestly-labelled Academy-designed course book (8 chapters, 42 planned lessons) — never attributed to any institution or classical text."));
body.push(p("Total saved structure: 8 modules, 13 chapters, 107 required topics, 97 documented subtopics, 63 lessons (5 already published, 58 planned as DRAFT). The syllabus passed the structural and source audit below with three verification items honestly recorded as pending; none of the pending items blocks the start of lesson production. Per the completeness rule, this report claims 100% for structure, not for content: the 58 planned lessons are unwritten and unreviewed, and remain visibly DRAFT in the system."));

body.push(h1("2. Scope, Data Sources and Method"));
body.push(bullet("Scope: the two Release-1 courses named by the Development Roadmap — Arabic Foundations (Course A) and Mizan al-Sarf (Course B) — across all five programme variants.", 1));
body.push(bullet("Structure sources: the existing curriculum database (Prompt 5/11 population: programmes, years, subject mappings, book mappings), the platform's Prisma schema (Modules, BookChapter.requiredTopicsUr, Lesson rows, MappedChapter coverage), and the published Prompt-12 demonstration lessons.", 2));
body.push(bullet("Textbook verification (Mizan al-Sarf): two independent opened teaching series of the printed edition — an 18-lesson page-anchored walkthrough (pp. 2–28: تعارف → اقسام افعال متصرفہ → مجہول → ماضی منفی → اقسام ماضی → مضارع → مضارع مجہول → لن → نفی تاکید → لم → لام تاکید → امر → نہی → اسم فاعل → اسم مفعول → اسم ظرف → اسم آلہ → اسم تفضیل) and a 13-part series confirming the macro sequence (مقدمہ → بحث ماضی → نون تاکید → امر و نہی → اسم فاعل تا آخر کتاب → منشعب جداول); plus a bibliographic source recording the authorship distinction (متن: علامہ سراج الدین ابن عثمان اودی؛ منشعب: ملا حمزہ بدایونی) against the traditional attribution (ملا نظام الدین سہالوی).", 3));
body.push(bullet("Method: syllabus authored in the repository's data files (prisma/content/release1-*.ts), populated through the real database via an idempotent script (prisma/populate-release1-syllabus.ts, run three times to prove idempotency), then verified by direct SQL audit queries (scripts/verify-release1-syllabus.mjs). No figure in this report is estimated; all are database counts.", 4));

body.push(h1("3. Audit Totals (from the database)"));
body.push(tblTitle("Table 1 — Structure totals"));
body.push(tbl(
  ["Measure", "Arabic Foundations", "Mizan al-Sarf", "Total"],
  [
    ["Modules", "4", "4", "8"],
    ["Chapters", "8", "5", "13"],
    ["Required topics (requiredTopicsUr)", "65", "42", "107"],
    ["Documented subtopics (syllabus tables)", "62", "35", "97"],
    ["Planned lessons (DRAFT)", "42", "16", "58"],
    ["Published lessons", "0", "5", "5"],
    ["Total lessons", "42", "21", "63"],
    ["Written lesson time (planned + published)", "1,115 min", "637 min", "1,752 min (≈29.2 h)"],
  ],
));
body.push(tblTitle("Table 2 — Programme mapping coverage (mapping-owned rows, per variant)"));
body.push(tbl(
  ["Programme", "Arabic Foundations (year: chapters)", "Mizan al-Sarf (year: chapters)", "Coverage rows"],
  [
    ["Three-year (A)", "Y1: 1–8", "Y1: 1–5 (complete) · Y2: review", "8 + 10"],
    ["Five-year (B)", "Y1: 1–8", "Y1: 1–5 (complete) · Y2: review + tables", "8 + 10"],
    ["Seven-year (C/7y)", "Y1: 1–8", "Y1: 1–5 (complete, double practice) · Y2: review", "8 + 10"],
    ["Eight-year (C/8y)", "Y1: 1–8", "Y1: 1–2 · Y2: 3–5 (completion) · Y3: review", "8 + 10"],
    ["Fifteen-year (D)", "Y2: 1–4 · Y3: 5–8", "Y3: 1–2 · Y4: 3–5 (completion) · Y5: review", "8 + 10"],
    ["Total", "6 mappings", "12 mappings", "90 MappedChapter rows"],
  ],
));
body.push(p("The seven-year and eight-year programmes carry genuinely different mappings (e.g. the eight-year programme splits the book across two years while the seven-year programme completes it in year one) — the independence rule holds by database inspection, not by claim. A CurriculumVersion row (\"ریلیز-۱: تفصیلی نصاب\") records the syllabus on each of the five programmes, and the Release-1 assessment plan was appended to all 18 subject mappings involved."));

body.push(h1("4. Source Verification Findings"));
body.push(tblTitle("Table 3 — Verification status per element"));
body.push(tbl(
  ["Element", "Status", "Detail"],
  [
    ["Mizan TOC structure (chapters 1–4)", "Verified", "Page-anchored (pp. 2–28) from two independent opened sources"],
    ["Mizan منشعب section (chapter 5)", "Structure verified / table list pending", "Existence and role verified; the specific per-table inventory of the standard combined edition is still being sourced"],
    ["Mizan authorship", "Contested — recorded honestly", "Traditional attribution (Mulla Nizamuddin Sahalwi) vs research attribution (Siraj al-Din Awadhi for the متن, Hamza Badayuni for منشعب); both recorded, final attribution pending"],
    ["Mizan edition/publisher details", "Pending", "No publisher, year or page-anchored TOC of a named edition recorded — deliberately omitted rather than invented"],
    ["Arabic Foundations classification", "Verified as ACADEMY_DESIGNED", "Academy-authored course book; never attributed to an institution or classical text"],
    ["Framework Module G (weak verbs: مثال، اجوف، ناقص، لفيف)", "Excluded by verification", "These categories are not covered by the verified beginner text — they belong to the next Sarf textbook (Ilm al-Sigha). Recorded as excluded, not silently dropped"],
  ],
));
body.push(p("Source verification percentage: 38 of 42 Mizan required topics (90%) are fully page-verified; the remaining 4 (the منشعب practice chapter) are structure-verified with the specific table list pending. Arabic Foundations is Academy-designed by classification, so external verification does not apply; its integrity gate is the Academy curriculum-board review (pending)."));

body.push(h1("5. Preservation and Regression Checks"));
body.push(bullet("The 5 published Prompt-12 lessons are untouched: still PUBLISHED with APPROVED academic and language reviews and their full block content (15, 9, 27, 25, 25 blocks) — verified by SQL after all population runs.", 1));
body.push(bullet("The 3 existing Mizan chapter rows were preserved, not replaced: chapters 1–2 kept their rows, titles, topics and lessons; the old chapter 3 row kept its ID and moved to position 4 with an accurate مشتقات title (it had no lessons attached; the change is a documented content correction).", 2));
body.push(bullet("The Prompt-12 production script (produce-lessons-p12.ts) was updated to apply the new 5-chapter inventory, and re-run successfully — proving the whole chain remains idempotent.", 3));
body.push(bullet("Full production build (next build) passes after the population: 499 static pages generated (previously 497 — the two new pages are the Academy course book's public pages). The build used the restored dependency set; the sandbox node_modules was missing next-intl (an environment issue, not a code regression).", 4));
body.push(bullet("Existing chapter coverage rows for other books (225 from Prompt 11) are untouched: total MappedChapter rows 315 = 225 preserved + 90 new.", 5));

body.push(h1("6. Honest Gaps — What Is NOT Complete"));
body.push(bullet("58 of 63 lessons are planned DRAFT rows with titles, objectives, durations and prerequisites, but their teaching content is not written (that is Prompt 12's work). No DRAFT lesson is exposed to students.", 1));
body.push(bullet("Academic review: pending for all 58 planned lessons and for both syllabus documents. Unreviewed material is never marked complete — the syllabus CurriculumVersion notes state this explicitly.", 2));
body.push(bullet("Three verification items remain open (Table 3): منشعب table list, final authorship attribution, edition/publisher details. Each is recorded as pending in the database and in the syllabus documents.", 3));
body.push(bullet("Assessment structure is defined (chapter/module/annual papers with marks and passing criteria, answer keys mandatory), but question banks and exam configurations for the new chapters are produced with the lessons, not by this syllabus round.", 4));

body.push(h1("7. CMS Saving Status"));
body.push(p("All syllabus records are saved through the existing schema and are editable through the administrative CMS: the new Academy book, its author record, 13 chapters with required-topic inventories, 8 modules, 58 planned lesson rows, 90 mapping-owned coverage rows with lesson policies, 6 programme book mappings, and 5 CurriculumVersion records. The population script (prisma/populate-release1-syllabus.ts) is idempotent — verified by three consecutive runs producing identical totals — and the verification query set is preserved at scripts/verify-release1-syllabus.mjs for future audits."));

body.push(h1("8. Next Recommended Production Step"));
body.push(p("Proceed to Prompt 12 lesson production for the 58 planned lessons, starting with Arabic Foundations (Chapter 1, lesson ARB-AF-CH01-L01) because it is the first Release-1 course in the Development Roadmap and has no written lessons yet, then completing the 16 planned Mizan al-Sarf lessons in chapter order (the 5 existing published lessons already cover chapters 1–2). Every produced lesson must pass the academic review gate before publication, and coverage must be computed from requiredTopicsUr vs coveredTopicsUr — the completeness rule that keeps implementation, curriculum completeness and content completeness separately measurable."));

// ── assemble ────────────────────────────────────────────────────────────
const pgSize = { width: 11906, height: 16838 };
const pgMargin = { top: 1440, bottom: 1440, left: 1701, right: 1417 };
const headerText = "Release 1 Syllabus Audit Report — Arabic Foundations + Mizan al-Sarf";
const runningHeader = new Header({
  children: [new Paragraph({
    alignment: AlignmentType.LEFT,
    border: { bottom: { style: BorderStyle.SINGLE, size: 2, color: P.table.innerLine, space: 4 } },
    children: [new TextRun({ text: headerText, size: 16, color: "9A9A90", font: HD })],
  })],
});
const footer = (field) => new Footer({
  children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new SimpleField(field)] })],
});

const doc = new Document({
  styles: {
    default: {
      document: { run: { font: EN, size: 22, color: "000000" }, paragraph: { spacing: { line: 300 } } },
      heading1: { run: { font: HD, size: 32, bold: true, color: P.primary }, paragraph: { spacing: { before: 400, after: 180 } } },
      heading2: { run: { font: HD, size: 27, bold: true, color: "24413C" }, paragraph: { spacing: { before: 280, after: 140 } } },
    },
  },
  sections: [
    { properties: { page: { size: pgSize, margin: { top: 0, bottom: 0, left: 0, right: 0 } } }, children: cover() },
    {
      properties: { type: SectionType.NEXT_PAGE, page: { size: pgSize, margin: pgMargin, pageNumbers: { start: 1, formatType: NumberFormat.UPPER_ROMAN } } },
      headers: { default: runningHeader }, footers: { default: footer("PAGE \\* ROMAN \\* MERGEFORMAT") },
      children: [
        new Paragraph({
          alignment: AlignmentType.CENTER, spacing: { before: 480, after: 360 },
          children: [new TextRun({ text: "Table of Contents", bold: true, size: 32, color: P.primary, font: HD })],
        }),
        new TableOfContents("Table of Contents", { hyperlink: true, headingStyleRange: "1-2" }),
        new Paragraph({
          spacing: { before: 200 },
          children: [new TextRun({ text: "Note: this Table of Contents is generated via field codes. Right-click it and choose \u201cUpdate Field\u201d to refresh page numbers.", italics: true, size: 18, color: "888888", font: EN })],
        }),
      ],
    },
    {
      properties: { type: SectionType.NEXT_PAGE, page: { size: pgSize, margin: pgMargin, pageNumbers: { start: 1, formatType: NumberFormat.DECIMAL } } },
      headers: { default: runningHeader }, footers: { default: footer("PAGE \\* arabic \\* MERGEFORMAT") },
      children: body,
    },
  ],
});

Packer.toBuffer(doc).then((buf) => {
  fs.writeFileSync(OUT, buf);
  console.log(`written: ${OUT} (${buf.length} bytes)`);
});
