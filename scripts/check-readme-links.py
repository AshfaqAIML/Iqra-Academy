#!/usr/bin/env python3
"""Check that every relative link/image reference in the given markdown files
exists on disk. External URLs and anchors are skipped. Exits non-zero on any
broken reference."""
import re
import sys
import os

BROKEN = []
for md_path in sys.argv[1:]:
    base = os.path.dirname(os.path.abspath(md_path))
    text = open(md_path, encoding="utf-8").read()
    refs = re.findall(r"\]\(([^)]+)\)", text)
    n = 0
    for ref in refs:
        if ref.startswith(("http://", "https://", "mailto:", "#")):
            continue
        target = ref.split("#")[0]
        if not target:
            continue  # pure anchor
        n += 1
        if not os.path.exists(os.path.join(base, target)):
            BROKEN.append(f"{md_path} -> {ref}")
    print(f"{md_path}: {n} file references checked")

if BROKEN:
    print("\nBROKEN:")
    for b in BROKEN:
        print(" ", b)
    sys.exit(1)
print("all references resolve")
