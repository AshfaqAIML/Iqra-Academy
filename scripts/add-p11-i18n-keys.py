#!/usr/bin/env python3
"""Add Prompt 11 i18n keys to messages/src/{ur,en}/programmes.json + curricula.json."""
import json

BASE = "/home/z/my-project/Dars-e-Nizami-Online-Academy/messages/src"

def merge(path, additions):
    with open(f"{BASE}/{path}", encoding="utf-8") as f:
        data = json.load(f)
    for k, v in additions.items():
        if isinstance(v, dict):
            data.setdefault(k, {})
            for k2, v2 in v.items():
                data[k][k2] = v2
        else:
            data[k] = v
    with open(f"{BASE}/{path}", "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=2)
        f.write("\n")
    print(f"updated {path}")

merge("ur/programmes.json", {
    "curriculum": {
        "chaptersCovered": "نصابی ابواب کی فہرست ({count})",
        "editionLabel": "تصدیق شدہ ایڈیشن",
        "coveredScopeTitle": "اس نصاب میں شامل",
        "notCoveredTitle": "اس نصاب میں شامل نہیں",
        "institutionalReferencesTitle": "ادارہ جاتی حوالہ نصابی ریکارڈ",
        "institutionalReferencesNote": "یہ ریکارڈ متعلقہ اداروں کے اپنے سرکاری نصاب کی دستاویزات ہیں — اکیڈمی کے مجوزہ خاکے سے الگ اور مستقل رکھے گئے ہیں۔",
        "referenceStructureSummary": "سرکاری نصابی ڈھانچہ (تفصیل)",
    },
    "year": {
        "chaptersCovered": "نصابی ابواب کی فہرست ({count})",
        "editionLabel": "تصدیق شدہ ایڈیشن",
    },
})

merge("en/programmes.json", {
    "curriculum": {
        "chaptersCovered": "Prescribed chapters ({count})",
        "editionLabel": "Verified edition",
        "coveredScopeTitle": "Covered in this pathway",
        "notCoveredTitle": "Not covered in this pathway",
        "institutionalReferencesTitle": "Institutional reference syllabus records",
        "institutionalReferencesNote": "These records document the official syllabuses of the named institutions — kept separate from, and never mixed with, the academy's own proposed outline.",
        "referenceStructureSummary": "Official structure (details)",
    },
    "year": {
        "chaptersCovered": "Prescribed chapters ({count})",
        "editionLabel": "Verified edition",
    },
})

merge("ur/curricula.json", {
    "compare": {
        "rowCoveredScope": "دائرۂ نصاب — شامل",
        "rowNotCovered": "دائرۂ نصاب — شامل نہیں",
        "rowChapterCoverage": "باب وار نقشہ",
        "chaptersCount": "{mapped} منتخب ابواب ({books} کتب میں سے)",
        "rowInstitutionalReferences": "ادارہ جاتی حوالے",
    },
})

merge("en/curricula.json", {
    "compare": {
        "rowCoveredScope": "Scope — covered",
        "rowNotCovered": "Scope — not covered",
        "rowChapterCoverage": "Chapter-level mapping",
        "chaptersCount": "{mapped} mapped chapters (across {books} books)",
        "rowInstitutionalReferences": "Institutional references",
    },
})
