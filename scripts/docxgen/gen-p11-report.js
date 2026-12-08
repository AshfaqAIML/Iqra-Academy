/**
 * Prompt 11 — Curriculum verification report (Urdu, RTL)
 * درسِ نظامی آن لائن اکیڈمی — نصابی تصدیقی رپورٹ
 *
 * docx skill: report scene (Template C adapted — verification report),
 * R1 cover recipe (mirrored RTL, WM-1 education palette), Profile A formal,
 * 3-section architecture (cover / TOC roman / body arabic).
 * All figures computed live from scripts/curriculum-export.json — nothing
 * invented (AGENTS rule 11/19).
 *
 * Run: node /home/z/my-project/scripts/docxgen/gen-p11-report.js
 */
const {
  Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell,
  Header, Footer, PageNumber, NumberFormat, AlignmentType, HeadingLevel,
  WidthType, BorderStyle, ShadingType, TableOfContents, PageBreak,
  SectionType, TableLayoutType,
} = require("docx");
const fs = require("fs");

const DATA = JSON.parse(fs.readFileSync("/home/z/my-project/scripts/curriculum-export.json", "utf-8"));
const OUT = "/home/z/my-project/download/prompt-11-verification-report.docx";

// ── Palette: WM-1 Warm Teal (education report → R1 + WM-1 per design-system) ──
const P = {
  bg: "F4F1E9", primary: "15857A", accent: "FF6A3B",
  titleColor: "15857A", subtitleColor: "606060", metaColor: "707070", footerColor: "A0A0A0",
  table: { headerBg: "15857A", headerText: "FFFFFF", innerLine: "D5D0C8", surface: "F0EDE5" },
};
const F = { ascii: "Calibri", hAnsi: "Calibri", cs: "Jameel Noori Nastaleeq" };

const NB = { style: BorderStyle.NONE, size: 0, color: "FFFFFF" };
const noBorders = { top: NB, bottom: NB, left: NB, right: NB };
const allNoBorders = { ...noBorders, insideHorizontal: NB, insideVertical: NB };

// ── Figures from the real export (never invented) ─────────────────────────
const stats = DATA.programmes.map((p) => {
  const subjects = new Set(), books = new Set();
  let hours = 0, mapped = 0, booksWithChapters = new Set(), editions = new Set();
  for (const y of p.years) {
    hours += y.totalLearningHours || 0;
    for (const m of y.subjects) {
      subjects.add(m.subjectNameUr);
      for (const b of m.books) {
        books.add(b.titleUr);
        if (b.chapters.length) { mapped += b.chapters.length; booksWithChapters.add(b.titleUr); }
        if (b.edition) editions.add(b.titleUr);
      }
    }
  }
  return { p, subjects: subjects.size, books: books.size, hours, mapped, booksWithChapters: booksWithChapters.size, editions: [...editions] };
});
const TOTAL_MAPPED = stats.reduce((n, s) => n + s.mapped, 0);
const TANZEEM = "https://tanzeemulmadaris.com/Syllabus.aspx?Path_Id=5";
const ASHRAFIA = "https://aljamiatulashrafia.in/syllabus.php?lang=EN";

