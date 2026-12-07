# Pushing Dars-e-Nizami-Online-Academy to GitHub

> **STATUS: prompts 1–7 are on GitHub (commit `b4c3ba2`).**
> **READY TO PUSH: `dars-e-nizami-academy-prompt10-library-resources.git.bundle` —
> contains `b4c3ba2` + THREE new commits (`4f075c3` Prompt 8, `cfc7f0f` bilingual
> platform, `ff83187` Prompt 9 examination system) — fast-forward, about one
> minute (Option 1 below).**

Target repository: https://github.com/AshfaqAIML/Dars-e-Nizami-Online-Academy

## Option 1 — Push it yourself (fast-forward, ~1 minute)

Download `dars-e-nizami-academy-prompt10-library-resources.git.bundle`, then:

```
git clone https://github.com/AshfaqAIML/Dars-e-Nizami-Online-Academy.git
cd Dars-e-Nizami-Online-Academy
git fetch /path/to/dars-e-nizami-academy-prompt10-library-resources.git.bundle main
git merge --ff-only FETCH_HEAD
git push origin main
```

`git bundle verify` passes ("The bundle records a complete history"). If you
prefer a fresh clone straight from the bundle:

```
git clone /path/to/dars-e-nizami-academy-prompt10-library-resources.git.bundle repo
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

## What the bundle adds (four commits on top of `b4c3ba2`)

| Commit | Contents |
| --- | --- |
| `4f075c3` | **Prompt 8** — student dashboard + personal learning management (230 files) |
| `cfc7f0f` | **Complete bilingual Urdu/English platform** (308 files): next-intl interface i18n with `/ur` + `/en` locale routing for every page, header language switcher (path-preserving), true RTL/LTR architecture, dictionary modules (EN↔UR parity gate, now 1,785 keys / 29 modules), typed translation keys, localized API errors, guest + member language persistence with login restore, hreflang sitemap + per-locale robots, curated bilingual catalogue data (migration `20261207031733_bilingual_interface_fields` + `prisma/backfill-english.ts`), all three themes × both locales, full QA (curl matrix 94/94, Playwright 22/22, production build) |
| `ff83187` | **Prompt 9 — complete examination & assessment system** (377 files): question bank (16 types, AUTO/RUBRIC grading, difficulty 1–5, full programme/year/subject/book/chapter/lesson/objective linkage, academic-review gate — only APPROVED questions assemble into exams), examination configuration (7 scopes, per-question marks, configurable time limits with server-side enforcement, maxAttempts retakes, shuffle, public slugs), attempt lifecycle (start/resume, per-attempt randomisation snapshot, debounced autosave, auto-submit on expiry), AUTO grading (incl. Arabic/Urdu-normalised text + matching) + teacher grading desk, academic reports (class/student/subject-wise, question difficulty stats, common mistakes, weak topics, revision recommendations), platform learning-completion certificates (public serials `DNA-YYYY-NNNNN`, public verification page, explicit non-sanad disclaimer), migration `20261207060142_prompt9_exam_system_certificates`, real Mizan al-Sarf CH1 bank (16 questions, live at `/exam/mizan-as-sarf-01`), **36/36 workflow checks + production build** |

## Prepared files

| File | Contents |
| --- | --- |
| `dars-e-nizami-academy-prompt10-library-resources.git.bundle` | Full history: `b4c3ba2` + Prompt 8 + bilingual + Prompt 9, verified. **Recommended.** |
| `dars-e-nizami-academy-snapshot-current.tar.gz` | Plain source snapshot of the full current tree incl. Prompt 10 (no `.git`). |
| `dars-e-nizami-academy.git.bundle` / `-snapshot-2026-12-07.tar.gz` | Original prompts 1–7 bundle/snapshot — reference/fallback. |

After cloning, the app runs with:

```
npm install
npx prisma generate            # generates src/generated/prisma
npx prisma migrate deploy      # applies all migrations incl. exam system
npx tsx prisma/backfill-english.ts          # curated English catalogue data (idempotent)
npx tsx prisma/seed-exams.ts   # optional: re-seed the CH1 question bank (idempotent)
npm run dev
```

Verification: `download/prompt-10-verification-report.md` (M9 complete —
tsc clean, parity 2064 keys/31 modules, curl matrix all 200, Playwright 10/10,
production build OK). Earlier rounds: `download/prompt-9-verification-report.md`.
