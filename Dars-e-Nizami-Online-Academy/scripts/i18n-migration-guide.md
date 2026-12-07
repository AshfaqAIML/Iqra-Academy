# i18n Migration Guide — Bilingual Platform (Urdu/English)

Read this COMPLETELY before touching any file. Project root:
`/home/z/my-project/Dars-e-Nizami-Online-Academy`.

The architecture is already in place: `next-intl` with `[locale]` routes (`/ur/...`,
`/en/...`), a composed proxy (`src/proxy.ts`: locale routing + private-area gate),
the `[locale]` layout (lang/dir/fonts + NextIntlClientProvider), a header
language switcher, and localized API errors. Your job: migrate YOUR assigned
pages/components to the dictionary system.

## Exemplars (READ THESE FIRST, follow their patterns exactly)

- `src/app/[locale]/page.tsx` — server page: params, setRequestLocale,
  getTranslations, generateMetadata, dictionary-driven sections, pickTitle/
  pickField for DB rows, Urdu content blocks with dir/lang, locale-aware arrows.
- `src/components/learn/Cards.tsx` — presentational components, useTranslations.
- `src/components/layout/SiteHeader.tsx` — client component, i18n Link.
- `messages/src/en/common.json` + `navigation.json` + `errors.json` — existing
  keys; REUSE them, never duplicate meaning.

## Core rules

1. **Imports**: `import { Link } from "@/i18n/navigation";` (NOT `next/link`).
   Client components may also need `useRouter`/`usePathname` from the same
   module. Server pages: `import { getTranslations, setRequestLocale } from "next-intl/server";`
   and `import { useTranslations, useLocale } from "next-intl";` in client components.
   `useTranslations` (sync) is ALSO valid inside non-async Server Components.
2. **Server page skeleton**:
   ```tsx
   interface PageProps { params: Promise<{ locale: string }>; }
   export async function generateMetadata({ params }: PageProps) {
     const { locale } = await params;
     const t = await getTranslations({ locale, namespace: "<module>" });
     return { title: t("<pageTitleKey>"), description: t("<pageDescKey>") };
   }
   export default async function XPage({ params }: PageProps) {
     const locale = (await params).locale as AppLocale;
     setRequestLocale(locale);
     const t = await getTranslations({ locale, namespace: "<module>" });
     // ...
   }
   ```
   `AppLocale` comes from `import { pickTitle, pickName, pickField, type AppLocale } from "@/i18n/content";`
   Pages with dynamic params keep their existing `generateStaticParams` and
   signature, adding `locale` to the awaited params (do NOT declare `locale` in
   generateStaticParams of the page — the [locale] layout provides it).
3. **Dictionaries**: add keys to `messages/src/en/<module>.json` AND
   `messages/src/ur/<module>.json`. The URDU values are the EXISTING strings
   from the file you migrate (copy them EXACTLY). The ENGLISH values are your
   translations — natural, professional, consistent. ICU placeholders:
   `"viewAll"`: `"{count} lessons"` / `"{count} اسباق"`. After EVERY dictionary
   change run `node scripts/i18n-build.mjs` — it must end with
   `OK — N keys, EN/UR parity complete`; if it fails, fix the parity gap.
   NEVER edit `messages/en.json` or `messages/ur.json` (they are generated).
   NEVER use next-intl `t.raw` for objects — build explicit `Record`s instead
   (typing requires string leaves; see Cards.tsx languages Record).
   NEVER use `t.rich` with callbacks in SERVER components (React 19 error);
   split the message into text + separate link element instead.
4. **DB rows, locale-picked fields** (`src/i18n/content.ts`):
   - `pickTitle(locale, row)` / `pickName(locale, row)` — titleUr/nameUr ↔ En.
   - `pickField(locale, row.someEn, row.someUr)` — nullable pairs.
   - English columns that exist: `CurriculumProgram.{titleEn, descriptionEn,
     recognitionStatusEn, targetLearnerEn, academicLevelEn}`, `Subject.nameEn`,
     `Book.titleEn`, `Author.nameEn`, `AcademicStage.titleEn`,
     `AcademicYear.titleEn`.