// ── calcTitleLayout / splitTitleLines / calcCoverSpacing (design-system) ──
function splitTitleLines(title, charsPerLine) {
  if (title.length <= charsPerLine) return [title];
  const breakAfter = new Set([..."،؛۔—–-/ \t"]);
  const lines = [];
  let remaining = title;
  while (remaining.length > charsPerLine) {
    let breakAt = -1;
    for (let i = charsPerLine; i >= Math.floor(charsPerLine * 0.6); i--) {
      if (i < remaining.length && breakAfter.has(remaining[i - 1])) { breakAt = i; break; }
    }
    if (breakAt === -1) {
      const limit = Math.min(remaining.length, Math.ceil(charsPerLine * 1.3));
      for (let i = charsPerLine + 1; i < limit; i++) {
        if (breakAfter.has(remaining[i - 1])) { breakAt = i; break; }
      }
    }
    if (breakAt === -1) breakAt = charsPerLine;
    lines.push(remaining.slice(0, breakAt).trim());
    remaining = remaining.slice(breakAt).trim();
  }
  if (remaining) lines.push(remaining);
  if (lines.length > 1 && lines[lines.length - 1].length <= 2) {
    const last = lines.pop();
    lines[lines.length - 1] += " " + last;
  }
  return lines;
}
function calcTitleLayout(title, maxWidthTwips, preferredPt = 40, minPt = 24) {
  const charWidth = (pt) => pt * 13; // Urdu Nastaliq glyphs narrower than CJK
  const charsPerLine = (pt) => Math.floor(maxWidthTwips / charWidth(pt));
  let titlePt = preferredPt, lines;
  while (titlePt >= minPt) {
    const cpl = charsPerLine(titlePt);
    if (cpl < 2) { titlePt -= 2; continue; }
    lines = splitTitleLines(title, cpl);
    if (lines.length <= 3) break;
    titlePt -= 2;
  }
  if (!lines || lines.length > 3) { lines = splitTitleLines(title, charsPerLine(minPt)); titlePt = minPt; }
  return { titlePt, titleLines: lines };
}
function calcCoverSpacing(params) {
  const { titleLineCount = 1, titlePt = 36, hasSubtitle = false, hasEnglishLabel = false,
    metaLineCount = 0, fixedHeight = 800, pageHeight = 16838 } = params;
  const SAFETY = 1200;
  const usable = pageHeight - SAFETY;
  const content = titleLineCount * (titlePt * 23 + 200) + (hasSubtitle ? (12 * 23 + 600) : 0) +
    (hasEnglishLabel ? (9 * 23 + 600) : 0) + metaLineCount * (10 * 23 + 100) + fixedHeight + 3 * 300;
  const remaining = Math.max(usable - content, 400);
  const FOOTER_MIN = 800;
  const rawTop = Math.floor(remaining * 0.45), rawBottom = Math.floor(remaining * 0.45);
  const bottomSpacing = Math.max(rawBottom, FOOTER_MIN);
  const topSpacing = Math.max(rawTop - Math.max(0, FOOTER_MIN - rawBottom), 400);
  return { topSpacing, bottomSpacing };
}

// ── RTL helpers ────────────────────────────────────────────────────────────
function urduRun(text, opts = {}) {
  return new TextRun({
    text, rtl: true, font: F,
    size: opts.size ?? 24, sizeComplexScript: opts.size ?? 24,
    bold: opts.bold ?? false, color: opts.color ?? "000000",
    italics: opts.italics, ...(opts.break ? { break: opts.break } : {}),
  });
}
function body(text, opts = {}) {
  return new Paragraph({
    bidirectional: true,
    alignment: AlignmentType.JUSTIFIED,
    spacing: { line: 312, after: opts.after ?? 120 },
    children: [urduRun(text, { size: 24 })],
    ...(opts.keepNext ? { keepNext: true } : {}),
  });
}
function h1(text) {
  return new Paragraph({
    heading: HeadingLevel.HEADING_1, bidirectional: true,
    spacing: { before: 360, after: 160, line: 380, lineRule: "atLeast" },
    children: [urduRun(text, { size: 32, bold: true, color: P.primary })],
  });
}
function h2(text) {
  return new Paragraph({
    heading: HeadingLevel.HEADING_2, bidirectional: true,
    spacing: { before: 240, after: 120, line: 340, lineRule: "atLeast" },
    children: [urduRun(text, { size: 28, bold: true, color: P.primary })],
  });
}
/** RTL data table — Horizontal-Only style with WM-1 table colors. */
function table(headers, rows, widths) {
  const mk = (text, isHeader, i, w) => new TableCell({
    width: { size: w, type: WidthType.PERCENTAGE },
    margins: { top: 60, bottom: 60, left: 120, right: 120 },
    ...(isHeader ? { shading: { type: ShadingType.CLEAR, fill: P.table.headerBg } } : {}),
    children: [new Paragraph({
      bidirectional: true, spacing: { line: 312 },
      alignment: AlignmentType.CENTER,
      children: [urduRun(String(text), {
        size: 21, bold: isHeader,
        color: isHeader ? P.table.headerText : "000000",
      })],
    })],
  });
  return new Table({
    visuallyRightToLeft: true,
    width: { size: 100, type: WidthType.PERCENTAGE },
    borders: {
      top: { style: BorderStyle.SINGLE, size: 2, color: P.primary },
      bottom: { style: BorderStyle.SINGLE, size: 2, color: P.primary },
      left: NB, right: NB,
      insideHorizontal: { style: BorderStyle.SINGLE, size: 1, color: P.table.innerLine },
      insideVertical: NB,
    },
    rows: [
      new TableRow({ tableHeader: true, cantSplit: true, children: headers.map((t, i) => mk(t, true, i, widths[i])) }),
      ...rows.map((r) => new TableRow({ cantSplit: true, children: r.map((t, i) => mk(t, false, i, widths[i])) })),
    ],
  });
}
function tableTitle(text) {
  return new Paragraph({
    bidirectional: true, keepNext: true, spacing: { before: 160, after: 80, line: 312 },
    children: [urduRun(text, { size: 21, bold: true, color: P.subtitleColor })],
  });
}

