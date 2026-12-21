# Archive

This folder preserves superseded repository state. Nothing here is used by
the application, its build, or its deployment.

## prompts-1-7-root-snapshot/

The stale root-level project files from development prompts 1–7 — an early
copy of the app that predates the `Dars-e-Nizami-Online-Academy/` application
folder. It was never deployed (the root `vercel.json` declares only the
`academy` service, rooted at `Dars-e-Nizami-Online-Academy/`), and its build
could not succeed on a fresh clone (its `build` script lacked
`prisma generate`). See
[`Dars-e-Nizami-Online-Academy/DEPLOYMENT.md`](../Dars-e-Nizami-Online-Academy/DEPLOYMENT.md)
for the verified deployment.

Moved here unchanged from the repository root during the December 2026
restructuring so that the root matches the layout documented in the
top-level [`README.md`](../README.md). Contents:

- `.env` — old sandbox database path (dead; the live app reads its own
  environment configuration)
- `package.json`, `package-lock.json`, `bun.lock` — old sandbox lockfiles
- `next.config.ts`, `tsconfig.json`, `eslint.config.mjs`,
  `prisma7.config.ts`, `skills-lock.json` — old tool configs
- `prisma/` — early schema with 6 migrations (the live app carries 12)
- `public/` — default Next.js placeholder assets (an identical copy also
  ships inside the live app)

Do not build or deploy anything from this folder. The live, deployable
application is [`../Dars-e-Nizami-Online-Academy/`](../Dars-e-Nizami-Online-Academy).
