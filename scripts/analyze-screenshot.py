#!/usr/bin/env python3
"""Analyze a screenshot for visible content: uniform-color (blank) detection.
Prints size, mean/stddev luminance, and a structure ratio (fraction of pixels
that differ clearly from the page median — text/edges produce structure).
"""
import sys
from PIL import Image, ImageFilter

path = sys.argv[1] if len(sys.argv) > 1 else '/tmp/home.png'
im = Image.open(path).convert('L')
w, h = im.size
px = list(im.getdata())
n = len(px)
mean = sum(px) / n
std = (sum((p - mean) ** 2 for p in px) / n) ** 0.5
med = sorted(px)[n // 2]
structure = sum(1 for p in px if abs(p - med) > 30) / n
edges = im.filter(ImageFilter.FIND_EDGES)
epx = list(edges.getdata())
edge_ratio = sum(1 for p in epx if p > 40) / n
print('size: %dx%d' % (w, h))
print('luminance mean: %.1f  stddev: %.1f' % (mean, std))
print('structure ratio (text/edges): %.4f' % structure)
print('edge ratio: %.4f' % edge_ratio)
if structure < 0.005 and edge_ratio < 0.01:
    print('VERDICT: essentially BLANK (uniform page)')
elif structure < 0.02:
    print('VERDICT: very sparse — mostly background, little content')
else:
    print('VERDICT: substantial visible content')
