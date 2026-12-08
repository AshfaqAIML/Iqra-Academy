# Deploying to Vercel

This guide documents the verified Vercel deployment for the app in this
directory (`Dars-e-Nizami-Online-Academy/`). The repo root contains additional
sandbox artifacts — only this directory is the deployable application.

## TL;DR

| Setting | Value |
|---|---|
| Root Directory (Vercel) | `Dars-e-Nizami-Online-Academy` |
| Framework preset | Next.js (auto-detected) |
| Install Command | `npm install` (default) |
| Build Command | `npm run build` (default — now runs `prisma generate && next build`) |
| Output | default (no `output: "standalone"` needed on Vercel) |

Required environment variable: **`DATABASE_URL`** (hosted PostgreSQL).

## Why the first build failed (fixed)

`src/generated/prisma/` (the Prisma 7 client) is **gitignored on purpose** —
it is generated from `prisma/schema.prisma`. A fresh clone (what Vercel
builds) therefore does not contain it, and `next build` failed with:

```
Module not found: Can't resolve '@/generated/prisma/client'
```

Fixed in `package.json`:

```json
"build": "prisma generate && next build",
"postinstall": "prisma generate"
```

- `postinstall` generates the client during `npm install` on Vercel.
- The `build` script regenerates it (idempotent, <1s) before `next build`,
  so local fresh checkouts and other platforms work too.

Verified by simulating a fresh clone locally (526 packages, npm 11): install
→ generate → build all succeed, including with npm's blocked
install-scripts warnings (see "npm warnings" below).

## Environment variables (Vercel → Settings → Environment Variables)

| Variable | Required | Purpose |
|---|---|---|
| `DATABASE_URL` | **Yes** | PostgreSQL connection string. Without it the app falls back to the sandbox-only `postgresql://z@127.0.0.1:5433/darsacademy`, which does not exist on Vercel. Use your provider's **pooled** connection string (e.g. Neon's `-pooler` host) with `?sslmode=require`. |
| `NEXT_PUBLIC_SITE_URL` | Recommended | Canonical site URL used by `sitemap.xml` / `robots.txt` (e.g. `https://your-app.vercel.app`). Falls back to `http://localhost:3000`. |

Apply each variable to **Production, Preview and Development** so preview
builds work too.

No auth secret is needed: sessions are DB-stored (SHA-256-hashed tokens,
Argon2id password hashing).

### Database provisioning (one-time)

1. Create a hosted PostgreSQL database — e.g. [Neon](https://neon.tech)
   (free tier) or Vercel Storage → Postgres (Neon-powered).
2. Copy the **pooled** connection string (`...-pooler...neon.tech/...?sslmode=require`).
3. Apply the schema and seed the data **from your machine**, with that URL
   exported as `DATABASE_URL` (see sequence below).
4. Set `DATABASE_URL` in Vercel, then deploy.

> `SHADOW_DATABASE_URL` in `prisma7.config.ts` is only used by
> `prisma migrate dev` locally — never needed on Vercel or for
> `migrate deploy`.

### Schema + data sequence (run from this directory)

```bash
export DATABASE_URL="postgresql://...your-hosted-db...?sslmode=require"

npx prisma migrate deploy                   # 1. schema (all versioned migrations)

npx tsx prisma/seed.ts                      # 2. roles, permissions, 22-subject taxonomy
                                            #    (creates a dev superadmin only if
                                            #    DEV_SUPERADMIN_EMAIL / DEV_SUPERADMIN_PASSWORD are set)

npx tsx prisma/populate-catalog.ts          # 3. programmes, books, authors, chapters,
                                            #    2 demonstration lessons (published through
                                            #    the real workflow)

npx tsx prisma/populate-curriculum.ts       # 4. year-by-year structures, subject/book
                                            #    mappings (requires 3)

npx tsx prisma/populate-curriculum-mapping.ts  # 5. chapter coverage, verified editions,
                                               #    Tanzeem-ul-Madaris 8-year authority
                                               #    (requires 3 + 4)

npx tsx prisma/seed-glossary.ts             # 6. Sarf glossary (requires the published
                                            #    lesson SARF-MZ-CH01-L01 from step 3;
                                            #    hard-fails rather than invent content)

npx tsx prisma/seed-exams.ts                # 7. Mizan al-Sarf CH1 question bank +
                                            #    exam configuration (same requirement)

npx tsx prisma/produce-lessons-p12.ts       # 8. Mizan al-Sarf CH2 lessons + CH1–CH3
                                            #    topic maps (requires 3)
```

The population scripts (3–5, 8) are idempotent — safe to re-run. Steps 6–7
hard-fail if the lesson content they test is missing (never fabricate).
`prisma/backfill-english.ts` backfills bilingual interface fields (see its
header before running).

### Post-deploy checks

- `https://<your-domain>/api/health` — health endpoint.
- Home page renders programmes from the DB (Urdu RTL).
- Log in with your admin account and open `/admin`.

## npm warnings during the Vercel build (harmless)

npm ≥11 blocks dependency install scripts unless approved:

```
npm warn install-scripts 5 packages have install scripts not yet covered by allowScripts:
  @parcel/watcher, @prisma/engines, @swc/core, esbuild, prisma
```

These are safe to ignore for this build: Prisma 7's `prisma-client`
generator needs no engine binaries at generate or runtime (it uses the
TypeScript query compiler + `@prisma/adapter-pg` driver adapter), and
nothing in the `next build` path requires the esbuild/@swc/core
postinstalls. If you ever want to silence them, run
`npm install-scripts approve <package>` locally and commit the result.

## Deploying updates

Push (or merge) to `main` — Vercel rebuilds automatically. Because the
Prisma client is generated on every build, schema changes only need a new
migration committed under `prisma/migrations/` plus
`npx prisma migrate deploy` run against the production `DATABASE_URL`.

## Repository hygiene (important)

The GitHub repository root mirrors a development sandbox and currently also
contains: `pgenv/` (a full PostgreSQL **data directory** including user
accounts), `.env`, `upload/`, `download/`, and dev `scripts/`. If the repo
is public this exposes user emails and password hashes in git history.

Recommended cleanup:

1. Make the repository **private** (Settings → General → Danger Zone), or
   purge `pgenv/` + `.env` from history with `git filter-repo` / BFG.
2. Untrack them going forward:
   `git rm -r --cached pgenv .env && echo -e "pgenv/\n.env\nupload/\ndownload/" >> .gitignore`
3. Rotate the superadmin password and any real user passwords that were in
   the pushed database.
