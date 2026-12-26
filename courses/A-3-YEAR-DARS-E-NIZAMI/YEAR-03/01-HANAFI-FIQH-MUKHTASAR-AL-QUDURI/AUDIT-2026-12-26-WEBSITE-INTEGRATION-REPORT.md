# مختصر القدوری — website اور Prisma integration audit

**تاریخ:** ٢٦ دسمبر ٢٠٢٦  
**Repository:** `AshfaqAIML/Iqra-Academy`  
**Branch:** `main`  
**دائرۂ کار:** ٤٧ Quduri lessons، دس typed source modules، Markdown manuscripts، website static SVG assets، image-aware renderer، Prisma production runner اور Year-03 database verifier۔

## خلاصۂ نتیجہ

| جزو | نتیجہ |
|---|---:|
| Quduri typed lessons | ٤٧ |
| Typed `IMAGE` blocks | ٤٧/٤٧ |
| Website public SVG copies | ٤٧ |
| Original-to-public Git blob SHA matches | ٤٧/٤٧ |
| Urdu alt text / captions | ٤٧/٤٧ |
| Arabic–Urdu passage pairs retained | ١٥١/١٥١ |
| Exercise blocks retained | ٤١٢ |
| Existing course content removed | ٠ |
| DB production run performed in this audit | نہیں |
| Production build / browser render performed | نہیں |

**Verdict:** The Quduri diagrams are now wired into all 47 typed lesson definitions and have local static website copies. The live lesson reader has a supported IMAGE rendering path. Database staging is configured to leave Year-03 lessons as DRAFT pending qualified review. Database seeding, TypeScript build, production rendering and public availability are not yet verified.

## What was integrated

### Static SVG assets

All 47 SVGs were copied without changing their contents from the chapter-specific source asset folders into:

`website/public/courses/mukhtasar-al-quduri/chapter-01/` through `chapter-10/`

A recursive Git tree comparison found:

- 47 original SVG assets;
- 47 website static copies;
- identical Git blob SHA for every original/copy pair.

Each typed `IMAGE` block uses a same-origin path such as:

`/courses/mukhtasar-al-quduri/chapter-09/chapter-09-mahr-right-and-minimum.svg`

The website does not need to fetch diagram files from GitHub raw URLs at runtime.

### Typed content

The shared `P12Block` union now includes:

`IMAGE { url, altUr, captionUr, licenseUr? }`

Every one of the 47 Quduri lessons has exactly one IMAGE block. Each image block has a local URL, descriptive Urdu alt text and Urdu caption. The new block is inserted immediately before that lesson's SUMMARY block; the preceding Arabic passage / Urdu translation sequence and its `arabicBlockOrder` values remain unchanged.

Post-edit structural read-back of all ten typed modules found:

- 47 lessons and 47 IMAGE blocks;
- 151 Arabic passages and 151 Urdu translations;
- 151 correct adjacent translation/index pairs;
- 412 existing exercises;
- 145 existing references;
- no missing image URLs, alt text or captions.

### Reader and renderer path

The current student route is:

`website/src/app/[locale]/read/[slug]/page.tsx`

It fetches a published lesson and passes ordered database rows to `LessonReader`. The reader uses `dbBlocksToLessonBlocks` in `src/lib/lessonSections.ts`, which already maps `IMAGE` to the renderer's `image` block shape. `LessonBlockRenderer.tsx` already renders that shape using a figure and image element. `SECTION_BLOCK_TYPES.ANALYSIS` already includes `IMAGE`.

The parallel `DbLessonBlocks.tsx` adapter has also been updated to map IMAGE blocks, so it will not silently discard diagrams if that adapter is used elsewhere.

**CMS validation:** The shared lesson-block Zod schema accepts IMAGE sources as either HTTP(S) URLs or safe root-relative public paths. The relative-path rule rejects protocol-relative URLs, backslashes, query/fragment suffixes, empty segments and `.`/`..` traversal segments. This lets an editor retain a path such as `/courses/mukhtasar-al-quduri/chapter-01/diagram.svg` when saving a lesson, rather than rejecting it as a non-absolute URL. The admin image field now shows both supported forms in its placeholder.

**Runtime limitation:** The code path is wired by inspection, but no Next.js runtime or browser test was executed in this audit. Actual SVG rendering, sizing and mobile layout must still be checked on the deployed Vercel site.

## Database-independent source verifier

A repeatable source-and-asset verifier has been added:

`website/scripts/verify-quduri-image-integration.ts`

Run from `website/`:

