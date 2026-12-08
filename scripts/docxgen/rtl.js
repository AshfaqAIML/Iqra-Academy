/**
 * rtl.js — shared RTL (Urdu) docx building blocks for the Release-1 syllabus
 * documents. Urdu = primary (Nastaliq), Arabic terms inline, English labels
 * supplementary. All paragraphs bidirectional; tables visually RTL.
 *
 * Fonts: "Jameel Noori Nastaleeq" is declared in the .docx (the standard
 * Urdu print font). The sandbox render maps it to Noto Nastaliq Urdu via
 * scripts/fonts/fonts.conf so PDF output is correct too.
 */
const {
  Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell,
  PageBreak, Header, Footer, SimpleField, AlignmentType, HeadingLevel,
  WidthType, BorderStyle, ShadingType, SectionType, NumberFormat,
  TableOfContents, TableLayoutType,
} = require("docx");

// ── WM-1 Warm Teal (education palette) ──────────────────────────────────
const PAL = {
  bg: "F4F1E9", primary: "15857A", accent: "FF6A3B",
  titleColor: "15857A", subtitleColor: "5A5A52", metaColor: "6A6A60", footerColor: "9A9A90",
  table: { headerBg: "15857A", headerText: "FFFFFF", accentLine: "15857A", innerLine: "D5D0C8", surface: "F0EDE5" },
};

const URDU = "Jameel Noori Nastaleeq";
const LATIN = "Calibri";
const FONT = { ascii: LATIN, hAnsi: LATIN, cs: URDU, eastAsia: URDU };

// Nastaliq needs deeper line spacing than CJK — 1.3x clips descenders.
const LINE = { line: 440, lineRule: "atLeast" };

const NB = { style: BorderStyle.NONE, size: 0, color: "FFFFFF" };
const noBorders = { top: NB, bottom: NB, left: NB, right: NB };
const allNoBorders = { ...noBorders, insideHorizontal: NB, insideVertical: NB };

/** Urdu/complex-script text run (rightToLeft so Word uses the cs font/size). */
function r(text, opts = {}) {
  return new TextRun({
    text,
    rightToLeft: true,
    font: FONT,
    size: opts.size ?? 26,
    sizeComplexScript: opts.size ?? 26,
    bold: opts.bold ?? false,
    boldComplexScript: opts.bold ?? false,
    color: opts.color ?? "2A2A24",
    italics: opts.italics ?? false,
  });
}

/** Latin/English run (LTR, kept inside RTL paragraphs as needed). */
function en(text, opts = {}) {
  return new TextRun({
    text,
    font: { ascii: LATIN, hAnsi: LATIN, cs: LATIN },
    size: opts.size ?? 22,
    sizeComplexScript: opts.size ?? 22,
    bold: opts.bold ?? false,
    color: opts.color ?? "5A5A52",
    italics: opts.italics ?? false,
  });
}

/** Body paragraph — RTL, justified. children may be TextRuns or a string. */
function p(content, opts = {}) {
  const children = typeof content === "string" ? [r(content, opts.run)] : content;
  return new Paragraph({
    bidirectional: true,
    alignment: opts.align ?? AlignmentType.JUSTIFIED,
    spacing: { ...LINE, before: opts.before ?? 0, after: opts.after ?? 140 },
    keepNext: opts.keepNext ?? false,
    children,
  });
}

/** Headings (H1/H2/H3) — RTL, Nastaliq, teal. */
function h1(text, en2) {
  const children = [r(text, { size: 34, bold: true, color: PAL.primary })];
  if (en2) children.push(new TextRun({ text: "   ", size: 20 }), en(en2, { size: 20, color: "8A8A80" }));
  return new Paragraph({
    heading: HeadingLevel.HEADING_1, bidirectional: true, alignment: AlignmentType.START,
    spacing: { before: 420, after: 200, line: 560, lineRule: "atLeast" },
    children,
  });
}
function h2(text, en2) {
  const children = [r(text, { size: 30, bold: true, color: PAL.primary })];
  if (en2) children.push(new TextRun({ text: "   ", size: 18 }), en(en2, { size: 18, color: "8A8A80" }));
  return new Paragraph({
    heading: HeadingLevel.HEADING_2, bidirectional: true, alignment: AlignmentType.START,
    spacing: { before: 320, after: 160, line: 500, lineRule: "atLeast" },
    children,
  });
}
function h3(text) {
  return new Paragraph({
    heading: HeadingLevel.HEADING_3, bidirectional: true, alignment: AlignmentType.START,
    spacing: { before: 240, after: 120, line: 460, lineRule: "atLeast" },
    children: [r(text, { size: 27, bold: true, color: "24413C" })],
  });
}

