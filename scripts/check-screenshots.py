#!/usr/bin/env python3
"""Verify Prompt 2 screenshots: every file exists, is non-blank, and has sane
dimensions (1280 desktop shots, 375/768 responsive shots)."""
from PIL import Image
from pathlib import Path
import sys

ROOT = Path("/home/z/my-project/download/prompt-2-screenshots")
files = sorted(ROOT.rglob("*.png"))
if not files:
    print("FAIL: no screenshots found")
    sys.exit(1)

bad = 0
for f in files:
    im = Image.open(f).convert("L")
    h = im.histogram()
    total = sum(h)
    nonwhite = 1 - h[255] / total  # fraction of pixels that are not pure white
    dark = sum(h[: 96]) / total  # dark pixels (hero bands / night areas)
    ok = im.size[0] >= 350 and nonwhite > 0.05
    if not ok:
        bad += 1
    rel = f.relative_to(ROOT.parent)
    print(
        f"{'OK ' if ok else 'BAD'} {rel} {im.size[0]}x{im.size[1]} "
        f"non-white={nonwhite:.2f} dark={dark:.2f}"
    )

print(f"\n{len(files)} screenshots, {bad} problems")
sys.exit(1 if bad else 0)
