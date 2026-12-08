# Pull request description (paste into GitHub)

> Branch: `vercel-services-iqra-rename` → `main` in `AshfaqAIML/Iqra-Academy`
> Suggested title: **Vercel services deployment (single public `academy` service) + rename to IQRA Academy**

---

## What this PR does

1. **`vercel.json` at the repo root** — configures the repo as a Vercel **services** project.
2. **Renames the institution to IQRA Academy (اقرا اکیڈمی)** across the app and docs.
3. **Updates `DEPLOYMENT.md`** for the services-based setup.

## Why the auto-suggested config was changed

The auto-detected snippet deployed **two** services and routed all public traffic to the **repo-root app** (`"root": "."`). Inspection of the codebase shows that is wrong:

- The repo-root `src/` + `package.json` are a **stale snapshot from Prompts 1-7** (no `next-intl`, no certificates/glossary/grading/production APIs, 6 fewer migrations). Its `build` script is plain `next build` — on a fresh clone (Vercel) it **fails** with `Module not found: Can't resolve '@/generated/prisma/client'` because the Prisma client is gitignored and never generated.
- `Dars-e-Nizami-Online-Academy/` is the **canonical, actively developed app** (all Prompts 1-12, 2126 i18n keys, 124 routes) and is already verified for Vercel (see its `DEPLOYMENT.md`).

So the final config declares **one** service:

```json
{
  "$schema": "https://openapi.vercel.sh/vercel.json",
  "services": {
    "academy": {
      "root": "Dars-e-Nizami-Online-Academy",
      "framework": "nextjs",
      "buildCommand": "npm run build"
    }
  },
  "rewrites": [
    { "source": "/(.*)", "destination": { "service": "academy" } }
  ]
}
```

## Bindings: none — verified, not forgotten

Bindings exist for service-to-service calls. Verified by inspection of both apps: **no service calls another** — server routes talk to PostgreSQL directly via `DATABASE_URL`; every client-side `fetch()` is a relative path (`/api/...`); there are no hardcoded hosts, docker-compose names, or absolute API URLs. (The only `localhost` references are the sandbox Postgres fallback in `src/server/db.ts` and `NEXT_PUBLIC_SITE_URL` fallbacks in `robots.ts`/`sitemap.ts` — both env-driven and documented.) No code changes were therefore needed for routing: the app is mounted at `/` with no path prefix, exactly as its routes expect.

## Brand rename (surgical)

- EN: `Dars-e-Nizami Online Academy` → `IQRA Academy` (36x)
- UR: `درسِ نظامی آن لائن اکیڈمی` → `اقرا اکیڈمی` (19x)
- package name → `iqra-academy` (3x)
- Applied to i18n sources (`messages/src/**`), docs headers, `README`/`AGENTS`, `schema.prisma`/`globals.css` comments; runtime bundles `messages/{en,ur}.json` **regenerated** via `scripts/i18n-build.mjs` — 2126 keys, EN-UR parity complete, 31 modules.
- **Intentionally NOT renamed:** curriculum/programme names (`Three-Year Dars-e-Nizami`, `تین سالہ درسِ نظامی`, and `درسِ نظامی` wherever it denotes the curriculum) and the `Dars-e-Nizami-Online-Academy/` directory (the service root).
- 58 replacements across 42 files via `scripts/rename-to-iqra.py`. No TypeScript/build re-run was needed — no code changed, only string constants in JSON/MD (JSON validity + i18n parity checked).

## To activate on Vercel (after merge)

1. Vercel project → Settings → General → **Root Directory → repository root** (must not stay `Dars-e-Nizami-Online-Academy`, otherwise the root `vercel.json` is ignored).
2. Env vars (Production + Preview + Development): `DATABASE_URL` (pooled, `?sslmode=require`), `NEXT_PUBLIC_SITE_URL`.
3. First deploy → check `https://<domain>/api/health`.

## Security reminders (outside this PR's scope)

- The repo is **public** and still contains `pgenv/` (a full PostgreSQL data dir with user emails + password hashes) and a tracked `.env` — see DEPLOYMENT.md "Repository hygiene". Recommend: make the repo private, untrack + purge history, rotate passwords.
- A Vercel token was pasted in chat — rotate it.

## Please confirm

1. **Service name** `academy` OK (single service)?
2. **Public/internal**: `academy` public at `/`; the stale root snapshot **not deployed at all** — correct? (Alternative: also expose it somewhere like `/legacy`, but it would need build fixes + a basePath, and is not recommended.)
3. **Bindings**: none, because no service-to-service calls exist — agreed?
4. Rename kept **curriculum names** ("Dars-e-Nizami" as the syllabus) and the **directory name** — should the directory also be renamed (e.g. `iqra-academy/`)? Not done here to keep this PR zero-risk.
