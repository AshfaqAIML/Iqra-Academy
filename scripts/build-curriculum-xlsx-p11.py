#!/usr/bin/env python3
"""
Prompt 11 curriculum workbook — NINE sheets from the database export
(scripts/curriculum-export.json) + the verified institutional reference
data, built with the xlsx skill design system.

Sheets:
  1. نظرة عامة            — programmes overview + comparison rows (+ covered/not-covered)
  2. سالانہ نقشہ          — every year: objectives/hours/exams/completion
  3. مضمونی نقشے          — every subject mapping (objectives/hours/assessment/prereqs/books)
  4. کتابی فہرستیں        — programme-specific book lists (+ author, edition, verification)
  5. ابواب کی نقشہ نگاری   — chapter-level coverage per programme book (Prompt 11 §5)
  6. پیش نصابی نقشہ        — prerequisite map
  7. علمی ترقی کا نقشہ     — subject progression map (subject → years, per programme)
  8. ادارہ جاتی موازنہ     — Academy mapping vs Tanzeem-ul-Madaris official syllabus
  9. ماخذ و تصدیق          — source bibliography + verification records

Run: python3 /home/z/my-project/scripts/build-curriculum-xlsx-p11.py
"""
import json
import os
import sys

XLSX_SKILL_DIR = "/home/z/my-project/skills/xlsx"
for sub in [XLSX_SKILL_DIR, os.path.join(XLSX_SKILL_DIR, "templates")]:
    if sub not in sys.path:
        sys.path.insert(0, sub)

from base import (  # noqa: E402
    font_title, font_header, font_body, font_caption,
    fill_header, fill_data_row, border_header,
)
from openpyxl import Workbook  # noqa: E402
from openpyxl.styles import Alignment  # noqa: E402
from openpyxl.utils import get_column_letter  # noqa: E402

DATA = json.load(open("/home/z/my-project/scripts/curriculum-export.json", encoding="utf-8"))
OUT = "/home/z/my-project/download/prompt-11-curriculum-mapping-workbook.xlsx"

V_STATUS = {"VERIFIED": "تصدیق شدہ", "RESEARCHING": "تحقیق جاری", "PENDING": "زیرِ جائزہ"}

wrap = Alignment(wrap_text=True, vertical="top", horizontal="right", readingOrder=2)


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
    return 5


def write_rows(ws, row, rows):
    for r, values in enumerate(rows):
        for c, value in enumerate(values):
            cell = ws.cell(row=row + r, column=2 + c, value=value)
            cell.font = font_body()
            cell.alignment = wrap
            if r % 2 == 0:
                cell.fill = fill_data_row(r)
    return row + len(rows)


def add_note(ws, row, text, last_col):
    note = ws.cell(row=row + 2, column=2, value=text)
    note.font = font_caption()
    note.alignment = wrap
    ws.merge_cells(start_row=row + 2, start_column=2, end_row=row + 2, end_column=2 + last_col)


wb = Workbook()
wb.properties.creator = "Z.ai"

# ============ Sheet 1: نظرة عامة ============
ws = wb.active
ws.title = "نظرة عامة"
headers = ["پروگرام", "مدت (سال)", "تعلیمی سال", "علوم", "کتابیں", "مجموعی گھنٹے",
           "نصابی نوعیت", "تصدیقی حالت", "باب وار نقشہ (ابواب / کتب)",
           "شرائطِ داخلہ", "دائرۂ نصاب — شامل", "دائرۂ نصاب — شامل نہیں", "تکمیلی تقاضے"]
row = setup_sheet(ws, "درسِ نظامی کے نصابی پروگرام — نظرة عامة و موازنہ (Prompt 11)", headers,
                 [24, 9, 10, 8, 9, 12, 20, 12, 16, 36, 55, 55, 45])
rows = []
for p in DATA["programmes"]:
    subjects, books, hours = set(), set(), 0
    mapped_chapters = 0
    books_with_chapters = set()
    for y in p["years"]:
        hours += y["totalLearningHours"] or 0
        for m in y["subjects"]:
            subjects.add(m["subjectNameUr"])
            for b in m["books"]:
                books.add(b["titleUr"])
                if b["chapters"]:
                    mapped_chapters += len(b["chapters"])
                    books_with_chapters.add(b["titleUr"])
    authority = next((v["authority"] for v in p["versions"] if v["authority"]), None)
    rows.append([
        p["titleUr"], p["durationYears"], len(p["years"]), len(subjects), len(books), hours,
        p["recognitionStatusUr"] or "—",
        V_STATUS.get(authority["verificationStatus"], "—") if authority else "—",
        f"{mapped_chapters} ابواب ({len(books_with_chapters)} کتب)",
        p["entryRequirementsUr"] or "—", p["coveredScopeUr"] or "—",
        p["notCoveredUr"] or "—", p["completionRequirementsUr"] or "—",
    ])
