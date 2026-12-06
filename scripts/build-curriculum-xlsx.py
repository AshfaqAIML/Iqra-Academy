#!/usr/bin/env python3
"""
Prompt 5 curriculum workbook — six sheets from the database export
(scripts/curriculum-export.json), built with the xlsx skill design system.

Sheets:
  1. نظرة عامة            — programmes overview + comparison rows
  2. سالانہ نقشہ          — every year: objectives/hours/exams/completion
  3. مضمونی نقشے          — every subject mapping (objectives/hours/assessment/prereqs/books)
  4. کتابی فہرستیں        — programme-specific book lists
  5. پیش نصابی نقشہ        — prerequisite map
  6. ماخذ و تصدیق          — source bibliography + verification records

Run: python3 /home/z/my-project/scripts/build-curriculum-xlsx.py
"""
import json
import sys
import os

XLSX_SKILL_DIR = "/home/z/my-project/skills/xlsx"
for sub in [XLSX_SKILL_DIR, os.path.join(XLSX_SKILL_DIR, "templates")]:
    if sub not in sys.path:
        sys.path.insert(0, sub)

from base import (  # noqa: E402
    font_title, font_header, font_subheader, font_body, font_caption,
    fill_header, fill_data_row, border_header,
)
from openpyxl import Workbook  # noqa: E402
from openpyxl.styles import Alignment  # noqa: E402
from openpyxl.utils import get_column_letter  # noqa: E402

DATA = json.load(open("/home/z/my-project/scripts/curriculum-export.json", encoding="utf-8"))
OUT = "/home/z/my-project/download/prompt-5-curriculum-workbook.xlsx"

wrap = Alignment(wrap_text=True, vertical="top", horizontal="right", readingOrder=2)
wrap_center = Alignment(wrap_text=True, vertical="center", horizontal="center")


def setup_sheet(ws, title, headers, widths):
    """Canvas origin B2 — title row 2, headers row 4, RTL sheet."""
    ws.sheet_view.rightToLeft = True
    ws.cell(row=2, column=2, value=title).font = font_title()
    ws.cell(row=2, column=2).alignment = Alignment(horizontal="right", vertical="center")
    for i, h in enumerate(headers):
        c = ws.cell(row=4, column=2 + i, value=h)
        c.font = font_header()
        c.fill = fill_header()
        c.border = border_header()
        c.alignment = Alignment(horizontal="center", vertical="center", wrap_text=True)
        ws.column_dimensions[get_column_letter(2 + i)].width = widths[i]
    ws.freeze_panes = "C5"
    return 5  # first data row


def write_rows(ws, row, rows):
    for r, values in enumerate(rows):
        for c, value in enumerate(values):
            cell = ws.cell(row=row + r, column=2 + c, value=value)
            cell.font = font_body()
            cell.alignment = wrap
            if r % 2 == 0:
                cell.fill = fill_data_row(r)
        ws.row_dimensions[row + r].height = None  # auto; wrap handles display
    return row + len(rows)


wb = Workbook()
wb.properties.creator = "Z.ai"

# ============ Sheet 1: نظرة عامة (overview + comparison) ============
ws = wb.active
ws.title = "نظرة عامة"
headers = ["پروگرام", "مدت (سال)", "تعلیمی سال", "علوم", "کتابیں", "مجموعی گھنٹے",
           "نصابی نوعیت", "تصدیقی حالت", "شرائطِ داخلہ", "مطالعے کی گہرائی", "تکمیلی تقاضے"]
row = setup_sheet(ws, "درسِ نظامی کے نصابی پروگرام — نظرة عامة و موازنہ", headers,
                  [24, 9, 10, 8, 9, 12, 20, 12, 40, 60, 50])
rows = []
for p in DATA["programmes"]:
    subjects = set()
    books = set()
    hours = 0
    for y in p["years"]:
        hours += y["totalLearningHours"] or 0
        for m in y["subjects"]:
            subjects.add(m["subjectNameUr"])
            for b in m["books"]:
                books.add(b["titleUr"])
    authority = next((v["authority"] for v in p["versions"] if v["authority"]), None)
    rows.append([
        p["titleUr"], p["durationYears"], len(p["years"]), len(subjects), len(books), hours,
        p["recognitionStatusUr"] or "—",
        ({"VERIFIED": "تصدیق شدہ", "RESEARCHING": "تحقیق جاری", "PENDING": "زیرِ جائزہ"}.get(
            authority["verificationStatus"], "—") if authority else "—"),
        p["entryRequirementsUr"] or "—", p["depthOfStudyUr"] or "—",
        p["completionRequirementsUr"] or "—",
    ])
row = write_rows(ws, row, rows)
note = ws.cell(row=row + 2, column=2,
               value="تمام سالانہ نقشے مجوزہ (Academy-designed) ہیں — الجامعۃ الاشرفیہ کے پندرہ سالہ نصاب کی سرکاری تصدیق «تحقیق جاری» پر ہے۔ حتمی جائزے سے پہلے کوئی پروگرام «مکمل» قرار نہیں دیا گیا۔")
note.font = font_caption()
note.alignment = wrap
ws.merge_cells(start_row=row + 2, start_column=2, end_row=row + 2, end_column=8)