```bash
npm run verify:quduri-images
```

The script imports all ten actual Quduri typed lesson modules and the actual CMS `lessonBlockSchema`. It checks:

- 47 lesson codes and a continuous global `orderIndex` sequence;
- exactly one IMAGE block per lesson, with Urdu alt text and caption;
- safe local paths, SVG extensions, real file existence and realpath containment under the course public-assets directory;
- an exact one-to-one match between the 47 typed image paths and the 47 website SVG files;
- actual CMS schema acceptance of every local image payload and valid HTTP(S) URLs, plus rejection of protocol-relative, traversal, backslash, query/fragment, JavaScript and data URL inputs;
- IMAGE handling in both database-to-reader adapters, the shared renderer, section configuration, admin editor and CMS validator.

This verifier is independent of PostgreSQL and can run before database staging. It is committed but has **not yet been executed** in this GitHub-only audit because a local checkout with installed Node dependencies is not available here.

## Prisma staging and publication integrity

### Existing pipeline

- `populate-year03-syllabus.ts` creates the teaching chapter rows (Quduri orderIndex 101–110), modules and planned DRAFT lessons.
- `produce-year03-lessons.ts` imports all ten Quduri modules and sends 47 lessons through the shared `lesson-production.ts` content engine.
- The runner remaps Quduri chapter values 1–10 to DB teaching chapter indexes 101–110, preserving the existing 1–60 kitab inventory.
- The runner also stages the ten currently prepared Usul al-Shashi lessons.

### Publication-governance correction

The previous shared engine path automatically wrote review records and marked every produced lesson `PUBLISHED`, even where qualified scholarly review was expressly pending. That did not match the subject README's academic-release gate.

The shared engine now has an explicit `publish: false` mode. In this mode it:

1. upserts lesson metadata;
2. replaces lesson blocks atomically, including IMAGE blocks and Arabic–Urdu passage links;
3. creates the initial LessonVersion snapshot;
4. leaves publicationStatus as `DRAFT`;
5. does not create synthetic review approvals, ApprovalHistory publication transitions or a lesson.publish audit event.

The Year-03 runner uses `publish: false` for both Quduri and Shashi. It also fails safely if it encounters a lesson already in a non-DRAFT review/publication state, rather than silently rewriting it.

**Student visibility:** the student read page calls `getPublishedLesson`. Therefore DRAFT lessons are not student-visible until a qualified reviewer uses the real CMS review and publication workflow. This is intentional.

### Verifier update

`website/scripts/verify-year03-lessons.mjs` now checks:

- 47 Quduri and 10 Shashi lesson rows are DRAFT and none are PUBLISHED;
- each Quduri lesson has exactly one IMAGE block;
- each IMAGE URL is a safe local path under `website/public`;
- the corresponding SVG file exists on disk;
- Arabic/Urdu pairing, exercise counts, references, chapter inventory and module links remain valid;
- the two CurriculumVersion rows remain DRAFT;
- previous published releases remain preserved.

### Year-03 database staging safeguards

The two Year-03 write scripts and the database verifier now require an explicit `DATABASE_URL`; they no longer fall back to a hard-coded localhost database. The scripts load the local `.env` file through `dotenv/config`, but abort before creating a Prisma/Postgres client if the variable is absent.

Before any syllabus writes, the seeder checks that:
- every existing planned lesson is still DRAFT and belongs to the expected book and subject;
- no existing teaching chapter is referenced by a lesson already in review or publication;
- a matching CurriculumVersion is either absent or DRAFT (ACTIVE/ARCHIVED versions are never reset to DRAFT);
- assessment-requirement changes will not alter a programme that already has an ACTIVE curriculum version.

Planned lesson updates use a conditional database update scoped to `publicationStatus = DRAFT`. If a lesson changes state or its book/subject identity between preflight and update, the seeder stops rather than overwriting it. Existing DRAFT CurriculumVersions have only their notes refreshed; their status is not overwritten.

The shared `lesson-production.ts` engine now applies the same protection to draft-only production:
- metadata writes use `updateMany` with `publicationStatus = DRAFT` in the write predicate; the draft branch does not fall back to an unconditional upsert;
- the content-replacement transaction conditionally updates/locks the lesson row while it is still DRAFT, and checks the affected-row count before deleting any existing lesson blocks;
- if a review/publication transition wins the race before the transaction obtains the lock, the engine aborts before replacing blocks; if the content transaction obtains the lock first, the state transition waits until the replacement commits.