/** Numbered Urdu list item (manual numbering — never Word list numbering). */
function li(text, n, opts = {}) {
  return p([r(`${n}۔ `, { bold: true, color: PAL.primary, size: opts.size ?? 26 }), ...(typeof text === "string" ? [r(text, { size: opts.size ?? 26 })] : text)],
    { align: AlignmentType.START, after: opts.after ?? 90 });
}

/** RTL data table. headers: string[]; rows: (string | TextRun[])[][]. */
function dataTable(headers, rows, widths, opts = {}) {
  const cellPara = (content, isHeader, rowIdx) =>
    new Paragraph({
      bidirectional: true,
      alignment: opts.align ?? AlignmentType.START,
      spacing: { line: 380, lineRule: "atLeast", before: 20, after: 20 },
      children: typeof content === "string"
        ? [r(content, { size: isHeader ? 24 : 23, bold: isHeader, color: isHeader ? PAL.table.headerText : "2A2A24" })]
        : content,
    });
  return new Table({
    visuallyRightToLeft: true,
    width: { size: 100, type: WidthType.PERCENTAGE },
    layout: TableLayoutType.FIXED,
    borders: {
      top: { style: BorderStyle.SINGLE, size: 4, color: PAL.table.accentLine },
      bottom: { style: BorderStyle.SINGLE, size: 4, color: PAL.table.accentLine },
      left: NB, right: NB,
      insideHorizontal: { style: BorderStyle.SINGLE, size: 2, color: PAL.table.innerLine },
      insideVertical: NB,
    },
    rows: [
      new TableRow({
        tableHeader: true, cantSplit: true,
        children: headers.map((t, i) => new TableCell({
          children: [cellPara(t, true, -1)],
          shading: { type: ShadingType.CLEAR, fill: PAL.table.headerBg },
          margins: { top: 70, bottom: 70, left: 110, right: 110 },
          width: { size: widths[i], type: WidthType.PERCENTAGE },
        })),
      }),
      ...rows.map((row, ri) => new TableRow({
        cantSplit: true,
        children: row.map((cell, i) => new TableCell({
          children: [cellPara(cell, false, ri)],
          shading: ri % 2 === 0 ? { type: ShadingType.CLEAR, fill: "FFFFFF" } : { type: ShadingType.CLEAR, fill: PAL.table.surface },
          margins: { top: 60, bottom: 60, left: 110, right: 110 },
          width: { size: widths[i], type: WidthType.PERCENTAGE },
        })),
      })),
    ],
  });
}

/** Table title (keepNext) in Urdu. */
function tableTitle(text) {
  return new Paragraph({
    bidirectional: true, alignment: AlignmentType.START, keepNext: true,
    spacing: { before: 160, after: 80, ...LINE },
    children: [r(text, { size: 23, bold: true, color: PAL.subtitleColor })],
  });
}

// ── Cover (R1 recipe adapted to RTL: right-aligned, mirrored accents) ────
function estimateWidth(text, pt) {
  let w = 0;
  for (const ch of text) {
    const code = ch.codePointAt(0);
    const isUrdu = (code >= 0x0600 && code <= 0x06FF) || (code >= 0x0750 && code <= 0x077F) || (code >= 0xFB50 && code <= 0xFEFF);
    const isLatin = code < 0x0250;
    w += isUrdu ? pt * 13 : isLatin ? pt * 11 : pt * 20;
  }
  return w;
}
function splitTitleLinesUrdu(title, maxWidthTwips, pt) {
  const words = title.split(" ");
  const lines = [];
  let cur = "";
  for (const word of words) {
    const candidate = cur ? cur + " " + word : word;
    if (estimateWidth(candidate, pt) <= maxWidthTwips || !cur) cur = candidate;
    else { lines.push(cur); cur = word; }
  }
  if (cur) lines.push(cur);
  // merge tiny orphan last line
  if (lines.length > 1 && lines[lines.length - 1].length <= 4) {
    const last = lines.pop();
    lines[lines.length - 1] += " " + last;
  }
  return lines;
}
function calcTitleLayoutUrdu(title, maxWidthTwips, preferredPt = 38, minPt = 22) {
  let pt = preferredPt, lines;
  while (pt >= minPt) {
    lines = splitTitleLinesUrdu(title, maxWidthTwips, pt);
    if (lines.length <= 3) break;
    pt -= 2;
  }
  return { titlePt: pt, titleLines: lines };
}

