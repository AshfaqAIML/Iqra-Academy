# IQRA Academy — Application

The deployable Next.js application of the
[IQRA Academy](../README.md) monorepo: a complete online Islamic
educational institution — digital madrasa, Islamic library, reading engine,
examination system and educational publishing platform. **Urdu is the primary
instructional language** (`ur` locale); every Arabic source text is rendered
with its Urdu translation immediately beneath it.

The monorepo README covers the
[system architecture](../README.md#system-architecture),
[content production pipeline](../README.md#content-production-pipeline),
[editorial workflow](../README.md#editorial-workflow--quality-gates), the
[data model](../README.md#data-model) and current
[release status](../README.md#release-status). In-depth documents live in
[docs/](./docs).

## Quickstart

```bash
npm install          # also runs `prisma generate`

# embedded PostgreSQL (from the repo root): bash scripts/pg-ctl.sh start
# → postgres on 127.0.0.1:5433, database `darsacademy`

npx prisma migrate deploy
DATABASE_URL=postgresql://z@127.0.0.1:5433/darsacademy npx tsx prisma/seed.ts

# curriculum + catalogue + lesson pipeline (all idempotent)
npx tsx prisma/populate-catalog.ts
npx tsx prisma/populate-curriculum.ts
npx tsx prisma/populate-curriculum-mapping.ts
npx tsx prisma/populate-release1-syllabus.ts
npx tsx prisma/produce-lessons-p12.ts
npx tsx prisma/produce-release1-lessons.ts

npm run dev          # development
npm run build        # production build (prisma generate + next build)
npm start            # production server
```

`DATABASE_URL` is the only required environment variable (the sandbox fallback
`postgresql://z@127.0.0.1:5433/darsacademy` is built in). For hosted
deployments see [DEPLOYMENT.md](./DEPLOYMENT.md) — verified Vercel recipe.

## Layout

```text
src/app/[locale]/   public site, student area, reader, exams — ur/en routing
src/app/api/        55 route files (Zod-validated, RBAC, rate-limited, audited)
src/app/admin/      CMS — 12 screens (curriculum, library, lessons, reviews, import)
src/server/         cached catalog queries, domain services
prisma/             schema.prisma (64 models) · 11 migrations · content/ data
                    files · populate/produce scripts · lesson-production.ts
scripts/            verify-*.mjs audit suites (P9–P12, Release 1)
messages/           ur.json, en.json (next-intl)
docs/               architecture documents (incl. I18N_ARCHITECTURE.md)
```

## Admin access

Admin APIs and the CMS need a seeded admin user:

```bash
DEV_SUPERADMIN_EMAIL=… DEV_SUPERADMIN_PASSWORD=… npx tsx prisma/seed.ts
```

## Verification

```bash
node scripts/verify-i18n.mjs            # locale completeness
node scripts/verify-release1-syllabus.mjs
node scripts/verify-release1-lessons.mjs # topic coverage + workflow integrity
npm run build                           # 615 static pages currently
```

Monorepo-level suites (run from the repo root; they start their own servers):

```bash
node scripts/verify-ui.mjs              # full UI suite — 298 checks
node scripts/verify-api.mjs            # backend suite on a disposable DB — 114 checks
node scripts/m12-targeted-ui-check.mjs  # launch-readiness checks — security headers,
                                        #   360/375px overflow, source-validation card
```

**Final record (M12 close-out):** UI **298/298** · backend **114/114** ·
targeted **11/11** · build **615/615 pages, exit 0**. Historical per-milestone
verification reports (UI and backend suites) are archived in
[`../download/`](../download) as `prompt-*-verification-report.md`.