row = write_rows(ws, row, rows)
add_note(ws, row, "تین و پانچ سالہ نسخے اکیڈمی کے تیار کردہ مختصر راستے ہیں (کسی ادارے سے منسوب نہیں) — «شامل / شامل نہیں» کے کالم انہی کی مجوزہ حد بندی کی عین وضاحت ہیں۔ تنظیم المدارس کا سرکاری آٹھ سالہ نصاب آٹھ سالہ پروگرام سے الگ «ادارہ جاتی موازنہ» شیٹ میں درج ہے۔", 10)

# ============ Sheet 2: سالانہ نقشہ ============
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

# ============ Sheet 3: مضمونی نقشے ============
ws = wb.create_sheet("مضمونی نقشے")
headers = ["پروگرام", "سال", "علم", "مقاصد", "گھنٹے", "جانچ (مشقیں و امتحانات)", "پیش نصابی شرطیں", "مقررہ کتابیں (مع دائرہ و ابواب)"]
row = setup_sheet(ws, "مضامین کا نقشہ — مقاصد، اوقات، جانچ، کتابیں اور ابواب", headers,
                  [20, 6, 16, 50, 8, 28, 28, 55])
rows = []
for p in DATA["programmes"]:
    for y in p["years"]:
        for m in y["subjects"]:
            prereqs = " + ".join(f"{q['subject']} (سال {q['year']})" for q in m["prerequisites"]) or "—"
            books = "؛ ".join(
                f"{b['titleUr']} — {b['author']} ({b['scopeUr']}"
                + (f"، {len(b['chapters'])} منتخب ابواب" if b["chapters"] else "")
                + ")"
                for b in m["books"]
            ) or "—"
            rows.append([
                p["titleUr"], y["yearNumber"], m["subjectNameUr"], m["objectivesUr"] or "—",
                m["learningHours"], m["assessmentRequirementsUr"] or "—", prereqs, books,
            ])
write_rows(ws, row, rows)

# ============ Sheet 4: کتابی فہرستیں ============
ws = wb.create_sheet("کتابی فہرستیں")
headers = ["پروگرام", "سال", "علم (نقشہ)", "کتاب", "مصنف", "کتاب کا علم", "دائرہ مطالعہ",
           "منتخب ابواب", "تصدیق شدہ ایڈیشن", "ناشر", "کتاب کی تصدیقی حالت"]
row = setup_sheet(ws, "پروگرام وار کتابی فہرستیں — مصنف، ایڈیشن اور تصدیق کے ساتھ", headers,
                  [18, 6, 16, 24, 22, 16, 24, 14, 26, 20, 12])
rows = []
for p in DATA["programmes"]:
    for y in p["years"]:
        for m in y["subjects"]:
            for b in m["books"]:
                rows.append([
                    p["titleUr"], y["yearNumber"], m["subjectNameUr"], b["titleUr"],
                    b["author"], b["subject"], b["scopeUr"],
                    len(b["chapters"]) if b["chapters"] else "—",
                    (b["edition"]["editionLabel"] if b["edition"] else "—"),
                    (b["edition"]["publisher"] if b["edition"] else "—"),
                    V_STATUS.get(b["verificationStatus"], b["verificationStatus"]),
                ])
write_rows(ws, row, rows)
add_note(ws, row, "صرف دو کتب کے مطبوعہ ایڈیشن ماخذ سے تصدیق شدہ ہیں (الہدایہ — مکتبۃ البشرٰی کراچی 1432ھ/2011ء؛ موطأ امام مالک — مکتبۃ البشرٰی)۔ باقی کتب کے لیے «—» کا مطلب: متداول متن ہے، مخصوص مطبوعہ ایڈیشن کی تصدیق باقی ہے — یہ کھلا شمار «ماخذ و تصدیق» میں درج ہے۔", 9)

# ============ Sheet 5: ابواب کی نقشہ نگاری (Prompt 11 §5) ============
ws = wb.create_sheet("ابواب کی نقشہ نگاری")
headers = ["پروگرام", "سال", "کتاب", "باب نمبر", "عربی عنوان", "اردو عنوان", "اسباب کی تدریسی پالیسی"]
row = setup_sheet(ws, "باب وار نصابی احاطہ (Chapters covered) — ہر پروگرام کی اپنی منتخب فہرست", headers,
                  [18, 6, 26, 9, 26, 24, 42])
