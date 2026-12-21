#!/usr/bin/env python3
"""Extract dominant colors from the design reference mockups so the UI/UX
design system doc can be grounded in the actual reference palette."""
from PIL import Image
from collections import Counter
import os

UPLOAD = "/home/z/my-project/upload"
DEST = "/home/z/my-project/progress-status/00-project-foundation/design-references"
REFS = [
    "Emerald Islamic Academy UI Mockup.png",
    "Dars-e-Nizami Academy Dashboard.png",
    "Dars-e-Nizami Academy Dashboard Mockup.png",
]

os.makedirs(DEST, exist_ok=True)

for name in REFS:
    src = os.path.join(UPLOAD, name)
    im = Image.open(src).convert("RGB")
    w, h = im.size
    # Downsample for speed, quantize to buckets of 16 to group similar tones
    small = im.resize((min(w, 400), min(h, 400)))
    px = list(small.getdata())
    buckets = Counter(((r // 16) * 16, (g // 16) * 16, (b // 16) * 16) for r, g, b in px)
    top = buckets.most_common(8)
    print(f"\n=== {name} ({w}x{h}) ===")
    total = sum(buckets.values())
    for (r, g, b), n in top:
        pct = 100.0 * n / total
        print(f"  rgb({r},{g},{b})  #{r:02x}{g:02x}{b:02x}  {pct:5.1f}%")
    # Copy into progress-status/00-project-foundation/design-references/ with a clean filename
    clean = name.replace(" ", "-").lower()
    dst = os.path.join(DEST, clean)
    im.save(dst)
    print(f"  -> copied to progress-status/00-project-foundation/design-references/{clean}")

print("\nDone.")