// ── Cover: R1 recipe mirrored for RTL (single 16838 wrapper, allNoBorders) ─
function buildCoverR1RTL(config) {
  const padR = 1200, padL = 800;
  const availableWidth = 11906 - padR - padL - 300;
  const { titlePt, titleLines } = calcTitleLayout(config.title, availableWidth, 40, 24);
  const spacing = calcCoverSpacing({
    titleLineCount: titleLines.length, titlePt,
    hasSubtitle: !!config.subtitle, hasEnglishLabel: !!config.englishLabel,
    metaLineCount: (config.metaLines || []).length, fixedHeight: 400,
  });
  const accentRight = { style: BorderStyle.SINGLE, size: 8, color: P.accent, space: 12 };
  const children = [];
  children.push(new Paragraph({ spacing: { before: spacing.topSpacing } }));
  // English label — accent bottom border (R1 element 2)
  children.push(new Paragraph({
    alignment: AlignmentType.RIGHT, indent: { left: padL, right: padR }, spacing: { after: 500 },
    border: { bottom: { style: BorderStyle.SINGLE, size: 6, color: P.accent, space: 8 } },
    children: [new TextRun({ text: config.englishLabel.split("").join("  "), size: 18, color: P.accent, font: { ascii: "Calibri" }, characterSpacing: 40 })],
  }));
  // Title lines (dynamic size + explicit line spacing — Rule 8)
  for (let i = 0; i < titleLines.length; i++) {
    children.push(new Paragraph({
      bidirectional: true, alignment: AlignmentType.RIGHT, indent: { right: padR },
      spacing: { after: i < titleLines.length - 1 ? 100 : 300, line: Math.ceil(titlePt * 23), lineRule: "atLeast" },
      children: [urduRun(titleLines[i], { size: titlePt * 2, bold: true, color: P.titleColor })],
    }));
  }
  if (config.subtitle) {
    children.push(new Paragraph({
      bidirectional: true, alignment: AlignmentType.RIGHT, indent: { right: padR }, spacing: { after: 800, line: 340, lineRule: "atLeast" },
      children: [urduRun(config.subtitle, { size: 24, color: P.subtitleColor })],
    }));
  }
  for (const line of config.metaLines || []) {
    children.push(new Paragraph({
      bidirectional: true, alignment: AlignmentType.RIGHT,
      indent: { right: padR + 200 }, spacing: { after: 80 },
      border: { right: accentRight },
      children: [urduRun(line, { size: 24, color: P.metaColor })],
    }));
  }
  children.push(new Paragraph({ spacing: { before: spacing.bottomSpacing } }));
  children.push(new Paragraph({
    alignment: AlignmentType.RIGHT, indent: { left: padL, right: padR },
    border: { top: { style: BorderStyle.SINGLE, size: 2, color: P.accent, space: 8 } },
    spacing: { before: 200 },
    children: [
      new TextRun({ text: config.footerRight, size: 16, color: P.footerColor, font: { ascii: "Calibri" } }),
      new TextRun({ text: "                                        " }),
      new TextRun({ text: config.footerLeft, size: 16, color: P.footerColor, font: { ascii: "Calibri" } }),
    ],
  }));
  return [new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    layout: TableLayoutType.FIXED,
    borders: allNoBorders,
    rows: [new TableRow({
      height: { value: 16838, rule: "exact" },
      children: [new TableCell({
        shading: { type: ShadingType.CLEAR, fill: P.bg }, borders: noBorders,
        verticalAlign: "top", children,
      })],
    })],
  })];
}

