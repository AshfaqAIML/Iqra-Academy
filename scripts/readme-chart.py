#!/usr/bin/env python3
"""README metrics chart — Release-1 lesson production status by book.

Reads live counts from the embedded PostgreSQL (127.0.0.1:5433) and renders a
horizontal grouped-bar PNG to progress-status/00-project-foundation/diagrams/release1-production-status.png.
Palette per charts-skill 'Business Cool' (low saturation, one accent).
"""
import subprocess
import json
import matplotlib
matplotlib.use("Agg")
import matplotlib.font_manager as fm
fm.fontManager.addfont("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf")
import matplotlib.pyplot as plt

plt.rcParams["font.sans-serif"] = ["DejaVu Sans"]
plt.rcParams["axes.unicode_minus"] = False

SQL = ("SELECT b.slug, b.\"titleUr\", count(l.id) AS total, "
       "count(*) FILTER (WHERE l.\"publicationStatus\"='PUBLISHED') AS published "
       "FROM \"Lesson\" l JOIN \"Book\" b ON b.id = l.\"bookId\" "
       "GROUP BY b.slug, b.\"titleUr\" ORDER BY b.slug;")

out = subprocess.run(
    ["bash", "/home/z/my-project/scripts/pg-ctl.sh", "sql", "darsacademy", SQL],
    capture_output=True, text=True, check=True)
rows = json.loads(out.stdout)

labels = {
    "mizan-as-sarf": "Mizan al-Sarf\nمیزان الصرف (Sarf)",
    "arabic-foundations": "Arabic Foundations\nبنیادی تعلیمِ عربی",
}
books = [labels.get(r["slug"], r["slug"]) for r in rows]
published = [int(r["published"]) for r in rows]
planned = [int(r["total"]) - int(r["published"]) for r in rows]

TEXT, GRID, ACCENT, NEUTRAL = "#243447", "#E2E8F0", "#4C6EF5", "#CBD5E1"

fig, ax = plt.subplots(figsize=(8.6, 3.4), dpi=200, constrained_layout=True)
y = range(len(books))
b1 = ax.barh(y, published, height=0.56, color=ACCENT, label="Published", zorder=3)
b2 = ax.barh(y, planned, left=published, height=0.56, color=NEUTRAL,
             label="Planned (DRAFT)", zorder=3)

for i, (p, t) in enumerate(zip(published, [p + q for p, q in zip(published, planned)])):
    ax.text(p / 2, i, str(p), ha="center", va="center", color="white",
            fontsize=11, fontweight="bold", zorder=4)
    if t - p > 0:
        ax.text(p + (t - p) / 2, i, str(t - p), ha="center", va="center",
                color=TEXT, fontsize=10, zorder=4)

ax.set_yticks(list(y), books, fontsize=10.5, color=TEXT)
ax.invert_yaxis()
ax.set_xlim(0, max(p + q for p, q in zip(published, planned)) * 1.06)
total_pub = sum(published)
total_all = sum(p + q for p, q in zip(published, planned))
ax.set_title(
    f"Release 1 lesson production — {total_pub} of {total_all} lessons published "
    f"({round(100 * total_pub / total_all)}%)",
    fontsize=13, fontweight="bold", color=TEXT, loc="left", pad=12)
ax.set_xlabel("Lessons", fontsize=10, color=TEXT)
ax.tick_params(colors=TEXT, labelsize=10)
for s in ("top", "right", "left"):
    ax.spines[s].set_visible(False)
ax.spines["bottom"].set_color(GRID)
ax.grid(axis="x", color=GRID, alpha=0.6, zorder=0)
ax.set_axisbelow(True)
ax.legend(loc="lower right", frameon=False, fontsize=10)

path = "/home/z/my-project/progress-status/00-project-foundation/diagrams/release1-production-status.png"
import os
os.makedirs(os.path.dirname(path), exist_ok=True)
fig.savefig(path, facecolor="white")
print("saved:", path)