# ============ Sheet 2: سالانہ نقشہ (year table) ============
ws = wb.create_sheet("سالانہ نقشہ")
headers = ["پروگرام", "سال", "مرحلہ", "عنوان", "سالانہ مقاصد", "گھنٹے", "مراجعہ یونٹ", "داخلی و سالانہ امتحانات", "تکمیلی معیار"]
row = setup_sheet(ws, "سال بہ سال نصابی نقشہ", headers, [22, 6, 12, 14, 55, 8, 35, 45, 40])
rows = []
for p in DATA["programmes"]:
    for y in p["years"]:
        rows.append([
            p["titleUr"], y["yearNumber"], y["stageTitleUr"] or "—", y["titleUr"],
            y["objectivesUr"] or "—", y["totalLearningHours"], y["revisionUnitsUr"] or "—",
            y["examinationsUr"] or "—", y["completionCriteriaUr"] or "—",
        ])
write_rows(ws, row, rows)

# ============ Sheet 3: مضمونی نقشے (subject mappings) ============
ws = wb.create_sheet("مضمونی نقشے")
headers = ["پروگرام", "سال", "علم", "مقاصد", "گھنٹے", "جانچ", "پیش نصابی شرطیں", "مقررہ کتابیں (مع دائرہ)"]
row = setup_sheet(ws, "مضامین کا نقشہ — مقاصد، اوقات، جانچ اور کتابیں", headers,
                  [20, 6, 16, 55, 8, 30, 28, 55])
rows = []
for p in DATA["programmes"]:
    for y in p["years"]:
        for m in y["subjects"]:
            prereqs = " + ".join(f"{q['subject']} (سال {q['year']})" for q in m["prerequisites"]) or "—"
            books = "؛ ".join(f"{b['titleUr']} — {b['author']} ({b['scopeUr']})" for b in m["books"]) or "—"
            rows.append([
                p["titleUr"], y["yearNumber"], m["subjectNameUr"], m["objectivesUr"] or "—",
                m["learningHours"], m["assessmentRequirementsUr"] or "—", prereqs, books,
            ])
write_rows(ws, row, rows)

# ============ Sheet 4: کتابی فہرستیں (programme book lists) ============
ws = wb.create_sheet("کتابی فہرستیں")
headers = ["پروگرام", "سال", "علم (نقشہ)", "کتاب", "مصنف", "کتاب کا علم", "دائرہ مطالعہ"]
row = setup_sheet(ws, "پروگرام وار کتابی فہرستیں", headers, [20, 6, 16, 26, 24, 16, 28])
rows = []
for p in DATA["programmes"]:
    for y in p["years"]:
        for m in y["subjects"]:
            for b in m["books"]:
                rows.append([
                    p["titleUr"], y["yearNumber"], m["subjectNameUr"], b["titleUr"],
                    b["author"], b["subject"], b["scopeUr"],
                ])
write_rows(ws, row, rows)

# ============ Sheet 5: پیش نصابی نقشہ (prerequisite map) ============
ws = wb.create_sheet("پیش نصابی نقشہ")
headers = ["پروگرام", "علم (سال)", "پیش نصابی علم (سال)", "قید کی قسم"]
row = setup_sheet(ws, "علوم کے درمیان پیش نصابی تعلقات", headers, [20, 26, 26, 14])
rows = []
for p in DATA["programmes"]:
    for y in p["years"]:
        for m in y["subjects"]:
            for q in m["prerequisites"]:
                rows.append([
                    p["titleUr"],
                    f"{m['subjectNameUr']} (سال {y['yearNumber']})",
                    f"{q['subject']} (سال {q['year']})",
                    "علم سطح",
                ])
write_rows(ws, row, rows)

# ============ Sheet 6: ماخذ و تصدیق (source bibliography) ============
ws = wb.create_sheet("ماخذ و تصدیق")
headers = ["پروگرام", "ورژن", "نصابی نوعیت", "سورس دستاویز", "ماخذ URL", "تعلیمی سالِ سورس", "تصدیقی حالت", "وضاحت", "متعلقہ ادارہ"]
row = setup_sheet(ws, "نصابی ماخذ اور تصدیقی ریکارڈ", headers,
                  [20, 16, 16, 28, 34, 14, 12, 55, 24])
rows = []
for p in DATA["programmes"]:
    for v in p["versions"]:
        a = v["authority"]
        rows.append([
            p["titleUr"], v["versionLabel"], v["status"],
            (a["sourcePublicationUr"] if a else "—") or "—",
            (a["sourceUrl"] if a else None) or "—",
            (a["sourceAcademicYear"] if a else "—") or "—",
            ({"VERIFIED": "تصدیق شدہ", "RESEARCHING": "تحقیق جاری", "PENDING": "زیرِ جائزہ"}.get(
                a["verificationStatus"], "—") if a else "—"),
            (a["evidenceUr"] if a else "—") or "—",
            (a["institution"]["nameUr"] if a and a["institution"] else "—"),
        ])
inst_note = ws.cell(
    row=row + len(rows) + 2, column=2,
    value="ادارہ جاتی ریکارڈ: الجامعۃ الاشرفیہ (مبارک پور) — سرکاری صفحہ (aljamiatulashrafia.in/syllabus.php) پندرہ سالہ نصاب کی اشاعت کی تصدیق کرتا ہے؛ مکمل سالانہ ڈھانچہ دستاویز کی صورت میں حاصل نہیں ہو سکا، اس لیے اکیڈمی کا مرحلہ جات نقشہ ادارے سے منسوب نہیں۔",
)
inst_note.font = font_caption()
inst_note.alignment = wrap
ws.merge_cells(start_row=row + len(rows) + 2, start_column=2, end_row=row + len(rows) + 2, end_column=9)

os.makedirs(os.path.dirname(OUT), exist_ok=True)
wb.save(OUT)
print(f"saved {OUT}")