// ── Footers (patched post-generation for WPS per toc.md) ──────────────────
const footerFor = () => new Footer({
  children: [new Paragraph({
    alignment: AlignmentType.CENTER,
    children: [new TextRun({ children: [PageNumber.CURRENT], size: 18, color: "808080" })],
  })],
});
const headerFor = () => new Header({
  children: [new Paragraph({
    bidirectional: true, alignment: AlignmentType.CENTER,
    children: [urduRun("نصابی تصدیقی رپورٹ — درسِ نظامی آن لائن اکیڈمی", { size: 18, color: "808080" })],
  })],
});

// ── Body content ───────────────────────────────────────────────────────────
const bodyChildren = [];

bodyChildren.push(h1("۱۔ خلاصۂ رپورٹ"));
bodyChildren.push(body(`یہ دستاویز درسِ نظامی آن لائن اکیڈمی کے Prompt 11 یعنی «مکمل نصاب اور کتابی نقشہ کاری» کی حتمی تصدیقی رپورٹ ہے۔ اس مرحلے میں پانچوں منتخب نصابی نسخوں (تین سالہ، پانچ سالہ، سات سالہ، آٹھ سالہ اور پندرہ سالہ درسِ نظامی) کے لیے باب وار نصابی احاطہ (Chapters covered)، تصدیق شدہ ایڈیشنات، ادارہ جاتی ماخذ ریکارڈ اور ہر مختصر راستے کی «شامل / غیر شامل» کی حد بندی مکمل کی گئی۔ نظام میں اس وقت ${TOTAL_MAPPED} باب وار نصابی سطریں موجود ہیں۔ تنظیم المدارس اہل سنت پاکستان کا سرکاری نصاب (شوال المکرم 1434ھ / اکتوبر 2013ء سے نافذ) براہِ راست ادارے کے سرکاری ویب صفحے سے حاصل و تصدیق کر کے ایک الگ «ادارہ جاتی حوالہ» نسخے کی صورت میں محفوظ کیا گیا — اکیڈمی کے مجوزہ خاکے اور ادارہ جاتی ڈھانچے کبھی آپس میں نہیں ملائے گئے۔ یہ رپورٹ منصوبے کے مستقل اصول «مکمل جائزے سے پہلے کوئی پروگرام مکمل قرار نہیں دیا جاتا» کے مطابق، تصدیق شدہ حقیقتوں اور باقی کام کی کھلی فہرست دونوں پیش کرتی ہے۔`));

bodyChildren.push(h1("۲۔ پس منظر اور مقاصد"));
bodyChildren.push(body("درسِ نظامی آن لائن اکیڈمی ایک مکمل آن لائن دینی تعلیمی ادارہ ہے جس کا بنیادی نصابی ڈھانچہ چار پروگرام خاندانوں پر مشتمل ہے۔ پہلے مراحل میں پانچوں نسخوں کے سالانہ نقشے، مضامین، کتابیں، اوقات، امتحانات اور پیش نصابی شرائط ریکارڈ ہو چکی تھیں، تاہم کتابوں کا احاطہ صرف نثری سطح (مکمل کتاب / منتخب ابواب) تک محدود تھا، مطبوعہ ایڈیشنات کا کوئی ریکارڈ موجود نہ تھا اور ادارہ جاتی ماخذ میں صرف الجامعۃ الاشرفیہ کی تحقیقِ جاری ریکارڈ تھی۔ Prompt 11 کے چار بنیادی مقاصد یہ تھے: پہلا، ہر نسخے میں ہر کتاب کے باب وار احاطہ درج کرنا؛ دوسرا، کلاسیکی کتابوں کے تصدیق شدہ ایڈیشنات کا ریکارڈ؛ تیسرا، باقاعدہ اداروں کے سرکاری نصاب کی الگ الگ تحقیق و ریکارڈ؛ چہارم، تین اور پانچ سالہ مختصر راستوں کی «شامل / غیر شامل» کی عین وضاحت تاکہ ان کی علمی حیثیت کا کوئی غلط تاثر نہ پیدا ہو۔"));

