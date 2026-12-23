#!/usr/bin/env python3
"""Region-by-region luminance analysis of a homepage screenshot.
Prints mean luminance + structure ratio for horizontal bands, so we can see
which parts of the page actually rendered (dark hero band vs pale emptiness).
"""
import sys
from PIL import Image, ImageFilter

path = sys.argv[1]
im = Image.open(path).convert('L')
w, h = im.size
print('%s  (%dx%d)' % (path, w, h))

bands = [
    ('header   0-70', 0, 70),
    ('hero    70-420', 70, 420),
    ('hero2  420-740', 420, 740),
    ('below  740-end', 740, h),
]
for name, y0, y1 in bands:
    y1 = min(y1, h)
    if y1 <= y0:
        continue
    crop = im.crop((0, y0, w, y1))
    px = list(crop.getdata())
    n = len(px)
    mean = sum(px) / n
    med = sorted(px)[n // 2]
    structure = sum(1 for p in px if abs(p - med) > 30) / n
    edges = crop.filter(ImageFilter.FIND_EDGES)
    epx = list(edges.getdata())
    edge_ratio = sum(1 for p in epx if p > 40) / n
    print('%-16s mean=%6.1f  structure=%.4f  edges=%.4f' % (name, mean, structure, edge_ratio))

# also: darkest 40x40 tile position (is there a dark hero anywhere?)
tw, th = 80, 80
best = (255, 0, 0)
for ty in range(0, h - th, th):
    for tx in range(0, w - tw, tw):
        tile = im.crop((tx, ty, tx + tw, ty + th))
        m = sum(tile.getdata()) / (tw * th)
        if m < best[0]:
            best = (m, tx, ty)
print('darkest 80px tile: mean=%.0f at (%d,%d)' % best)