rows = []
for p in DATA["programmes"]:
    for y in p["years"]:
        for m in y["subjects"]:
            for b in m["books"]:
                for c in b["chapters"]:
                    rows.append([
                        p["titleUr"], y["yearNumber"], b["titleUr"], c["order"],
                        c["titleAr"] or "—", c["titleUr"], b["lessonsPolicyUr"] or "—",
                    ])
write_rows(ws, row, rows)
add_note(ws, row, "ابواب کی فہرستیں صرف ان چار کتب کے لیے ہیں جن کا مطبوعہ ڈھانچہ کھلے ماخذ سے تصدیق شدہ ہے (مختصر القدوری 60 کتب؛ الہدایہ 56 کتب؛ موطأ امام مالک 33 کتب؛ مشکوٰۃ المصابیح 22 کتب)۔ «مکمل کتاب» کے دائرے والی باقی کتب کتابی سطح پر محیط ہیں — ان کا باب وار تقسیم اگلے مرحلے میں علمی جائزے کے بعد ہوگی۔", 6)

# ============ Sheet 6: پیش نصابی نقشہ ============
ws = wb.create_sheet("پیش نصابی نقشہ")
headers = ["پروگرام", "علم (سال)", "پیش نصابی علم (سال)", "قید کی قسم"]
row = setup_sheet(ws, "علوم کے درمیان پیش نصابی تعلقات", headers, [20, 26, 26, 14])
rows = []
for p in DATA["programmes"]:
    for y in p["years"]:
        for m in y["subjects"]:
            for q in m["prerequisites"]:
                rows.append([
                    p["titleUr"], f"{m['subjectNameUr']} (سال {y['yearNumber']})",
                    f"{q['subject']} (سال {q['year']})", "علم سطح",
                ])
write_rows(ws, row, rows)

# ============ Sheet 7: علمی ترقی کا نقشہ ============
ws = wb.create_sheet("علمی ترقی کا نقشہ")
all_subjects = []
for p in DATA["programmes"]:
    for y in p["years"]:
        for m in y["subjects"]:
            if m["subjectNameUr"] not in all_subjects:
                all_subjects.append(m["subjectNameUr"])
headers = ["علم"] + [p["titleUr"] for p in DATA["programmes"]]
row = setup_sheet(ws, "مضمونی ترقی — ہر علم کے نصابی سال (پروگرام وار)", headers,
                  [20] + [26] * len(DATA["programmes"]))
rows = []
for s in all_subjects:
    cells = []
    for p in DATA["programmes"]:
        years = [str(y["yearNumber"]) for y in p["years"] for m in y["subjects"] if m["subjectNameUr"] == s]
        # dedupe preserving order
        seen, ordered = set(), []
        for n in years:
            if n not in seen:
                seen.add(n)
                ordered.append(n)
        cells.append("، ".join(f"سال {n}" for n in ordered) if ordered else "—")
    rows.append([s] + cells)
write_rows(ws, row, rows)

# ============ Sheet 8: ادارہ جاتی موازنہ ============
ws = wb.create_sheet("ادارہ جاتی موازنہ")
headers = ["ریکارڈ", "درجہ (سرکاری سال)", "سرکاری مضامین و کتب (سرکاری دستاویز کے مطابق)", "اکڈمی کے نقشے میں مطابق مقام", "نوٹ"]
row = setup_sheet(ws, "ادارہ جاتی موازنہ — تنظیم المدارس (سرکاری نصاب 1434ھ) بمقابلہ اکیڈمی کا آٹھ سالہ خاکہ", headers,
                  [26, 18, 55, 34, 30])