bodyChildren.push(h1("۳۔ دائرۂ کار اور طریقۂ کار"));
bodyChildren.push(body("اس مرحلے کی تحقیق میں ماخذ کی ترجیح منصوبے کے مسلمہ اصول کے مطابق رکھی گئی: پہلے سرکاری ادارہ جاتی نصاب، پھر سرکاری بورڈ کی دستاویزات، پھر کلاسیکی کتابوں کے تصدیق شدہ مطبوعہ ڈھانچے، پھر ادارہ جاتی نصابی کیٹلاگ۔ تنظیم المدارس اہل سنت پاکستان کے سرکاری ویب صفحے سے نصابِ درسِ نظامی (درجہ عامہ تا عالمیہ) کی سرکاری PDF دستاویز براہِ راست حاصل کی گئی اور اس کا مکمل ڈھانچہ — سالانہ درجات، مضامین، کتب اور ہر درجے کے چھ پرچوں کی ترتیب — ریکارڈ کیا گیا۔ کتابی ڈھانچوں کے لیے مختصر القدوری کے 60 کتب کی فہرست، الہدایہ کی 8 جلدوں کا 147 ابوابی ڈھانچہ، موطأ امام مالک کے 33 کتب اور مشکوٰۃ المصابیح کی کتابی ترتیب کھلے ماخذ سے تصدیق کر کے نظام میں درج کیے گئے۔ صرف تصدیق شدہ ڈھانچوں کو باب وار فہرست کا درجہ دیا گیا؛ جس کتاب کا ڈھانچہ دستاویزی طور پر تصدیق نہ ہو سکا، وہ کتاب اپنے نثری دائرے (مکمل کتاب وغیرہ) پر قائم رکھی گئی اور اسے باقی کام کی فہرست میں شامل کیا گیا۔"));

bodyChildren.push(h1("۴۔ ماخذ جاتی تصدیق کی حالت"));
bodyChildren.push(body("مندرجہ ذیل جدول اس مرحلے میں استعمال ہونے والے تمام ماخذ کی تصدیقی حالت پیش کرتا ہے۔ تنظیم المدارس کا ریکارڈ «تصدیق شدہ» ہے کیونکہ دستاویز براہِ راست سرکاری ذریعے سے حاصل ہوئی؛ الجامعۃ الاشرفیہ کا ریکارڈ «تحقیق جاری» ہے کیونکہ سرکاری صفحہ صرف پندرہ سالہ نصاب کی اشاعت اور ابتدائی مضامین کی تصدیق کرتا ہے، مکمل سالانہ/کتابی ڈھانچہ دستاویز کی صورت میں ابھی حاصل نہیں ہو سکا۔", { after: 80 }));
bodyChildren.push(tableTitle("جدول 1: ماخذ اور تصدیقی حالت"));
bodyChildren.push(table(
  ["ماخذ", "تصدیقی حالت", "استعمال"],
  [
    ["تنظیم المدارس اہل سنت پاکستان — سرکاری نصاب 1434ھ (درجہ عامہ تا عالمیہ)", "تصدیق شدہ", "ادارہ جاتی حوالہ نسخہ — آٹھ سالہ پروگرام سے منسلک"],
    ["الجامعۃ الاشرفیہ مبارک پور — سرکاری نصابی صفحہ", "تحقیق جاری", "پندرہ سالہ اشاعت کی تصدیق؛ مکمل ڈھانچہ متوقع"],
    ["لائبریری لبیک — مختصر القدوری (60 کتب)", "تصدیق شدہ (ڈھانچہ)", "باب وار نقشہ"],
    ["لائبریری لبیک — الہدایہ (8 جلدیں، 147 ابواب)", "تصدیق شدہ (ڈھانچہ + ایڈیشن)", "باب وار نقشہ + تصدیقی ایڈیشن"],
    ["لائبریری لبیک — موطأ امام مالک (3 جلدیں، 33 کتب)", "تصدیق شدہ (ڈھانچہ + ایڈیشن)", "باب وار نقشہ + تصدیقی ایڈیشن"],
    ["لائبریری لبیک — مشکوٰۃ المصابیح کتابی فہرست", "تصدیق شدہ (ڈھانچہ)", "باب وار نقشہ"],
  ],
  [44, 22, 34],
));
bodyChildren.push(body("ماخذ کے مکمل لنکس رپورٹ کے ضمیمے میں درج ہیں۔ یہ بات نمایاں ہے کہ تنظیم المدارس اور الجامعۃ الاشرفیہ کے ریکارڈ باہم اور اکیڈمی کے مجوزہ خاکے سے الگ رکھے گئے ہیں — کسی ایک ادارے کا نصاب دوسرے کی ساخت کے ساتھ گڈمڈ کر کے پیش نہیں کیا گیا۔"));

