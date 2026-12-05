#!/usr/bin/env python3
"""Extract dominant colors from the THREE selected theme reference images
(theme-01 navy/cream, theme-02 parchment/brown, theme-03 emerald/gold)
and create the project folder structure:

Dars-e-Nizami-Online-Academy/docs/design-references/
  theme-01-navy-cream-modern/
  theme-02-parchment-brown-antique-gold/
  theme-03-emerald-green-gold/

Each theme folder receives: its .webp reference image + the earlier PNG
mockups whose extracted palettes belong to that theme family.
"""
from PIL import Image
from collections import Counter
import os

BASE = "/home/z/my-project"
UPLOAD = os.path.join(BASE, "upload")
PROJ = os.path.join(BASE, "Dars-e-Nizami-Online-Academy", "docs", "design-references")

WEBP = {
    "theme-01-navy-cream-modern": "theme-01-navy-cream-modern.webp",
    "theme-02-parchment-brown-antique-gold": "theme-02-parchment-brown-antique-gold.webp",
    "theme-03-emerald-green-gold": "theme-03-emerald-green-gold.webp",
}

# Earlier PNG mockups mapped to theme families by their extracted palettes:
#   navy/ivory dashboard mockup -> theme-01
#   warm parchment dashboard     -> theme-02
#   emerald public UI mockup    -> theme-03
PNG = {
    "theme-01-navy-cream-modern": ["Dars-e-Nizami Academy Dashboard Mockup.png"],
    "theme-02-parchment-brown-antique-gold": ["Dars-e-Nizami Academy Dashboard.png"],
    "theme-03-emerald-green-gold": ["Emerald Islamic Academy UI Mockup.png"],
}


def dominant_colors(path, top_n=10):
    im = Image.open(path).convert("RGB")
    w, h = im.size
    small = im.resize((min(w, 400), min(h, 400)))
    px = list(small.getdata())
    buckets = Counter(((r // 16) * 16, (g // 16) * 16, (b // 16) * 16) for r, g, b in px)
    total = sum(buckets.values())
    return w, h, [(c, n, 100.0 * n / total) for c, n in buckets.most_common(top_n)]


for theme, webp in WEBP.items():
    src = os.path.join(UPLOAD, webp)
    im = Image.open(src)
    fmt = im.format
    w, h, cols = dominant_colors(src)
    print(f"\n=== {theme}  ({fmt}, {w}x{h}) ===")
    for (r, g, b), n, pct in cols:
        print(f"  rgb({r:3d},{g:3d},{b:3d})  #{r:02x}{g:02x}{b:02x}  {pct:5.1f}%")

    # Create the theme folder and save the webp + companion PNG mockups
    folder = os.path.join(PROJ, theme)
    os.makedirs(folder, exist_ok=True)
    im.convert("RGB").save(os.path.join(folder, webp))
    for png in PNG.get(theme, []):
        p = Image.open(os.path.join(UPLOAD, png)).convert("RGB")
        clean = png.replace(" ", "-").lower()
        p.save(os.path.join(folder, clean))
        print(f"  + {clean}")

print("\nFolder structure created:")
for root, dirs, files in os.walk(os.path.join(BASE, "Dars-e-Nizami-Online-Academy")):
    rel = os.path.relpath(root, BASE)
    print(f"  {rel}/")
    for f in sorted(files):
        print(f"    {f}")