# Verified from the official PDF (tanzeemulmadaris.com, Shawwal 1434 AH / Oct 2013).
TANZEEM_YEARS = [
    ("ثانویہ عامہ اول (میٹرک)", "ترجمہ قرآن مجید (پارہ ۱–۳)، تجوید (علوم التجوید)، صرف (میزان الصرف + صرف میر)، نحو (ہدایۃ النحو)، عقائد و فقہ (قانون الشریعت)، عربی ادب، جنرل سائنس و مطالعہ پاکستان — 6 پرچے",
     "آٹھ سالہ سال ۱ (میزان الصرف ابتدائی ابواب + عربی زبان)", "اکادمی کی سال بہ سال رفتار اس سے مختلف ہے — یہ سرکاری ریکارڈ کا درجہ بندی ہے"),
    ("ثانویہ عامہ دوم (میٹرک)", "ترجمہ قرآن مجید، تجوید، فقہ (قواعد الفقہ)، صرف (علم الصیغہ)، نحو (شرح اجرومیہ + معارف النحو)، عربی ادب، منطق (تہذیب المنطق)، حساب و انگلش — 6 پرچے",
     "آٹھ سالہ سال ۳ (علم الصیغہ اس نسخ میں الگ سالوں میں ہے)", "کتابیں یکساں، ترتیب مختلف"),
    ("ثانویہ خاصہ اول (ایف اے)", "قرآن مجید، عربی (ریاض الصالحین)، فقہ (مختصر القدوری)، اصولِ فقہ (اصول الشاشی)، نحو (کافیہ)، منطق (مرقاۃ)، سیرت، تاریخ (تاریخ الخلفاء)، بلاغت (دروس البلاغہ) — 6 پرچے",
     "آٹھ سالہ سال ۴–۵ (قدوری، شاشی اسی سطح پر؛ مرقاۃ حدیث سال میں دیر سے)", "واضح مماثلت: قدوری + شاشی"),
    ("ثانویہ خاصہ دوم (ایف اے)", "قرآن مجید، عربی، فقہ (بہار شریف)، اصولِ فقہ (نور الانوار)، نحو (شرح جامی)، منطق (شرح تہذیب)، بلاغت (مختصر المعانی) — 6 پرچے",
     "آٹھ سالہ سال ۵ (نور الانوار منتخب مباحث)", "بہار شریع اس نسخ میں شامل نہیں"),
    ("عالیہ اول (بی اے)", "تفسیر (تفسیر جلالین و اصولِ تفسیر)، مقامات حریری، مختصر المعانی، منطق (تہذیب)، عقائد — 6 پرچے (اسکین میں کچھ کتابوں کے نام دھندلے ہیں)",
     "آٹھ سالہ سال ۵–۶ (جلالین مکمل سال ۵ میں)", "سرکاری دستاویز ہی حتمی ماخذ ہے"),
    ("عالیہ دوم (بی اے)", "تفسیر، صرف، نحو (ہدایۃ النحو)، مناظرہ فن جدیدہ، فقہ (ہدایہ)، بلاغت (مطول)، عروض (دیوان الحماسة منتخب) — 6 پرچے",
     "آٹھ سالہ سال ۶ (ہدایہ منتخب ابواب)", "ہدایہ دونوں میں اس سال کی مرکزی فقہی کتاب"),
    ("عالمیہ اول (ایم اے)", "شرح عقائد نسفی، السراجی (فرائض)، موطأ امام محمد و موطأ امام مالک (منتخب ابواب)، شرح معانی الآثار، شرح نخبۃ الفکر، حسامی، ہدایہ (ربع آخر)، سلم العلوم، میدنی — 6 پرچے",
     "آٹھ سالہ سال ۷ (موطأین منتخب ابواب + شرح معانی الآثار)", "واضح مماثلت: موطأین"),
    ("عالمیہ دوم (ایم اے)", "صحیح بخاری، صحیح مسلم، جامع ترمذی، سنن ابی داود، سنن نسائی، سنن ابن ماجہ + تحقیقی مقالہ (کم از کم 24 صفحات) — 6 پرچے",
     "آٹھ سالہ سال ۸ (مکمل دورۂ حدیث: صحاح و سنن کے نصابی ابواب + تحقیقی مقالہ)", "دونوں میں اختتامی سال دورۂ حدیث"),
]
rows = [["تنظیم المدارس اہل سنت پاکستان (سرکاری نصاب — تصدیق شدہ)", a, b, c, d] for a, b, c, d in TANZEEM_YEARS]
rows.append([
    "الجامعۃ الاشرفیہ (مبارک پور) — پندرہ سالہ نصاب کی اشاعت تصدیق شدہ",
    "پندرہ سال (سرکاری مکمل ڈھانچہ دستاویزی حصول نہیں ہو سکا)",
    "سرکاری صفحے سے صرف مدت اور ابتدائی مضامین (نرسری، درسِ قرآن، تفسیر، حدیث و اصول) تصدیق شدہ",
    "پندرہ سالہ پروگرام اکیڈمی کا مجوزہ مرحلہ جات نقشہ (ادارے سے منسوب نہیں)",
    "تصدیق کے بعد ادارہ جاتی نقشہ اسی ریکارڈ سے منسلک ہوگا",
])
write_rows(ws, row, rows)
add_note(ws, row, "ماخذ: تنظیم المدارس اہل سنت پاکستان — سرکاری نصابی دستاویز (شوال المکرم 1434ھ / اکتوبر 2013ء سے نافذ)، tanzeemulmadaris.com/Syllabus.aspx?Path_Id=5 سے براہِ راست حاصل و تصدیق۔ اکیڈمی کا آٹھ سالہ خاکہ اس سرکاری نصاب کی نقل نہیں — دونوں الگ الگ ریکارڈ ہیں («ادارہ جاتی حوالہ» ورژن) اور ان کا سال بہ سال موازنہ اسی شیٹ میں ہے۔", 4)