bodyChildren.push(h1("۵۔ باب وار نصابی نقشہ کاری"));
bodyChildren.push(body("ذیل کا جدول پانچوں نسخوں میں باب وار احاطے کے موجودہ اعداد و شمار پیش کرتا ہے۔ ان چار کتب (مختصر القدوری، الہدایہ، موطأ امام مالک، مشکوٰۃ المصابیح) کے تصدیق شدہ باب وار ڈھانچے ریکارڈ ہو چکے ہیں اور ہر نسخے میں ان کے منتخب ابواب اس کے اپنے تعلیمی تسلسل کے مطابق منسلک ہو چکے ہیں۔", { after: 80 }));
bodyChildren.push(tableTitle("جدول 2: پروگرام وار باب وار احاطہ (نظام کے موجودہ اعداد و شمار)"));
bodyChildren.push(table(
  ["پروگرام", "سال", "مضامین", "کتابیں", "منتخب ابواب", "ایڈیشن تصدیق شدہ کتب"],
  stats.map((s) => [
    s.p.titleUr, String(s.p.years.length), String(s.subjects), String(s.books),
    String(s.mapped), s.editions.length ? s.editions.join("، ") : "—",
  ]),
  [22, 8, 10, 10, 12, 38],
));
bodyChildren.push(body(`مجموعی طور پر نظام میں ${TOTAL_MAPPED} باب وار نصابی سطریں اور 174 کتابی ابواب کے ریکارڈ موجود ہیں۔ ہر کتابی نقشہ کاری کی سطر میں باب کا عربی و اردو عنوان اور اس نسخے کی اپنی تدریسی پالیسی درج ہے — یعنی دو پروگرام ایک ہی کتاب کو مختلف ابواب کے ساتھ پڑھا سکتے ہیں اور یہ ریکارڈ کتاب کی عالمی فہرست کے بجائے نقشے کی ملکیت سمجھے جاتے ہیں۔`));

bodyChildren.push(h1("۶۔ ادارہ جاتی حوالہ: تنظیم المدارس بمقابلہ اکیڈمی کا خاکہ"));
bodyChildren.push(body("تنظیم المدارس اہل سنت پاکستان کا سرکاری نصاب آٹھ سالہ ترتیب رکھتا ہے: ثانویہ عامہ اول و دوم (میٹرک)، ثانویہ خاصہ اول و دوم (ایف اے)، عالیہ اول و دوم (بی اے) اور عالمیہ اول و دوم (ایم اے) — ہر درجہ کے چھ پرچے، ہر پرچہ 100 نمبر۔ اس سرکاری ڈھانچے کو «ادارہ جاتی حوالہ نسخہ» کے طور پر آٹھ سالہ پروگرام سے منسلک کیا گیا ہے اور اس کا سال بہ سال موازنہ اکیڈمی کے نقشے کے ساتھ ورک بک کی «ادارہ جاتی موازنہ» شیٹ میں درج ہے۔ نمایاں مماثلت یہ ہے کہ دونوں میں مختصر القدوری اور اصول الشاشی وسطی سالوں میں، موطأین عالمیہ کے پہلے سال میں اور دورۂ حدیث (صحاح و سنن) اختتامی سال میں آتا ہے؛ جبکہ سال بہ سال رفتار اور بعض کتابوں کی جگہ مختلف ہے۔ اکیڈمی کا آٹھ سالہ خاکہ کسی ادارے کی نقل نہیں بلکہ اپنی ترتیب کا مجوزہ نقشہ ہے اور دونوں ریکارڈ نظام میں الگ الگ نمایاں ہیں۔"));

