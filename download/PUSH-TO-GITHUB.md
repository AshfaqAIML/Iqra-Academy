# Pushing Dars-e-Nizami-Online-Academy to GitHub

> **STATUS: COMPLETED — 2026-12-07.**
> The project was pushed successfully using the user-provided GitHub PAT:
> https://github.com/AshfaqAIML/Dars-e-Nizami-Online-Academy now contains
> commit `b4c3ba2` ("feat: Dars-e-Nizami Online Academy - full platform
> snapshot (prompts 1-7)") with all 212 files on branch `main`.
> Verified: full clone diff identical to the source, and all six binary
> design-reference images match their MD5 checksums on the remote.
> The files below are kept as reference/fallback copies.

Target repository: https://github.com/AshfaqAIML/Dars-e-Nizami-Online-Academy

The target repository was checked and was **empty** at push time (no branches,
no commits), so the push was safe and overwrote nothing.

## Why the assistant could not push directly

- The chat's GitHub integration is connected to the GitHub account
  **Dar-Ishfaq-1**, which has **no write access** to the repository owned by
  **AshfaqAIML**. GitHub rejected the write with
  `403 Resource not accessible by integration`.
- The sandbox holds no Git credentials for a direct `git push`
  (no SSH keys, no stored token, no `gh` login).

## The two prepared files

| File | Contents |
| --- | --- |
| `dars-e-nizami-academy.git.bundle` | A complete Git repository in one file: a single clean commit containing all 212 files. Verified by test-cloning — byte-identical, including the binary design-reference images. |
| `dars-e-nizami-academy-snapshot-2026-12-07.tar.gz` | Plain source snapshot of the same 212 files (no `.git` directory), for reference or archiving. |

## Option 1 — Push it yourself (about one minute)

Download `dars-e-nizami-academy.git.bundle`, then run:

```
git clone dars-e-nizami-academy.git.bundle dars-e-nizami-online-academy
cd dars-e-nizami-online-academy
git remote add origin https://github.com/AshfaqAIML/Dars-e-Nizami-Online-Academy.git
git push -u origin main
```

When Git asks you to authenticate, sign in with the **AshfaqAIML** account.

## Option 2 — Grant the chat access, then the assistant pushes for you

Pick whichever applies:

- **If `AshfaqAIML` is your account:** reconnect the GitHub plugin in this chat
  using the `AshfaqAIML` account (Plugins page → GitHub → switch/reconnect), so
  the integration can write to its own repository.
- **If you keep the `Dar-Ishfaq-1` account connected:**
  1. On GitHub, add `Dar-Ishfaq-1` as a collaborator on the repository
     (repository → Settings → Collaborators → Add people).
  2. GitHub → Settings → Applications → Installed GitHub Apps → open the App
     used by this chat's GitHub plugin → make sure the repository
     `Dars-e-Nizami-Online-Academy` is inside the App's repository access
     (or set it to "All repositories").

Then just send a message such as **"push now"** in the chat, and the complete
project (all 212 files, including the binary images) will be pushed
automatically.

## What the bundle contains (212 files, one commit)

Commit message:

```
feat: Dars-e-Nizami Online Academy - full platform snapshot (prompts 1-7)
```

- `src/` — Next.js + React + TypeScript application: site pages, lesson
  reader, exam player, admin CMS, student dashboard, three-theme system
  (Navy & Cream, Parchment & Brown, Emerald & Gold), authentication,
  server services and validation.
- `prisma/` — Prisma schema, 5 migrations, and curriculum data for all four
  programme families (3-year, 5-year, 7/8-year, 15-year Dars-e-Nizami).
- `docs/` — architecture documentation (project overview, product
  requirements, technical and database architecture, curriculum
  architecture, UI/UX design system, development roadmap, academic
  integrity) plus the three design-reference folders with images.
- `AGENTS.md` — the 20 permanent project rules taken verbatim from the
  final pages of `Hanafi Dars-e-Nizami Schools.pdf`.
- Root configuration: `package.json`, `package-lock.json`, `tsconfig.json`,
  `next.config.ts`, `eslint.config.mjs`, `README.md`, `.gitignore`.

After cloning, the app is installed with:

```
npm install
npx prisma generate
```
