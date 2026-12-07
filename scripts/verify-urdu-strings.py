#!/usr/bin/env python3
"""Verify that Urdu strings from the original (pre-migration) pages were
preserved verbatim as values in messages/src/ur/*.json.

Extracts Urdu-containing string literals from the page/component files
(before they are rewritten) and checks membership against the flattened
dictionary values (whitespace-normalized). Split-key paragraphs (lead/link/
tail, strong/note) are checked as explicit parts.
"""
import json
import re
import sys
from pathlib import Path

ROOT = Path("/home/z/my-project/Dars-e-Nizami-Online-Academy")
UR = ROOT / "messages" / "src" / "ur"

files = [
    "src/app/[locale]/about/page.tsx",
    "src/app/[locale]/academic-disclaimer/page.tsx",
    "src/app/[locale]/contact/page.tsx",
    "src/components/site/ContactForm.tsx",
    "src/app/[locale]/faq/page.tsx",
    "src/app/[locale]/privacy/page.tsx",
    "src/app/[locale]/terms/page.tsx",
    "src/app/[locale]/resources/page.tsx",
    "src/app/[locale]/teachers/page.tsx",
    "src/app/[locale]/search/page.tsx",
]

def norm(s: str) -> str:
    return re.sub(r"\s+", " ", s).strip()

# Flatten all ur dictionary values (string leaves + array elements)
values = []
def flat(obj):
    if isinstance(obj, str):
        values.append(norm(obj))
    elif isinstance(obj, list):
        for x in obj:
            flat(x)
    elif isinstance(obj, dict):
        for x in obj.values():
            flat(x)

for f in sorted(UR.glob("*.json")):
    flat(json.loads(f.read_text(encoding="utf-8")))

UR_RE = re.compile(r"[\u0600-\u06FF]")

# Strings that were intentionally SPLIT across several keys (lead/link/tail,
# strong/note, arrow text, or dynamic): listed as the exact parts to check.
split_parts = [
    # terms §5
    "اکیڈمی اہلِ سنت وجماعت (بریلوی) مسلک پر قائم ہے — مزید تفصیل",
    "علمی وضاحت نامے",
    "میں موجود ہے۔",
    # academic disclaimer §5
    "علمی وضاحتوں سے متعلق کوئی سوال ہو تو",
    "رابطے کے صفحے",
    "سے بھیجیے۔",
    # faq lead
    "اکیڈمی، نصاب اور تعلیمی طریقے کے بارے میں عمومی سوالات۔ مزید سوال کے لیے",
    "رابطے کا صفحہ",
    "موجود ہے۔",
    # contact form error prefixes
    "درست نہیں: ",
    "پیغام بھیجا نہیں جا سکا",
    "رابطہ ناکام رہا — دوبارہ کوشش کیجیے",
    # about structure: strong + note split
    "مستقل نصابی پروگرام",
    "— تین، پانچ، سات، آٹھ اور پندرہ سالہ (سات اور آٹھ سالہ دو الگ الگ وارینٹ)۔",
    "علومِ اسلامیہ",
    "کا عالمی کیٹلاگ — ہر پروگرام میں سال بہ سال الگ تفصیل کے ساتھ۔",
    "تصدیق شدہ کلاسیکی کتابیں",
    "— مشترک کتابی کیٹلاگ، ہر پروگرام اپنی سالانہ ترتیب کے ساتھ۔",
    "امتحانی نظام",
    "— سولہ اقساط کے سوالات، خودکار اور استاد کی تصحیح کے ساتھ۔",
    # about structure link (arrow split off)
    "نصاب کے صفحے پر مکمل تفصیل دیکھیے",
    # contact topics from data/site.ts (labels moved verbatim)
    "داخلے اور پروگرام",
    "نصاب اور علوم",
    "تدریس میں حصہ داری",
    "تکنیکی مسئلہ",
    "عمومی رابطہ",
    # search page: result line (composed), TYPE_LABELS from data/index.ts
    "نصابی پروگرام",
    "علم",
    "کتاب",
    "سبق",
]

missing = []
for rel in files:
    src = (ROOT / rel).read_text(encoding="utf-8")
    # string literals in double quotes or JSX text
    literals = re.findall(r'"([^"\\]*(?:\\.[^"\\]*)*)"', src)
    # JSX text content (between > and <)
    jsx_text = re.findall(r">([^<>{}]+)<", src)
    for lit in literals + jsx_text:
        t = norm(lit)
        if not t or not UR_RE.search(t):
            continue
        # skip obvious non-content literals
        if t in ("ur", "ar", "rtl"):
            continue
        if t in values:
            continue
        if any(t in v or v.endswith(t) or v.startswith(t) for v in values):
            continue  # part of a larger exact value
        missing.append((rel, t))

print(f"dictionary values loaded: {len(values)}")
if missing:
    print(f"MISSING ({len(missing)}):")
    for rel, t in missing:
        print(f"  [{rel}] {t!r}")
    sys.exit(1)
print("ALL Urdu strings preserved verbatim (or as documented splits)")

# check the explicit split parts too
notfound = [p for p in split_parts if not any(norm(p) in v or norm(p) == v for v in values)]
if notfound:
    print(f"SPLIT PARTS NOT FOUND: {notfound}")
    sys.exit(1)
print("all explicit split parts found in ur dictionaries")