5. **CONTENT vs INTERFACE (THE MOST IMPORTANT RULE)**: interface labels
   (headings, buttons, table headers, breadcrumbs, empty states, instructions)
   are translated. SCHOLARLY CONTENT is NEVER translated and never fabricated:
   lesson blocks, Arabic passages, Urdu translations, book descriptions
   (`descriptionUr`), year/subject `objectivesUr`, `assessmentUr`,
   `entryRequirementsUr`, `depthOfStudyUr`, `completionRequirementsUr`,
   `revisionUnitsUr`, `examinationsUr`, lesson titles (`titleUr` of lessons),
   era/importance labels of books, teacher bio text. In the ENGLISH interface,
   render such Urdu content in a wrapper with `dir="rtl" lang="ur"` and class
   `font-urdu` (Arabic passages: `dir="rtl" lang="ar"` + `font-arabic`), and
   where a section is primarily Urdu academic prose, show the note
   `t("common.originalUrduContent")` ("This academic text is published in its
   original Urdu.") once near the section heading. In the URDU interface these
   blocks render exactly as before (body font is already Nastaliq).
6. **Direction (§3)**: REMOVE `dir="rtl" lang="ur"` from page/container
   wrappers (the layout sets `<html lang dir>`); KEEP them only on Urdu/Arabic
   CONTENT blocks as per rule 5. Replace direction-physical utilities with
   logical ones: `text-right`→`text-start`, `text-left`→`text-end`,
   `ml-*`→`ms-*`, `mr-*`→`me-*`, `pl-*`→`ps-*`, `pr-*`→`pe-*`,
   `left-*`→`start-*`, `right-*`→`end-*`, `border-r-*`→`border-s-*`,
   `text-right` on icons → `text-start`. Directional arrows/chevrons flip:
   `<span aria-hidden className="rtl:hidden">→</span><span aria-hidden className="ltr:hidden">←</span>`
   (chevron breadcrumbs: `‹` in RTL, `›` in LTR — see ui/Breadcrumbs.tsx).
   `border-s-4` style callouts are already logical.
7. **API error display (client forms)**: `import { apiErrorMessage } from "@/lib/api-error";`
   then `setError(apiErrorMessage(body) ?? t("errors.network"))` — wait, the
   dictionary namespaces are flat files; `errors.network` exists in the `errors`
   module: `useTranslations("errors")` then `t("network")`. Prefer showing
   `apiErrorMessage(body)`, fall back to `t("network")` from the `errors` module.
8. **Terminology (use EXACTLY, consistently)**:
   Dars-e-Nizami (درسِ نظامی), Ilm-us-Sarf, Ilm-un-Nahw, Fiqh, Usul-ul-Fiqh,
   Aqeedah, Tafsir, Hadith, Usul-ul-Hadith, Mantiq, Balagha — keep these
   scholarly terms transliterated (optionally glossed on first use, e.g.
   "Ilm-us-Sarf (Arabic morphology)"). Academy→اکیڈمی, curriculum→نصاب,
   programme→پروگرام, library→کتب خانہ, examination→امتحان, lesson→سبق,
   chapter→باب, book→کتاب, subject→مضمون, student→طالبِ علم, teacher→استاد,
   progress→پیش رفت, enrolment→اندراج/داخلہ, bookmark→نشانی, note→نوٹ,
   Search→تلاش, Sign in→داخل ہوں, Sign out→برآمد, Register→رجسٹریشن,
   Dashboard→ڈیش بورڈ, Save→محفوظ کیجیے, Cancel→منسوخ, Delete→حذف کیجیے,
   Edit→ترمیم, Add→شامل کیجیے, Status→حالت, Actions→کارروائیاں.
9. **Do NOT touch** (outside your assignment): `src/app/[locale]/layout.tsx`,
   `src/proxy.ts`, `src/i18n/*`, `src/components/layout/*`, `src/components/theme/*`,
   `src/components/ui/Breadcrumbs.tsx|ProgressBar|Callout|Modal|SearchBar|Sidebar`,
   `src/components/learn/Cards.tsx`, `src/server/**` (catalog.ts already
   exposes all En fields), `prisma/**`, `messages/en.json`, `messages/ur.json`,
   `package.json`, `next.config.ts`. If a component you need is broken for you,
   fix it ONLY if it is in your assignment; otherwise report it.
10. **Numbers**: keep `{n}` interpolation from data (never hard-code counts).
11. **Verification before you finish**:
    - `node scripts/i18n-build.mjs` → OK + parity.
    - `npx tsc --noEmit 2>&1 | grep -v '^\.next/'` → NO errors under `src/`.
    - The dev server is ALREADY RUNNING on port 3000 (do NOT restart or kill
      it). For each page you migrate: `curl -s -o /dev/null -w '%{http_code}' http://127.0.0.1:3000/en/<path>`
      and `/ur/<path>` — both must be 200 (auth-gated pages: expect 307 to
      login when no session; verify the redirect target starts with the right
      locale).
    - Report: files changed, dictionary keys added (per module), curl results,
      anything you could not translate and why.

## Existing dictionary modules and owners

about, accessibility, common, errors, faq, home, meta, navigation, themes —
maintained by the lead. You own YOUR new modules (and may extend `common` ONLY
by asking in your report — instead, prefer your own module namespace).
