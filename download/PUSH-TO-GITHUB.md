# Pushing Dars-e-Nizami-Online-Academy to GitHub

> **STATUS: prompts 1–7 are on GitHub (commit `b4c3ba2`).**
> **READY TO PUSH: `dars-e-nizami-academy-prompt8-i18n.git.bundle` — contains
> `b4c3ba2` + TWO new commits (`bd17166` Prompt 8, `8d01d48` bilingual platform),
> 308 files — fast-forward, about one minute (Option 1 below).**

Target repository: https://github.com/AshfaqAIML/Dars-e-Nizami-Online-Academy

## Option 1 — Push it yourself (fast-forward, ~1 minute)

Download `dars-e-nizami-academy-prompt8-i18n.git.bundle`, then:

```
git clone https://github.com/AshfaqAIML/Dars-e-Nizami-Online-Academy.git
cd Dars-e-Nizami-Online-Academy
git fetch /path/to/dars-e-nizami-academy-prompt8-i18n.git.bundle main
git merge --ff-only FETCH_HEAD
git push origin main
```

`git bundle verify` passes ("The bundle records a complete history"). If you
prefer a fresh clone straight from the bundle:

```
git clone /path/to/dars-e-nizami-academy-prompt8-i18n.git.bundle repo
cd repo
git remote set-url origin https://github.com/AshfaqAIML/Dars-e-Nizami-Online-Academy.git
git push origin main
```

(If your GitHub clone has moved past `b4c3ba2` in the meantime, replace the
`--ff-only` merge with a normal merge and resolve, or push with `--force` if
this history should become canonical.)

## Option 2 — Grant the chat access, then the assistant pushes for you

- **If `AshfaqAIML` is your account:** reconnect the GitHub plugin in this chat
  using the `AshfaqAIML` account (Plugins page → GitHub → switch/reconnect).
- **If you keep the `Dar-Ishfaq-1` account connected:** add it as a
  collaborator on the repository (Settings → Collaborators), or include the
  repository in the installed GitHub App's repository access.

A personal access token also works (repo → Settings → Developer settings →
Fine-grained tokens → Contents: Read and write for this repository) — paste it
and send **"push now"**. The earlier token used for prompts 1–7 no longer works
(it was revoked, as recommended).

## What the bundle adds (two commits on top of `b4c3ba2`)

| Commit | Contents |
| --- | --- |
| `bd17166` | **Prompt 8** — student dashboard + personal learning management (230 files) |
| `8d01d48` | **Complete bilingual Urdu/English platform** (308 files): next-intl interface i18n with `/ur` + `/en` locale routing for every page, header language switcher (path-preserving), true RTL/LTR architecture, 28 dictionary modules (1,293 keys, EN↔UR parity gate), typed translation keys, localized API errors, guest + member language persistence with login restore, hreflang sitemap + per-locale robots, curated bilingual catalogue data (migration `20261207031733_bilingual_interface_fields` + `prisma/backfill-english.ts`), all three themes × both locales, full QA (curl matrix 94/94, Playwright 22/22, production build 536 pages) |

## Prepared files

| File | Contents |
| --- | --- |
| `dars-e-nizami-academy-prompt8-i18n.git.bundle` | Full history: `b4c3ba2` + Prompt 8 + bilingual platform, 308 files, verified. |
| `dars-e-nizami-academy-snapshot-bilingual.tar.gz` | Plain source snapshot of the bilingual tree (no `.git`). |
| `dars-e-nizami-academy-prompt8.git.bundle` / `-prompt8.tar.gz` | Prompt 8-only bundle/snapshot — superseded by the bundle above (reference). |
| `dars-e-nizami-academy.git.bundle` / `-snapshot-2026-12-07.tar.gz` | Original prompts 1–7 bundle/snapshot — reference/fallback. |

After cloning, the app runs with:

```
npm install
npx prisma generate            # generates src/generated/prisma
npx prisma migrate deploy      # applies migrations incl. bilingual fields
npx tsx prisma/backfill-english.ts   # curated English catalogue data (idempotent)
npm run dev
```

Verification: `download/bilingual-platform-verification-report.md` (all checks
green), screenshots in `download/i18n-screenshots/`.