/**
 * R1 cover adapted for RTL: same 16838 exact wrapper + allNoBorders +
 * calcTitleLayout + dynamic spacing; text anchored to the RIGHT edge,
 * meta lines carry a right accent border (mirror of R1's left border).
 */
function buildCoverR1RTL(config) {
  const padR = 1200, padL = 800;
  const availableWidth = 11906 - padL - padR - 300;
  const { titlePt, titleLines } = calcTitleLayoutUrdu(config.title, availableWidth, 38, 22);
  const titleSize = titlePt * 2;

  // dynamic spacing (R1 calcCoverSpacing adapted)
  const titleHeight = titleLines.length * (titlePt * 30 + 200);
  const subtitleHeight = config.subtitle ? 26 * 23 + 600 : 0;
  const labelHeight = config.englishLabel ? 9 * 23 + 600 : 0;
  const metaHeight = (config.metaLines || []).length * (13 * 23 + 100);
  const contentHeight = titleHeight + subtitleHeight + labelHeight + metaHeight + 400 + 900;
  const remaining = Math.max(16838 - 1200 - contentHeight, 400);
  const topSpacing = Math.max(Math.floor(remaining * 0.42), 400);
  const bottomSpacing = Math.max(Math.floor(remaining * 0.42), 800);

  const accentRight = { style: BorderStyle.SINGLE, size: 8, color: PAL.accent, space: 12 };
  const children = [];

  children.push(new Paragraph({ spacing: { before: topSpacing } }));

  if (config.englishLabel) {
    children.push(new Paragraph({
      alignment: AlignmentType.RIGHT,
      indent: { left: padL, right: padR }, spacing: { after: 500 },
      border: { bottom: { style: BorderStyle.SINGLE, size: 6, color: PAL.accent, space: 8 } },
      children: [en(config.englishLabel, { size: 18, color: PAL.accent, bold: true })],
    }));
  }

  for (let i = 0; i < titleLines.length; i++) {
    children.push(new Paragraph({
      bidirectional: true, alignment: AlignmentType.START,
      indent: { left: padL, right: padR },
      spacing: { after: i < titleLines.length - 1 ? 100 : 300, line: Math.ceil(titlePt * 30), lineRule: "atLeast" },
      children: [r(titleLines[i], { size: titleSize, bold: true, color: PAL.titleColor })],
    }));
  }

  if (config.subtitle) {
    children.push(new Paragraph({
      bidirectional: true, alignment: AlignmentType.START,
      indent: { left: padL, right: padR }, spacing: { after: 700, ...LINE },
      children: [r(config.subtitle, { size: 25, color: PAL.subtitleColor })],
    }));
  }

  for (const line of (config.metaLines || [])) {
    children.push(new Paragraph({
      bidirectional: true, alignment: AlignmentType.START,
      indent: { left: padL, right: padR + 200 }, spacing: { after: 90, line: 400, lineRule: "atLeast" },
      border: { right: accentRight },
      children: [r(line, { size: 25, color: PAL.metaColor })],
    }));
  }

  children.push(new Paragraph({ spacing: { before: bottomSpacing } }));

  children.push(new Paragraph({
    bidirectional: true, alignment: AlignmentType.START,
    indent: { left: padL, right: padR },
    border: { top: { style: BorderStyle.SINGLE, size: 2, color: PAL.accent, space: 8 } },
    spacing: { before: 200 },
    children: [
      r(config.footerRight || "", { size: 20, color: PAL.footerColor }),
      new TextRun({ text: "                                    ", size: 20 }),
      r(config.footerLeft || "", { size: 20, color: PAL.footerColor }),
    ],
  }));

  return [new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    layout: TableLayoutType.FIXED,
    borders: allNoBorders,
    rows: [new TableRow({
      height: { value: 16838, rule: "exact" },
      children: [new TableCell({
        shading: { type: ShadingType.CLEAR, fill: PAL.bg }, borders: noBorders,
        children,
      })],
    })],
  })];
}