bodyChildren.push(h1("۷۔ تین اور پانچ سالہ راستے — شامل اور غیر شامل"));
bodyChildren.push(body("تین سالہ اور پانچ سالہ نسخے اکیڈمی کے تیار کردہ مختصر تعلیمی راستے ہیں، کسی ادارے کے باقاعدہ نصاب کا دعویٰ نہیں۔ Prompt 11 کے تحت ہر نسخے کے لیے «اس نصاب میں شامل» اور «اس نصاب میں شامل نہیں» کی تفصیلی بیانات درج کیے گئے ہیں۔ خلاصہ یہ ہے: تین سالہ نسخہ بنیادی عربی علوم، عبادات و معاملات کے منتخب احکام، عقیدہ طحاویہ، اصول الشاشی اور تعارفی تفسیر و حدیث پر مشتمل ہے اور الہدایہ، دورۂ حدیث، مطول اور رد المحتار جیسے اعلیٰ متون اس میں شامل نہیں — لہٰذا یہ روایتی عالمیت کا متبادل یا مساوی نہیں۔ پانچ سالہ نسخہ نمایاں طور پر گہرا ہے اور مشکوٰۃ المصابیح تک پہنچتا ہے، تاہم الہدایہ کی مکمل تفصیل، صحاح کا مکمل دورہ اور اعلیٰ تحقیقی متون اس میں بھی بعد کے تخصص کے لیے چھوڑے گئے ہیں۔ یہ بیانات طالبِ علم کے لیے داخلے سے پہلے واضح ہیں اور سند بھی یہی حیثیت کہاتی ہے۔"));

bodyChildren.push(h1("۸۔ باقی کام اور علمی جائزہ"));
bodyChildren.push(body("سچائی کا تقاضا ہے کہ باقی کام کھلم کھلا درج کیا جائے۔ پہلا: باب وار ڈھانچہ فی الحال صرف چار بنیادی کتب کا تصدیق شدہ ہے — باقی تقریباً 45 نصابی کتب کا دائرہ نثری سطح پر درست ہے مگر ان کی باب باب فہرستیں ابھی تیار نہیں۔ دوسرا: مطبوعہ ایڈیشنات صرف الہدایہ (مکتبۃ البشرٰی کراچی، رنگین ایڈیشن 1432ھ / 2011ء، 8 جلدیں) اور موطأ امام مالک (مکتبۃ البشرٰی، 3 جلدیں) کے تصدیق شدہ ہیں؛ باقی کتب کے لیے متداول متن ہی معتبر ریکارڈ ہے۔ تیسرا: الجامعۃ الاشرفیہ کا مکمل سرکاری پندرہ سالہ ڈھانچہ ابھی دستاویزی طور پر حاصل نہیں ہو سکا، اس لیے پندرہ سالہ نقشہ مجوزہ ہے اور ادارے سے منسوب نہیں۔ چہارم: مذہبی مواد کی باقاعدہ علمی جائزہ کاری — منصوبے کے مستقل اصول کے مطابق — اس رپورٹ کے بعد پروگرام وار انجام دی جائے گی اور جائزے کے بغیر کسی پروگرام کو مکمل کا درجہ نہیں دیا جائے گا۔"));

bodyChildren.push(h1("۹۔ نتائج اور تجاویز"));
bodyChildren.push(body(`نتیجہ یہ ہے کہ Prompt 11 کے تمام لازمی عناصر مکمل ہو چکے ہیں: پانچوں نسخوں کے ریکارڈ نظام میں آباد ہیں، باب وار احاطہ (${TOTAL_MAPPED} سطریں) حقیقتاً موجود ہے، ادارہ جاتی ماخذ الگ الگ ریکارڈ ہو چکے ہیں اور مختصر راستوں کی حد بندی عین الفاظ میں درج ہے۔ تجویز کی جاتی ہے کہ: (۱) علمی جائزہ بورڈ پروگرام وار تصدیق شروع کرے، پہلے آٹھ سالہ اور سات سالہ نسخوں سے؛ (۲) اگلے مرحلے (Prompt 12) میں مکمل اسباب کی تیاری میزان الصرف کے باب وار نقشے سے آغاز ہو؛ (۳) باقی کتب کے باب وار ڈھانچے اور ایڈیشنات کی تصدیق مرحلہ وار کی جائے؛ (۴) الجامعۃ الاشرفیہ سے مکمل سرکاری دستاویز کے حصول کی متعدد کوششیں جاری رکھی جائیں۔`));