These protections are code-level safeguards. The latest database-independent hosted CI run confirms their source structure, but they have not been exercised against a live database in this audit.

Suggested local sequence (from `website/`), after setting the intended development database:

```bash
export DATABASE_URL="postgresql://USER:PASSWORD@HOST:5432/DATABASE"
npm run verify:quduri-images
npx tsx prisma/populate-year03-syllabus.ts
npx tsx prisma/produce-year03-lessons.ts
node scripts/verify-year03-lessons.mjs
npm run build
npm run lint
```

Replace the example connection string with the intended development database. The staging scripts and database verifier abort when `DATABASE_URL` is missing. These database/build/lint commands were **not executed** by this GitHub read/write audit.

## Database-independent image preflight and CI

The reusable preflight command is:

```bash
cd website
npm run verify:quduri-images
```

The verifier imports all ten typed Quduri lesson modules and the actual CMS Zod schema. It checks the 47 lesson IMAGE blocks, Urdu alt text/captions, safe local paths, one-to-one correspondence with the 47 public SVG assets, and the reader/editor mapping chain. It now also reads all ten learner-facing `*-LESSONS.md` files and verifies that:

- all 47 diagrams are embedded as Markdown images with descriptive alt text;
- every chapter Markdown image path exactly matches the typed lesson IMAGE paths for that chapter;
- every source SVG exists under the corresponding `assets/chapter-NN/` folder;
- each website public SVG is byte-for-byte identical to its original Markdown source asset.

A GitHub Actions workflow, `.github/workflows/quduri-image-integration.yml`, runs this database-independent check on relevant pushes and pull requests and can also be started manually from the Actions page. Hosted verification results:

- [Run #1](https://github.com/AshfaqAIML/Iqra-Academy/actions/runs/51951774938): **34 passed, 0 failed**.
- [Run #4](https://github.com/AshfaqAIML/Iqra-Academy/actions/runs/51951936553): **34 passed, 0 failed** after upgrading to `actions/checkout@v7.0.1` and `actions/setup-node@v7.2.0`, both using Node 24 runtimes.
- [Run #5](https://github.com/AshfaqAIML/Iqra-Academy/actions/runs/51951979582): **34 passed, 0 failed** on the documentation-updated repository state.
- [Run #9](https://github.com/AshfaqAIML/Iqra-Academy/actions/runs/51952714908): **41 passed, 0 failed**, including the new Year-03 staging-safety checks.
- [Run #10](https://github.com/AshfaqAIML/Iqra-Academy/actions/runs/51952726905): **41 passed, 0 failed** with the staging-script path checks included in the push workflow filter.
- [Run #11](https://github.com/AshfaqAIML/Iqra-Academy/actions/runs/51952762629): **41 passed, 0 failed** using the final workflow configuration: complete push and pull-request path filters, no placeholder `DATABASE_URL`, and a database-independent job.
- [Run #13](https://github.com/AshfaqAIML/Iqra-Academy/actions/runs/51952895676): **41 passed, 0 failed** on the latest documentation-updated repository state.
- [Run #17](https://github.com/AshfaqAIML/Iqra-Academy/actions/runs/51953431722): **45 passed, 0 failed**, adding the four race-safe DRAFT production-engine checks.

Each run installed dependencies with `npm ci` and executed `npm run verify:quduri-images`. The latest 41-check gate validates typed modules, all learner Markdown embeds, exact image-path correspondence, source/public SVG byte parity, the actual Zod schema, reader/editor wiring, explicit database-target requirements, DRAFT-only lesson update guards, curriculum-version protections, and the draft-only production mode. It does **not** run Prisma database staging, the Next.js production build, lint, or a deployed browser test; those release gates remain separate.


## Outstanding release gates

1. Run `npm run verify:quduri-images` from `website/`; then run syllabus population and draft-only lesson production against the intended development database.
2. Run `verify-year03-lessons.mjs` against that same database and retain its output.
3. Run TypeScript/Next.js build and lint.
4. Test all 47 SVGs on the actual lesson reader, including narrow/mobile layouts and light/dark themes.
5. Complete independent Hanafi scholarly review, printed-edition collation and source/hadith verification.
6. Only after review approval, publish lessons through the CMS state machine and verify public lesson routes.

## Conclusion

The source-to-website image path is now present in the repository: every one of the 47 learner lessons has a typed image block and a matching local SVG asset. The Prisma pipeline can stage those blocks in DRAFT without manufacturing scholarly approval. This audit does not claim that the database has been seeded, the site has been built or deployed, or the lessons are publicly published.
