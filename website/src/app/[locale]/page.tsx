import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { pickField, pickName, pickTitle, type AppLocale } from "@/i18n/content";
import {
  listProgrammes,
  listSubjects,
  listBooks,
  listPublishedLessons,
  listVideos,
  programmeSlug,
} from "@/server/queries/catalog";
import { SubjectCard, BookCard } from "@/components/learn/Cards";

interface PageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "meta" });
  return { title: t("title"), description: t("description") };
}

/** Section heading — the "view all" arrow follows the reading direction. */
function SectionHeading({ title, href, viewAll }: { title: string; href?: string; viewAll?: string }) {
  return (
    <div className="mb-6 flex items-end justify-between gap-4">
      <h2 className="flex items-center gap-3 text-2xl font-bold text-primary">
        <span aria-hidden className="gold-rule inline-block w-10" />
        {title}
      </h2>
      {href && viewAll && (
        <Link href={href} className="flex items-center gap-1.5 text-base text-accent hover:underline">
          {viewAll}
          <span aria-hidden className="rtl:hidden">→</span>
          <span aria-hidden className="ltr:hidden">←</span>
        </Link>
      )}
    </div>
  );
}

/** Programme card for the homepage four-programme section (Prompt 4 §2).
 *  Interface labels from the dictionaries; the row's own fields follow the
 *  recorded English values with Urdu fallback (§4 — recorded, never fabricated).
 *  Premium layer: emblem monogram + gilded hover border + lift. */
function HomepageProgrammeCard({
  title,
  titleSecondary,
  durationLabel,
  description,
  targetLearner,
  academicLevel,
  classification,
  href,
  secondaryHref,
  secondaryLabel,
  statsLabel,
  targetLearnerLabel,
  academicLevelLabel,
  viewProgrammeLabel,
}: {
  title: string;
  titleSecondary?: string;
  durationLabel: string;
  description: string;
  targetLearner: string;
  academicLevel: string;
  classification: string;
  href: string;
  secondaryHref?: string;
  secondaryLabel?: string;
  statsLabel: string;
  targetLearnerLabel: string;
  academicLevelLabel: string;
  viewProgrammeLabel: string;
}) {
  return (
    <article className="gilded lift reveal flex h-full flex-col rounded-lg border border-line bg-surface-raised p-6 shadow-card" data-reveal>
      <div className="mb-4 flex items-start justify-between gap-3">
        <span className="emblem grid size-14 shrink-0 place-items-center rounded-lg text-xl font-bold text-header-ink font-latin" aria-hidden>
          {durationLabel.replace(/[^0-9]+.*$/, "") || "٭"}
        </span>
        <div className="flex flex-col items-end gap-1.5">
          <span className="rounded-full bg-primary/10 px-3 py-1 text-sm font-bold text-primary">
            {durationLabel}
          </span>
          <span className="rounded-full border border-accent/50 px-3 py-0.5 text-xs text-accent">
            {classification}
          </span>
        </div>
      </div>
      <h3 className="text-xl font-bold leading-9 text-primary">{title}</h3>
      {titleSecondary && (
        <p className={`mt-1 text-sm text-ink-muted ${/[؀-ۿ]/.test(titleSecondary) ? "font-urdu" : "font-latin"}`}>
          {titleSecondary}
        </p>
      )}
      <p className={`mt-3 flex-1 text-base leading-8 text-ink-muted ${/[؀-ۿ]/.test(description) ? "font-urdu" : ""}`}>
        {description}
      </p>
      <dl className="mt-4 space-y-1.5 border-t border-line/60 pt-4 text-sm">
        <div className="flex gap-2">
          <dt className="shrink-0 font-bold text-ink">{targetLearnerLabel} </dt>
          <dd className={`text-ink-muted ${/[؀-ۿ]/.test(targetLearner) ? "font-urdu" : ""}`}>{targetLearner}</dd>
        </div>
        <div className="flex gap-2">
          <dt className="shrink-0 font-bold text-ink">{academicLevelLabel} </dt>
          <dd className={`text-ink-muted ${/[؀-ۿ]/.test(academicLevel) ? "font-urdu" : ""}`}>{academicLevel}</dd>
        </div>
      </dl>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <span className="text-sm text-ink-muted">{statsLabel}</span>
        <div className="flex gap-2">
          {secondaryHref && secondaryLabel && (
            <Link
              href={secondaryHref}
              className="rounded-md border border-primary/40 px-4 py-2 text-base text-primary transition-colors hover:bg-primary/5"
            >
              {secondaryLabel}
            </Link>
          )}
          <Link
            href={href}
            className="rounded-md bg-primary px-4 py-2 text-base text-on-primary transition-colors hover:bg-primary-soft"
          >
            {viewProgrammeLabel}
          </Link>
        </div>
      </div>
    </article>
  );
}