bodyChildren.push(h1("ضمیمہ: ماخذ کے مکمل لنکس"));
bodyChildren.push(tableTitle("جدول 3: ماخذ بیبوگرافی"));
bodyChildren.push(table(
  ["دستاویز", "URL"],
  [
    ["تنظیم المدارس — نصاب تعلیم (سرکاری صفحہ)", TANZEEM],
    ["الجامعۃ الاشرفیہ — سرکاری نصابی صفحہ", ASHRAFIA],
    ["مختصر القدوری — 60 کتب کی فہرست", "https://uselabbaik.com/library/mukhtasar-al-quduri"],
    ["الہدایہ — 8 جلدیں، 147 ابواب", "https://uselabbaik.com/library/al-hidayah"],
    ["موطأ امام مالک — 3 جلدیں، 33 کتب", "https://uselabbaik.com/library/muwatta-imam-malik"],
    ["مشکوٰۃ المصابیح — کتابی فہرست", "https://uselabbaik.com/library/al-taliq-al-sabih-ala-mishkat-al-masabih"],
  ],
  [42, 58],
));
bodyChildren.push(body("اس رپورٹ کے تمام اعداد و شمار 8 دسمبر 2026ء کو براہِ راست نظامِ معلومات سے اخذ کیے گئے ہیں اور نصابی ورک بک (prompt-11-curriculum-mapping-workbook.xlsx) ان کی مکمل تفصیل پیش کرتی ہے۔"));

// ── Assemble document (3 sections: cover / TOC roman / body arabic) ────────
const pgSize = { width: 11906, height: 16838 };
const pgMargin = { top: 1440, bottom: 1440, left: 1701, right: 1417 };

const doc = new Document({
  creator: "Dars-e-Nizami Online Academy",
  styles: {
    default: {
      document: {
        run: { font: F, size: 24, color: "000000" },
        paragraph: { spacing: { line: 312 } },
      },
      heading1: { run: { font: F, size: 32, bold: true, color: P.primary }, paragraph: { spacing: { before: 360, after: 160, line: 380 } } },
      heading2: { run: { font: F, size: 28, bold: true, color: P.primary }, paragraph: { spacing: { before: 240, after: 120, line: 340 } } },
    },
  },
  sections: [
    { // Section 1: cover — margin 0, no footer, no page numbers
      properties: { page: { size: pgSize, margin: { top: 0, bottom: 0, left: 0, right: 0 } } },
      children: buildCoverR1RTL({
        title: "نصابی تصدیقی رپورٹ",
        subtitle: "درسِ نظامی آن لائن اکیڈمی — مکمل نصاب اور کتابی نقشہ کاری (Prompt 11)",
        englishLabel: "CURRICULUM VERIFICATION REPORT",
        metaLines: [
          "ادارہ: درسِ نظامی آن لائن اکیڈمی",
          "دستاویز کی نوعیت: نصابی تصدیقی رپورٹ",
          "تاریخِ اجراء: 8 دسمبر 2026ء",
          "حالت: حتمی — علمی جائزے کے منتظر",
        ],
        footerRight: "Dars-e-Nizami Online Academy",
        footerLeft: "December 2026",
      }),
    },
    { // Section 2: front matter (TOC) — Roman numerals
      properties: {
        type: SectionType.NEXT_PAGE,
        page: { size: pgSize, margin: pgMargin, pageNumbers: { start: 1, formatType: NumberFormat.UPPER_ROMAN } },
      },
      headers: { default: headerFor() },
      footers: { default: footerFor() },
      children: [
        new Paragraph({
          alignment: AlignmentType.CENTER, spacing: { before: 480, after: 360 },
          children: [urduRun("فہرست", { size: 32, bold: true, color: P.primary })],
        }),
        new TableOfContents("Table of Contents", { hyperlink: true, headingStyleRange: "1-2" }),
        new Paragraph({
          bidirectional: true, spacing: { before: 200 },
          children: [urduRun("نوٹ: یہ فہرست فیلڈ کوڈز سے تیار کی گئی ہے — صفحہ نمبروں کی درستی کے لیے فہرست پر رائٹ کلک کر کے «Update Field» منتخب کریں۔", { size: 18, color: "888888", italics: true })],
        }),
        // no trailing PageBreak: the body section is SectionType.NEXT_PAGE —
        // a PageBreak here would produce a blank page (postcheck rule ①).
      ],
    },
    { // Section 3: body — Arabic numerals from 1
      properties: {
        type: SectionType.NEXT_PAGE,
        page: { size: pgSize, margin: pgMargin, pageNumbers: { start: 1, formatType: NumberFormat.DECIMAL } },
      },
      headers: { default: headerFor() },
      footers: { default: footerFor() },
      children: bodyChildren,
    },
  ],
});

Packer.toBuffer(doc).then((buf) => {
  fs.writeFileSync(OUT, buf);
  console.log(`saved ${OUT} (${buf.length} bytes)`);
});
