#!/usr/bin/env python3
"""Surgical brand rename: 'Dars-e-Nizami Online Academy' -> 'IQRA Academy'.

Replacement rules (exact strings only):
- EN brand:  "Dars-e-Nizami Online Academy" -> "IQRA Academy"
- UR brand:  "درسِ نظامی آن لائن اکیڈمی" -> "اقرا اکیڈمی"
- pkg slug:  "dars-e-nizami-online-academy" -> "iqra-academy"

Deliberately NOT touched (they refer to the curriculum, not the institution):
- "Dars-e-Nizami" alone (e.g. "Three-Year Dars-e-Nizami", "Dars-e-Nizami curriculum")
- Urdu curriculum references ("درسِ نظامی برصغیر کا روایتی علمی نصاب ...")
- The directory path "Dars-e-Nizami-Online-Academy/" (kept as the service root)

Runtime message bundles messages/en.json + messages/ur.json are NOT edited
here; they are regenerated from messages/src/ by scripts/i18n-build.mjs.
"""
import json
import pathlib

SUB = pathlib.Path("/home/z/my-project/Dars-e-Nizami-Online-Academy")
ROOT = pathlib.Path("/home/z/my-project")

EN_OLD, EN_NEW = "Dars-e-Nizami Online Academy", "IQRA Academy"
UR_OLD, UR_NEW = "درسِ نظامی آن لائن اکیڈمی", "اقرا اکیڈمی"
SLUG_OLD, SLUG_NEW = "dars-e-nizami-online-academy", "iqra-academy"


def collect():
    files = []
    # i18n source dictionaries (source of truth)
    files += sorted((SUB / "messages" / "src").rglob("*.json"))
    # architecture docs
    files += sorted((SUB / "docs").glob("*.md"))
    # sub-project docs / config
    for name in [
        "README.md",
        "AGENTS.md",
        "DEPLOYMENT.md",
        "package.json",
        "package-lock.json",
        "prisma/schema.prisma",
        "src/app/globals.css",
    ]:
        p = SUB / name
        if p.exists():
            files.append(p)
    # repo-root project docs
    for name in ["README.md", "AGENTS.md"]:
        p = ROOT / name
        if p.exists():
            files.append(p)
    return files


def main():
    report = []
    for p in collect():
        text = p.read_text(encoding="utf-8")
        counts = {
            "EN": text.count(EN_OLD),
            "UR": text.count(UR_OLD),
            "SLUG": text.count(SLUG_OLD),
        }
        if not any(counts.values()):
            continue
        new = text.replace(EN_OLD, EN_NEW).replace(UR_OLD, UR_NEW).replace(SLUG_OLD, SLUG_NEW)
        p.write_text(new, encoding="utf-8")
        if p.suffix == ".json":
            json.loads(p.read_text(encoding="utf-8"))  # must stay valid JSON
        report.append((str(p.relative_to(ROOT)), counts))

    for path, counts in report:
        print(f"{path}: EN={counts['EN']} UR={counts['UR']} SLUG={counts['SLUG']}")
    total = sum(sum(c.values()) for _, c in report)
    print(f"TOTAL: {total} replacements across {len(report)} files")


if __name__ == "__main__":
    main()
