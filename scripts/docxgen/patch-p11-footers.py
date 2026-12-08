#!/usr/bin/env python3
"""Post-process prompt-11-verification-report.docx per docx skill toc.md:
1. Footer PAGE fields get explicit format switches (\\* ROMAN in front matter,
   \\* arabic in body) — WPS ignores pgNumType fmt.
2. Remove empty <w:pgNumType/> from sections (docx-js artifact).
"""
import re
import shutil
import sys
import zipfile

path = sys.argv[1] if len(sys.argv) > 1 else "/home/z/my-project/download/prompt-11-verification-report.docx"
tmp = path + ".tmp"

with zipfile.ZipFile(path, "r") as zin:
    names = zin.namelist()
    items = {n: zin.read(n) for n in names}

# document.xml: locate footer references per section — the front-matter
# (Roman) section comes before the body (arabic) section. We patch footers by
# mapping footer rIds to sections: identify which footer file each section
# references via document.xml order.
doc = items["word/document.xml"].decode("utf-8")
# remove empty pgNumType emitted for the cover section
doc = doc.replace("<w:pgNumType/>", "")

# find footer references in document order with their section format
sect_footers = []  # (footer_rId, fmt)
for m in re.finditer(r"<w:sectPr[\s\S]*?</w:sectPr>", doc):
    s = m.group(0)
    fmt = "ROMAN" if 'w:fmt="upperRoman"' in s else ("arabic" if "w:pgNumType" in s else None)
    for fr in re.finditer(r'<w:footerReference[^>]*r:id="(rId\d+)"', s):
        sect_footers.append((fr.group(1), fmt))

# resolve rId -> footer file via document.xml.rels
rels = items["word/_rels/document.xml.rels"].decode("utf-8")
rid_target = dict(re.findall(r'Id="(rId\d+)"[^>]*Target="([^"]+)"', rels))

patched = []
for rid, fmt in sect_footers:
    target = rid_target.get(rid)
    if not target or not fmt:
        continue
    fname = "word/" + target.lstrip("/")
    if fname not in items:
        continue
    xml = items[fname].decode("utf-8")
    new = re.sub(
        r"(<w:instrText[^>]*>)\s*PAGE\s*(</w:instrText>)",
        rf"\1 PAGE \\* {fmt} \\* MERGEFORMAT \2",
        xml,
    )
    if new != xml:
        items[fname] = new.encode("utf-8")
        patched.append((fname, fmt))

items["word/document.xml"] = doc.encode("utf-8")

with zipfile.ZipFile(tmp, "w", zipfile.ZIP_DEFLATED) as zout:
    for n in names:
        zout.writestr(n, items[n])
shutil.move(tmp, path)
print(f"patched footers: {patched or 'none found (check)'}; removed empty pgNumType; saved {path}")