# ============ Sheet 9: ماخذ و تصدیق ============
ws = wb.create_sheet("ماخذ و تصدیق")
headers = ["پروگرام", "ورژن", "نصابی نوعیت", "سورس دستاویز", "ماخذ URL", "تعلیمی سالِ سورس", "تصدیقی حالت", "وضاحت", "متعلقہ ادارہ"]
row = setup_sheet(ws, "نصابی ماخذ، ماخذ بیبوگرافی اور تصدیقی ریکارڈ", headers,
                  [18, 16, 16, 26, 34, 14, 12, 55, 24])
rows = []
for p in DATA["programmes"]:
    for v in p["versions"]:
        a = v["authority"]
        rows.append([
            p["titleUr"], v["versionLabel"], v["status"],
            (a["sourcePublicationUr"] if a else "—") or "—",
            (a["sourceUrl"] if a else None) or "—",
            (a["sourceAcademicYear"] if a else "—") or "—",
            (V_STATUS.get(a["verificationStatus"], "—") if a else "—"),
            (a["evidenceUr"] if a else "—") or "—",
            (a["institution"]["nameUr"] if a and a["institution"] else "—"),
        ])
write_rows(ws, row, rows)
row_after = row
# book-structure source bibliography (chapter inventories + editions)
bib = [
    ("مختصر القدوری — 60 کتب کی فہرست و صفحات", "https://uselabbaik.com/library/mukhtasar-al-quduri", "تصدیق شدہ (ڈھانچہ)", "باب وار نقشے کا ماخذ"),
    ("الہدایہ — 8 جلدیں، 147 ابواب (مکتبۃ البشرٰی کراچی، رنگین ایڈیشن 1432ھ/2011ء)", "https://uselabbaik.com/library/al-hidayah", "تصدیق شدہ (ڈھانچہ + ایڈیشن)", "باب وار نقشہ + تصدیق شدہ ایڈیشن"),
    ("موطأ امام مالک — 3 جلدیں، 33 کتب (مکتبۃ البشرٰی)", "https://uselabbaik.com/library/muwatta-imam-malik", "تصدیق شدہ (ڈھانچہ + ایڈیشن)", "باب وار نقشہ + تصدیق شدہ ایڈیشن"),
    ("مشکوٰۃ المصابیح — کتابی فہرست (التعلیم الصبیح)", "https://uselabbaik.com/library/al-taliq-al-sabih-ala-mishkat-al-masabih", "تصدیق شدہ (ڈھانچہ)", "باب وار نقشہ کا ماخذ"),
    ("تنظیم المدارس — نصابِ درسِ نظامی (عامہ تا عالمیہ)، سرکاری PDF", "https://tanzeemulmadaris.com/Syllabus.aspx?Path_Id=5", "تصدیق شدہ (سرکاری)", "ادارہ جاتی حوالہ نسخہ"),
    ("الجامعۃ الاشرفیہ — سرکاری نصابی صفحہ", "https://aljamiatulashrafia.in/syllabus.php?lang=EN", "تحقیق جاری", "پندرہ سالہ اشاعت کی تصدیق"),
]
start = row_after + 2
sub = ws.cell(row=start, column=2, value="کتابی ڈھانچوں اور ایڈیشنوں کی ماخذ بیبوگرافی")
sub.font = font_title()
sub.alignment = Alignment(horizontal="right", vertical="center")
hdr_row = start + 2
for i, h in enumerate(["دستاویز", "URL", "تصدیقی حالت", "استعمال"]):
    c = ws.cell(row=hdr_row, column=2 + i, value=h)
    c.font = font_header()
    c.fill = fill_header()
    c.border = border_header()
    c.alignment = Alignment(horizontal="center", vertical="center", wrap_text=True)
for r, vals in enumerate(bib):
    for c, value in enumerate(vals):
        cell = ws.cell(row=hdr_row + 1 + r, column=2 + c, value=value)
        cell.font = font_body()
        cell.alignment = wrap
        if r % 2 == 0:
            cell.fill = fill_data_row(r)

os.makedirs(os.path.dirname(OUT), exist_ok=True)
wb.save(OUT)
print(f"saved {OUT}")
print(f"sheets: {wb.sheetnames}")
