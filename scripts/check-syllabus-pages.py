#!/usr/bin/env python3
"""Check rendered syllabus PDF pages for blank pages / anomalies (ink coverage)."""
import glob, sys
from PIL import Image

for prefix, expected in [("mz", "mizan"), ("af", "arabic-foundations")]:
    files = sorted(glob.glob(f"/tmp/render/{prefix}-*.jpg"))
    print(f"== {expected}: {len(files)} pages")
    blanks, suspicious = [], []
    for f in files:
        im = Image.open(f).convert("L")
        h = im.histogram()
        total = sum(h)
        nonwhite = 1 - h[255] / total
        page = f.split("-")[-1].replace(".jpg", "")
        if nonwhite < 0.005:
            blanks.append(page)
        elif nonwhite < 0.02:
            suspicious.append((page, round(nonwhite, 4)))
    print("   blank pages:", blanks or "none")
    print("   low-ink pages (<2%):", suspicious or "none")
sys.exit(0)
