#!/usr/bin/env python3
"""Final self-check of the three Release-1 documents (per delivery rules):
reopen with python-docx — heading lists, table counts, placeholder scan — and
confirm expected content markers."""
import re
from docx import Document

FILES = {
    "/home/z/my-project/download/mizan-al-sarf-syllabus-ur.docx": [
        "میزان الصرف", "باب پنجم", "SARF-MZ-CH05-L04", "ریلیز-۱",
    ],
    "/home/z/my-project/download/arabic-foundations-syllabus-ur.docx": [
        "بنیادی تعلیمِ عربی", "ARB-AF-CH08-L04", "اکیڈمی ڈیزائن",
    ],
    "/home/z/my-project/download/release1-syllabus-audit-report.docx": [
        "Executive Summary", "Next Recommended Production Step", "منشعب",
    ],
}
BAD = re.compile(r"XXX|TODO|待补充|【|undefined|NaN|null|سبقات|لکھننے|شرائں")

for path, markers in FILES.items():
    d = Document(path)
    h1 = [p.text for p in d.paragraphs if p.style.name == "Heading 1"]
    tables = len(d.tables)
    full = "\n".join(p.text for p in d.paragraphs)
    for t in d.tables:
        for row in t.rows:
            for c in row.cells:
                full += "\n" + c.text
    bad = BAD.findall(full)
    missing = [m for m in markers if m not in full]
    print(f"== {path.split('/')[-1]}")
    print(f"   H1 count: {len(h1)} | tables: {tables} | images: {len(d.inline_shape_ids) if hasattr(d, 'inline_shape_ids') else 'n/a'}")
    print(f"   H1 list: {h1[:4]}{' ...' if len(h1) > 4 else ''}")
    print(f"   placeholder/typo scan: {'CLEAN' if not bad else bad}")
    print(f"   required markers: {'ALL PRESENT' if not missing else 'MISSING: ' + str(missing)}")
    print()
