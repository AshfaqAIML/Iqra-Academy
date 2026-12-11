#!/usr/bin/env python3
"""Clean the harvested usul.ai page texts (22-47): strip site chrome,
keep matn + footnotes between the metadata block and the page/footer marker."""
import io, os, re

SRC = "/tmp/matn-harvest"
OUT = "/tmp/matn-harvest/clean"
os.makedirs(OUT, exist_ok=True)

# metadata block ends with the Timurids line (Pashto digits) or "شيتاغونغ"
END_META = ["۱۳۷۰-۱۵۰۷", "شيتاغونغ"]
# footer markers
FOOT = ["کاپي", "Footer", "اصول - د اسلامي"]

for n in range(22, 48):
    p = os.path.join(SRC, f"p{n}.txt")
    s = io.open(p, encoding="utf-8").read()
    # find start: after metadata
    start = -1
    for m in END_META:
        i = s.find(m)
        if i >= 0:
            start = i + len(m)
            break
    if start < 0:
        # fallback: after the publisher-line block, first Arabic heading
        i = s.find("د خپرونکي ځای")
        start = s.find("\n", i) + 1 if i >= 0 else 0
    # find end: footer markers
    end = len(s)
    for m in FOOT:
        i = s.find(m, start)
        if 0 <= i < end:
            end = i
    body = s[start:end]
    # trim page marker like "1 / 23"
    body = re.sub(r"\n?\d+ / \d+\s*$", "", body)
    # collapse blank runs
    body = re.sub(r"\n{3,}", "\n\n", body).strip()
    io.open(os.path.join(OUT, f"p{n}.txt"), "w", encoding="utf-8").write(body)
    print(f"p{n}: {len(body)} bytes | starts: {body[:60]!r}")