// ── Document assembly: cover / front matter (TOC) / body ────────────────
function pageFooter(field) {
  return new Footer({
    children: [new Paragraph({
      alignment: AlignmentType.CENTER,
      children: [new SimpleField(field)],
    })],
  });
}
function runningHeader(textUr) {
  return new Header({
    children: [new Paragraph({
      bidirectional: true, alignment: AlignmentType.START,
      border: { bottom: { style: BorderStyle.SINGLE, size: 2, color: PAL.table.innerLine, space: 4 } },
      children: [r(textUr, { size: 20, color: PAL.footerColor })],
    })],
  });
}

function assembleDoc({ coverChildren, tocTitleUr, bodyChildren, headerTextUr, tocNoteUr }) {
  const pgSize = { width: 11906, height: 16838 };
  const pgMargin = { top: 1440, bottom: 1440, left: 1701, right: 1417 };
  return new Document({
    styles: {
      default: {
        document: {
          run: { font: FONT, size: 26, color: "2A2A24" },
          paragraph: { spacing: LINE },
        },
        heading1: { run: { font: FONT, size: 34, bold: true, color: PAL.primary }, paragraph: { spacing: { before: 420, after: 200 } } },
        heading2: { run: { font: FONT, size: 30, bold: true, color: PAL.primary }, paragraph: { spacing: { before: 320, after: 160 } } },
        heading3: { run: { font: FONT, size: 27, bold: true, color: "24413C" }, paragraph: { spacing: { before: 240, after: 120 } } },
      },
    },
    sections: [
      { // cover — margin 0, no footer, no page numbers
        properties: { page: { size: pgSize, margin: { top: 0, bottom: 0, left: 0, right: 0 } } },
        children: coverChildren,
      },
      { // front matter — TOC, roman numerals
        properties: {
          type: SectionType.NEXT_PAGE,
          page: { size: pgSize, margin: pgMargin, pageNumbers: { start: 1, formatType: NumberFormat.UPPER_ROMAN } },
        },
        headers: { default: runningHeader(headerTextUr) },
        footers: { default: pageFooter("PAGE \\* ROMAN \\* MERGEFORMAT") },
        children: [
          new Paragraph({
            bidirectional: true, alignment: AlignmentType.CENTER,
            spacing: { before: 480, after: 360, line: 560, lineRule: "atLeast" },
            children: [r(tocTitleUr, { size: 34, bold: true, color: PAL.primary })],
          }),
          new TableOfContents("Table of Contents", { hyperlink: true, headingStyleRange: "1-3" }),
          new Paragraph({
            bidirectional: true, alignment: AlignmentType.CENTER, spacing: { before: 200 },
            children: [r(tocNoteUr, { size: 19, italics: true, color: "888888" })],
          }),
          // NOTE: no trailing PageBreak here — the body section below uses
          // SectionType.NEXT_PAGE; a PageBreak would double-break (blank page).
        ],
      },
      { // body — arabic numerals from 1
        properties: {
          type: SectionType.NEXT_PAGE,
          page: { size: pgSize, margin: pgMargin, pageNumbers: { start: 1, formatType: NumberFormat.DECIMAL } },
        },
        headers: { default: runningHeader(headerTextUr) },
        footers: { default: pageFooter("PAGE \\* arabic \\* MERGEFORMAT") },
        children: bodyChildren,
      },
    ],
  });
}

async function writeDoc(doc, outPath) {
  const fs = require("fs");
  const buf = await Packer.toBuffer(doc);
  fs.writeFileSync(outPath, buf);
  console.log(`written: ${outPath} (${buf.length} bytes)`);
}

module.exports = {
  PAL, URDU, LATIN, FONT, LINE, r, en, p, h1, h2, h3, li,
  dataTable, tableTitle, buildCoverR1RTL, assembleDoc, writeDoc,
};