export default async function HomePage({ params }: PageProps) {
  const { locale: rawLocale } = await params;
  const locale = rawLocale as AppLocale;
  setRequestLocale(locale);

  const [t, tMeta, tHome, tAbout, tFaq] = await Promise.all([
    getTranslations({ locale, namespace: "common" }),
    getTranslations({ locale, namespace: "meta" }),
    getTranslations({ locale, namespace: "home" }),
    getTranslations({ locale, namespace: "about" }),
    getTranslations({ locale, namespace: "faq" }),
  ]);
  const [programmes, subjects, books, lessons, videos] = await Promise.all([
    listProgrammes(),
    listSubjects(),
    listBooks(),
    listPublishedLessons(6),
    listVideos(6),
  ]);

  const bySlug = new Map(programmes.map((p) => [programmeSlug(p.familyKey, p.variantKey), p]));
  const threeYear = bySlug.get("three-year");
  const fiveYear = bySlug.get("five-year");
  const sevenYear = bySlug.get("seven-year");
  const eightYear = bySlug.get("eight-year");
  const fifteenYear = bySlug.get("fifteen-year");

  const popularSubjects = [...subjects]
    .sort((a, b) => (b._count.lessons + b._count.primaryBooks) - (a._count.lessons + a._count.primaryBooks))
    .slice(0, 8);

  const card = tHome.raw("programmeCard") as Record<string, string>;

  // A DB row becomes a card: interface labels localised, data fields picked
  // per locale with honest fallback to the recorded original (§4).
  const rowToCard = (
    program: NonNullable<typeof threeYear>,
    extra?: { titleOverride?: string; descriptionOverride?: string; statsOverride?: string },
  ) => ({
    title: extra?.titleOverride ?? pickTitle(locale, program),
    titleSecondary:
      locale === "en" && !extra?.titleOverride ? program.titleUr : (program.titleEn ?? undefined),
    durationLabel: tHome("programmeCard.durationYears", { years: program.durationYears }),
    description: extra?.descriptionOverride ?? (pickField(locale, program.descriptionEn, program.descriptionUr) ?? ""),
    targetLearner: pickField(locale, program.targetLearnerEn, program.targetLearnerUr) ?? "—",
    academicLevel: pickField(locale, program.academicLevelEn, program.academicLevelUr) ?? "—",
    classification: pickField(locale, program.recognitionStatusEn, program.recognitionStatusUr) ?? card.academyDesigned,
    statsLabel: extra?.statsOverride ?? tHome("programmeCard.educationalYears", { count: program._count.years }),
  });
  const cardLabels = {
    targetLearnerLabel: card.targetLearner,
    academicLevelLabel: card.academicLevel,
    viewProgrammeLabel: card.viewProgramme,
  };

  return (
    <div>
      {/* ===== Hero — premium atmospheric composition ===== */}
      <section className="ornament-band atmosphere spotlight relative overflow-hidden text-header-ink">
        {/* layered geometric artwork — arch + mihrab lines, gold, very quiet */}
        <svg
          aria-hidden
          className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.14]"
          viewBox="0 0 1440 640"
          preserveAspectRatio="xMidYMax slice"
        >
          <g fill="none" stroke="currentColor" strokeWidth="1.1" className="text-accent-strong">
            {/* pointed-arch gallery */}
            <path d="M120 640V330c0-72 58-130 130-130s130 58 130 130v310" />
            <path d="M155 640V350c0-53 42-95 95-95s95 42 95 95v290" />
            <path d="M1060 640V330c0-72 58-130 130-130s130 58 130 130v310" />
            <path d="M1095 640V350c0-53 42-95 95-95s95 42 95 95v290" />
            {/* central mihrab */}
            <path d="M620 640V260c0-66 45-120 100-120s100 54 100 120v380" />
            <path d="M650 640V300c0-50 35-90 70-90s70 40 70 90v340" />
            {/* star rosettes */}
            <g transform="translate(720 560)">
              <path d="M0-34 10-10 34 0 10 10 0 34-10 10-34 0-10-10Z" />
              <circle r="9" />
            </g>
            <g transform="translate(330 220)"><path d="M0-16 5-5 16 0 5 5 0 16-5 5-16 0-5-5Z" /></g>
            <g transform="translate(1110 220)"><path d="M0-16 5-5 16 0 5 5 0 16-5 5-16 0-5-5Z" /></g>
          </g>
        </svg>
        <div className="relative mx-auto max-w-6xl px-4 py-20 text-center md:py-28">
          <p dir="rtl" lang="ar" className="rise-in font-arabic text-2xl leading-10 text-accent-strong">
            بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
          </p>
          <h1 className="rise-in rise-in-delay-1 mt-5 text-4xl font-bold leading-[1.9] md:text-5xl md:leading-[1.8]">
            {tMeta("title")}
          </h1>
          <p className="rise-in rise-in-delay-1 mt-2 text-sm tracking-[0.22em] text-header-ink/70 font-latin uppercase">
            {tMeta("titleAlt")}
          </p>
          <hr className="gold-flow rise-in rise-in-delay-2 mx-auto mt-8 w-56" />
          <p className="rise-in rise-in-delay-2 mx-auto mt-8 max-w-2xl text-lg leading-9 text-header-ink/90">
            {tHome("heroLead")}
          </p>
          <div className="rise-in rise-in-delay-3 mt-9 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/curricula"
              className="rounded-md bg-accent px-8 py-3.5 text-lg font-bold text-white shadow-[0_10px_28px_-8px_color-mix(in_srgb,var(--pk-accent)_75%,transparent)] transition-all hover:translate-y-[-2px] hover:bg-accent-strong"
            >
              {tHome("ctaCurricula")}
            </Link>
            <Link
              href="/register"
              className="rounded-md border border-accent/60 bg-white/[0.06] px-8 py-3.5 text-lg backdrop-blur-sm transition-all hover:translate-y-[-2px] hover:bg-white/[0.12]"
            >
              {tHome("ctaStart")}
            </Link>
          </div>
        </div>
      </section>

      {/* ===== Four programmes (Prompt 4 §2) ===== */}
      <section className="mx-auto max-w-6xl px-4 py-14">
        <SectionHeading title={tHome("sections.programmes")} href="/curricula" viewAll={t("viewAll")} />
        <div className="grid gap-5 md:grid-cols-2">
          {threeYear && (
            <HomepageProgrammeCard
              href="/programmes/three-year"
              {...rowToCard(threeYear)}
              {...cardLabels}
            />
          )}
          {fiveYear && (
            <HomepageProgrammeCard
              href="/programmes/five-year"
              {...rowToCard(fiveYear)}
              {...cardLabels}
            />
          )}
          {sevenYear && eightYear && (
            <HomepageProgrammeCard
              href="/programmes/seven-year"
              secondaryHref="/programmes/eight-year"
              secondaryLabel={tHome("programmeCard.eightYearVariant")}
              {...rowToCard(sevenYear, {
                titleOverride: tHome("programmeCard.sevenEightTitle"),
                descriptionOverride: tHome("programmeCard.sevenEightDescription"),
                statsOverride: tHome("programmeCard.twoVariants", {
                  a: sevenYear.durationYears,
                  b: eightYear.durationYears,
                }),
              })}
              {...cardLabels}
            />
          )}
          {fifteenYear && (
            <HomepageProgrammeCard
              href="/programmes/fifteen-year"
              {...rowToCard(fifteenYear, {
                statsOverride: tHome("programmeCard.yearsAndStages", { years: fifteenYear._count.years }),
              })}
              {...cardLabels}
            />
          )}
        </div>
      </section>

      {/* ===== Subject directory ===== */}
      <section className="aurora-band py-14">
        <div className="mx-auto max-w-6xl px-4">
          <SectionHeading title={tHome("sections.subjects")} href="/subjects" viewAll={t("viewAll")} />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {subjects.slice(0, 8).map((s) => (
              <SubjectCard
                key={s.id}
                subject={s}
                bookCount={s._count.primaryBooks}
                lessonCount={s._count.lessons}
              />
            ))}
          </div>
        </div>
      </section>

      {/* ===== Classical library (featured books) ===== */}
      <section className="mx-auto max-w-6xl px-4 py-14">
        <SectionHeading title={tHome("sections.libraryFeatured")} href="/library" viewAll={t("viewAll")} />
        <div className="grid gap-4 md:grid-cols-3">
          {books.slice(0, 3).map((b) => (
            <BookCard
              key={b.id}
              book={{
                slug: b.slug,
                titleAr: b.titleAr,
                titleUr: b.titleUr,
                titleEn: b.titleEn,
                authorNameUr: b.author.nameUr,
                authorNameEn: b.author.nameEn,
                descriptionUr: b.descriptionUr,
                originalLanguage: b.originalLanguage,
                levelLabel: locale === "ur" ? b.academicImportanceUr : null,
                eraLabel: b.historicalPeriodUr,
                verified: b.verificationStatus === "VERIFIED",
              }}
            />
          ))}
        </div>
        <p className="mt-4 rounded-md border border-line bg-surface-alt/50 px-4 py-3 text-sm leading-7 text-ink-muted">
          {tHome("libraryStats", {
            books: books.length,
            authors: new Set(books.map((b) => b.author.nameUr)).size,
          })}
        </p>
      </section>

      {/* ===== How learning works (six steps) ===== */}
      <section className="aurora-band py-14">
        <div className="mx-auto max-w-6xl px-4">
          <SectionHeading title={tHome("sections.howLearning")} />
          <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {(tHome.raw("howItWorks") as { title: string; body: string }[]).map((step, i) => (
              <li key={step.title} className="reveal gilded rounded-lg border border-line bg-surface-raised p-5 shadow-card" data-reveal>
                <span className="step-marker grid size-10 place-items-center rounded-full text-lg font-bold text-on-primary font-latin">
                  {i + 1}
                </span>
                <h3 className="mt-3 text-lg font-bold text-primary">{step.title}</h3>
                <p className="mt-2 text-sm leading-7 text-ink-muted">{step.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ===== Academic philosophy ===== */}
      <section className="ornament-band atmosphere py-14 text-header-ink">
        <div className="relative mx-auto max-w-4xl px-4">
          <h2 className="flex items-center gap-3 text-2xl font-bold text-accent-strong">
            <span aria-hidden className="gold-rule inline-block w-10" />
            {tAbout("philosophyTitle")}
          </h2>
          <div className="mt-4 space-y-4">
            {(tAbout.raw("philosophy") as string[]).map((p) => (
              <p key={p.slice(0, 24)} className="text-base leading-9 text-header-ink/90">
                {p}
              </p>
            ))}
          </div>
        </div>
      </section>

      {/* ===== Featured lessons & latest published ===== */}
      <section className="mx-auto max-w-6xl px-4 py-14">
        <SectionHeading title={tHome("sections.lessons")} href="/subjects" viewAll={t("viewAll")} />
        {lessons.length > 0 ? (
          <div className="grid gap-4 md:grid-cols-2">
            {lessons.map((l) => (
              <Link
                key={l.id}
                href={`/read/${l.uniqueLessonCode}`}
                className="lift reveal rounded-lg border border-accent/40 bg-surface-raised p-6 shadow-card" data-reveal
              >
                <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-bold text-primary">
                  {pickName(locale, l.subject)}
                </span>
                <h3 className="mt-3 text-xl font-bold text-primary font-urdu" dir="rtl" lang="ur">
                  {l.titleUr}
                </h3>
                <p className="font-urdu mt-2 text-base leading-8 text-ink-muted" dir="rtl" lang="ur">
                  {l.book.titleUr} · {l.book.author.nameUr} · {t("minutesApprox", { minutes: l.estimatedDurationMinutes ?? 0 })}
                </p>
                <span className="mt-4 inline-block rounded-md bg-primary px-5 py-2 text-base text-on-primary">
                  {tHome("readLesson")}
                </span>
              </Link>
            ))}
          </div>
        ) : (
          <p className="rounded-lg border border-dashed border-line px-5 py-6 text-center text-ink-muted">
            {tHome("lessonsEmpty")}
          </p>
        )}
      </section>

      {/* ===== Popular subjects ===== */}
      <section className="aurora-band py-14">
        <div className="mx-auto max-w-6xl px-4">
          <SectionHeading title={tHome("sections.popularSubjects")} href="/subjects" viewAll={t("viewAll")} />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {popularSubjects.map((s) => (
              <SubjectCard
                key={s.id}
                subject={s}
                bookCount={s._count.primaryBooks}
                lessonCount={s._count.lessons}
              />
            ))}
          </div>
        </div>
      </section>

      {/* ===== Educational resources ===== */}
      <section className="mx-auto max-w-6xl px-4 py-14">
        <SectionHeading title={tHome("sections.resources")} href="/resources" viewAll={t("viewAll")} />
        {videos.length > 0 ? (
          <ul className="grid gap-4 md:grid-cols-3">
            {videos.map((v) => (
              <li key={v.id} className="lift reveal rounded-lg border border-line bg-surface-raised p-5 shadow-card" data-reveal>
                <h3 className="font-urdu text-base font-bold text-primary" dir="rtl" lang="ur">{v.titleUr}</h3>
                <p className="mt-1 text-sm text-ink-muted font-latin">{v.channelName}</p>
              </li>
            ))}
          </ul>
        ) : (
          <p className="rounded-lg border border-dashed border-line px-5 py-6 text-center leading-8 text-ink-muted">
            {tHome("resourcesEmpty")}{" "}
            <Link href="/resources" className="font-bold text-accent hover:underline">
              {tHome("resourcesEmptyLink")}
            </Link>
          </p>
        )}
      </section>

      {/* ===== FAQ ===== */}
      <section className="aurora-band py-14">
        <div className="mx-auto max-w-4xl px-4">
          <h2 className="mb-6 flex items-center gap-3 text-2xl font-bold text-primary">
            <span aria-hidden className="gold-rule inline-block w-10" />
            {tHome("sections.faq")}
          </h2>
          <div className="space-y-3">
            {(tFaq.raw("items") as { q: string; a: string }[]).map((faq) => (
              <details
                key={faq.q}
                className="lift rounded-lg border border-line bg-surface-raised px-5 py-4 shadow-card"
              >
                <summary className="cursor-pointer text-base font-bold text-primary">{faq.q}</summary>
                <p className="mt-2 text-base leading-8 text-ink-muted">{faq.a}</p>
              </details>
            ))}
          </div>
          <p className="mt-6 text-center">
            <Link href="/faq" className="flex items-center justify-center gap-1.5 text-base text-accent hover:underline">
              {tHome("faqSeeAll")}
              <span aria-hidden className="rtl:hidden">→</span>
              <span aria-hidden className="ltr:hidden">←</span>
            </Link>
          </p>
        </div>
      </section>

      {/* ===== Final call to action ===== */}
      <section className="ornament-band atmosphere spotlight relative overflow-hidden py-16 text-header-ink md:py-20">
        <div className="relative mx-auto max-w-3xl px-4 text-center">
          <h2 className="text-3xl font-bold leading-[1.85] md:text-4xl md:leading-[1.8]">
            {tHome("finalCtaTitle")}
          </h2>
          <hr className="gold-flow mx-auto mt-7 w-56" />
          <p className="mx-auto mt-7 max-w-xl text-lg leading-9 text-header-ink/90">
            {tHome("finalCtaLead")}
          </p>
          <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/register"
              className="rounded-md bg-accent px-8 py-3.5 text-lg font-bold text-white shadow-[0_10px_28px_-8px_color-mix(in_srgb,var(--pk-accent)_75%,transparent)] transition-all hover:translate-y-[-2px] hover:bg-accent-strong"
            >
              {tHome("ctaStart")}
            </Link>
            <Link
              href="/curricula"
              className="rounded-md border border-accent/60 bg-white/[0.06] px-8 py-3.5 text-lg backdrop-blur-sm transition-all hover:translate-y-[-2px] hover:bg-white/[0.12]"
            >
              {tHome("ctaCurricula")}
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
