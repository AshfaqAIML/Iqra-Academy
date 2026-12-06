import type { Metadata } from "next";
import Link from "next/link";
import {
  listProgrammes,
  listSubjects,
  listBooks,
  listPublishedLessons,
  listVideos,
  programmeSlug,
} from "@/server/queries/catalog";
import { SubjectCard, BookCard } from "@/components/learn/Cards";
import { ACADEMIC_PHILOSOPHY, FAQS, HOW_IT_WORKS } from "@/data/site";

export const metadata: Metadata = {
  title: "درسِ نظامی آن لائن اکیڈمی",
  description:
    "اہلِ سنت وجماعت کے مسلک پر مکمل تحریری تعلیم کے ساتھ آن لائن دینی ادارہ — چار نصابی پروگرام، عربی متون مع فوری اردو ترجمہ، امتحانات اور کلاسیکی کتب خانہ۔",
};

function SectionHeading({ title, href }: { title: string; href?: string }) {
  return (
    <div className="mb-6 flex items-end justify-between gap-4">
      <h2 className="flex items-center gap-3 text-2xl font-bold text-primary">
        <span aria-hidden className="gold-rule inline-block w-10" />
        {title}
      </h2>
      {href && (
        <Link href={href} className="text-base text-accent hover:underline">
          سب دیکھیں →
        </Link>
      )}
    </div>
  );
}

/** Programme card for the homepage four-programme section (Prompt 4 §2). */
function HomepageProgrammeCard({
  titleUr,
  titleEn,
  durationLabelUr,
  descriptionUr,
  targetLearnerUr,
  academicLevelUr,
  classificationUr,
  href,
  secondaryHref,
  secondaryLabelUr,
  statsUr,
}: {
  titleUr: string;
  titleEn: string;
  durationLabelUr: string;
  descriptionUr: string;
  targetLearnerUr: string;
  academicLevelUr: string;
  classificationUr: string;
  href: string;
  secondaryHref?: string;
  secondaryLabelUr?: string;
  statsUr: string;
}) {
  return (
    <article className="flex h-full flex-col rounded-lg border border-line bg-surface-raised p-6 shadow-card transition-shadow hover:shadow-raised">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <span className="rounded-full bg-primary/10 px-3 py-1 text-sm font-bold text-primary">
          {durationLabelUr}
        </span>
        <span className="rounded-full border border-accent/50 px-3 py-1 text-xs text-accent">
          {classificationUr}
        </span>
      </div>
      <h3 className="text-xl font-bold leading-9 text-primary">{titleUr}</h3>
      <p className="font-latin mt-1 text-sm text-ink-muted">{titleEn}</p>
      <p className="mt-3 flex-1 text-base leading-8 text-ink-muted">{descriptionUr}</p>
      <dl className="mt-4 space-y-1.5 border-t border-line/60 pt-4 text-sm">
        <div className="flex gap-2">
          <dt className="shrink-0 font-bold text-ink">مناسب طالبِ علم: </dt>
          <dd className="text-ink-muted">{targetLearnerUr}</dd>
        </div>
        <div className="flex gap-2">
          <dt className="shrink-0 font-bold text-ink">تعلیمی سطح: </dt>
          <dd className="text-ink-muted">{academicLevelUr}</dd>
        </div>
      </dl>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <span className="text-sm text-ink-muted">{statsUr}</span>
        <div className="flex gap-2">
          {secondaryHref && secondaryLabelUr && (
            <Link
              href={secondaryHref}
              className="rounded-md border border-primary/40 px-4 py-2 text-base text-primary transition-colors hover:bg-primary/5"
            >
              {secondaryLabelUr}
            </Link>
          )}
          <Link
            href={href}
            className="rounded-md bg-primary px-4 py-2 text-base text-on-primary transition-colors hover:bg-primary-soft"
          >
            پروگرام دیکھیں
          </Link>
        </div>
      </div>
    </article>
  );
}

export default async function HomePage() {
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

  return (
    <div dir="rtl" lang="ur">
      {/* ===== Hero ===== */}
      <section className="ornament-band bg-primary-deep text-header-ink">
        <div className="mx-auto max-w-6xl px-4 py-16 text-center md:py-24">
          <p className="font-arabic text-2xl leading-10 text-accent-strong">
            بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
          </p>
          <h1 className="mt-4 text-4xl font-bold leading-[1.9] md:text-5xl md:leading-[1.8]">
            درسِ نظامی آن لائن اکیڈمی
          </h1>
          <p className="font-latin mt-1 text-sm tracking-wide text-header-ink/70">
            Dars-e-Nizami Online Academy
          </p>
          <p className="mx-auto mt-6 max-w-2xl text-lg leading-9 text-header-ink/90">
            اہلِ سنت وجماعت کے مسلک پر، مکمل تحریری تعلیم کے ساتھ آن لائن دینی ادارہ — چار نصابی
            پروگرام، عربی متون مع فوری اردو ترجمہ، تفصیلی اسباق، امتحانات اور کلاسیکی کتب خانہ۔
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/curricula"
              className="rounded-md bg-accent px-7 py-3 text-lg font-bold text-white transition-colors hover:bg-accent-strong"
            >
              نصاب دیکھیں
            </Link>
            <Link
              href="/register"
              className="rounded-md border border-accent/60 px-7 py-3 text-lg transition-colors hover:bg-white/10"
            >
              تعلیم شروع کریں
            </Link>
          </div>
        </div>
      </section>

      {/* ===== Four programmes (Prompt 4 §2) ===== */}
      <section className="mx-auto max-w-6xl px-4 py-14">
        <SectionHeading title="نصابی پروگرام" href="/curricula" />
        <div className="grid gap-5 md:grid-cols-2">
          {threeYear && (
            <HomepageProgrammeCard
              titleUr={threeYear.titleUr}
              titleEn={threeYear.titleEn}
              durationLabelUr={`${threeYear.durationYears} سال`}
              descriptionUr={threeYear.descriptionUr}
              targetLearnerUr={threeYear.targetLearnerUr ?? "—"}
              academicLevelUr={threeYear.academicLevelUr ?? "—"}
              classificationUr={threeYear.recognitionStatusUr ?? "اکیڈمی کا مرتب کردہ"}
              href="/programmes/three-year"
              statsUr={`${threeYear._count.years} تعلیمی سال`}
            />
          )}
          {fiveYear && (
            <HomepageProgrammeCard
              titleUr={fiveYear.titleUr}
              titleEn={fiveYear.titleEn}
              durationLabelUr={`${fiveYear.durationYears} سال`}
              descriptionUr={fiveYear.descriptionUr}
              targetLearnerUr={fiveYear.targetLearnerUr ?? "—"}
              academicLevelUr={fiveYear.academicLevelUr ?? "—"}
              classificationUr={fiveYear.recognitionStatusUr ?? "اکیڈمی کا مرتب کردہ"}
              href="/programmes/five-year"
              statsUr={`${fiveYear._count.years} تعلیمی سال`}
            />
          )}
          {sevenYear && eightYear && (
            <HomepageProgrammeCard
              titleUr="سات / آٹھ سالہ درسِ نظامی"
              titleEn="Seven / Eight-Year Dars-e-Nizami"
              durationLabelUr="۷ / ۸ سال"
              descriptionUr="روایتی درسِ نظامی کے ڈھانچے پر مبنی دو مستقل وارینٹ — ایک ہی خاندان کے دو الگ نصاب، جن کے سال، مضامین اور کتابیں بالکل الگ ہیں۔"
              targetLearnerUr={sevenYear.targetLearnerUr ?? "—"}
              academicLevelUr={sevenYear.academicLevelUr ?? "—"}
              classificationUr={sevenYear.recognitionStatusUr ?? "روایتی ڈھانچے پر مبنی"}
              href="/programmes/seven-year"
              secondaryHref="/programmes/eight-year"
              secondaryLabelUr="آٹھ سالہ Variant"
              statsUr={`دو مستقل وارینٹ: ${sevenYear.durationYears} + ${eightYear.durationYears} سال`}
            />
          )}
          {fifteenYear && (
            <HomepageProgrammeCard
              titleUr={fifteenYear.titleUr}
              titleEn={fifteenYear.titleEn}
              durationLabelUr={`${fifteenYear.durationYears} سال`}
              descriptionUr={fifteenYear.descriptionUr}
              targetLearnerUr={fifteenYear.targetLearnerUr ?? "—"}
              academicLevelUr={fifteenYear.academicLevelUr ?? "—"}
              classificationUr={fifteenYear.recognitionStatusUr ?? "اکیڈمی کا مرحلہ جات نصاب"}
              href="/programmes/fifteen-year"
              statsUr={`${fifteenYear._count.years} تعلیمی سال · پانچ مراحل`}
            />
          )}
        </div>
      </section>

      {/* ===== Subject directory ===== */}
      <section className="bg-surface-alt/50 py-14">
        <div className="mx-auto max-w-6xl px-4">
          <SectionHeading title="علومِ اسلامیہ" href="/subjects" />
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
        <SectionHeading title="کلاسیکی کتب خانہ — منتخب کتابیں" href="/library" />
        <div className="grid gap-4 md:grid-cols-3">
          {books.slice(0, 3).map((b) => (
            <BookCard
              key={b.id}
              book={{
                slug: b.slug,
                titleAr: b.titleAr,
                titleUr: b.titleUr,
                authorNameUr: b.author.nameUr,
                descriptionUr: b.descriptionUr,
                languageLabelUr:
                  b.originalLanguage === "ARABIC" ? "عربی" : b.originalLanguage === "PERSIAN" ? "فارسی" : "اردو",
                levelLabelUr: b.academicImportanceUr,
                eraLabelUr: b.historicalPeriodUr,
                verified: b.verificationStatus === "VERIFIED",
              }}
            />
          ))}
        </div>
        <p className="mt-4 rounded-md border border-line bg-surface-alt/50 px-4 py-3 text-sm leading-7 text-ink-muted">
          کتب خانے میں {books.length} تصدیق شدہ کلاسیکی کتابیں اور {new Set(books.map((b) => b.author.nameUr)).size} مصنفین شامل ہیں — ہر کتاب اپنے علم کے ساتھ منسلک ہے۔
        </p>
      </section>

      {/* ===== How learning works (six steps) ===== */}
      <section className="bg-surface-alt/50 py-14">
        <div className="mx-auto max-w-6xl px-4">
          <SectionHeading title="تعلیم کیسے ہوتی ہے" />
          <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {HOW_IT_WORKS.map((step, i) => (
              <li key={step.title} className="rounded-lg border border-line bg-surface-raised p-5 shadow-card">
                <span className="grid size-10 place-items-center rounded-full bg-primary text-lg font-bold text-on-primary">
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
      <section className="ornament-band bg-primary-deep py-14 text-header-ink">
        <div className="mx-auto max-w-4xl px-4">
          <h2 className="flex items-center gap-3 text-2xl font-bold text-accent-strong">
            <span aria-hidden className="gold-rule inline-block w-10" />
            {ACADEMIC_PHILOSOPHY.title}
          </h2>
          <div className="mt-4 space-y-4">
            {ACADEMIC_PHILOSOPHY.paragraphs.map((p) => (
              <p key={p.slice(0, 24)} className="text-base leading-9 text-header-ink/90">
                {p}
              </p>
            ))}
          </div>
        </div>
      </section>

      {/* ===== Featured lessons & latest published ===== */}
      <section className="mx-auto max-w-6xl px-4 py-14">
        <SectionHeading title="شائع شدہ اسباق" href="/subjects" />
        {lessons.length > 0 ? (
          <div className="grid gap-4 md:grid-cols-2">
            {lessons.map((l) => (
              <Link
                key={l.id}
                href={`/read/${l.uniqueLessonCode}`}
                className="rounded-lg border border-accent/40 bg-surface-raised p-6 shadow-card transition-shadow hover:shadow-raised"
              >
                <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-bold text-primary">
                  {l.subject.nameUr}
                </span>
                <h3 className="mt-3 text-xl font-bold text-primary">{l.titleUr}</h3>
                <p className="mt-2 text-base leading-8 text-ink-muted">
                  {l.book.titleUr} · {l.book.author.nameUr} · تقریباً {l.estimatedDurationMinutes} منٹ
                </p>
                <span className="mt-4 inline-block rounded-md bg-primary px-5 py-2 text-base text-on-primary">
                  سبق پڑھیں
                </span>
              </Link>
            ))}
          </div>
        ) : (
          <p className="rounded-lg border border-dashed border-line px-5 py-6 text-center text-ink-muted">
            اسباق علمی و لسانی جائزے کے بعد مرحلہ وار شائع ہوتے ہیں۔
          </p>
        )}
      </section>

      {/* ===== Popular subjects ===== */}
      <section className="bg-surface-alt/50 py-14">
        <div className="mx-auto max-w-6xl px-4">
          <SectionHeading title="مقبول علوم" href="/subjects" />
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
        <SectionHeading title="تعلیمی وسائل" href="/resources" />
        {videos.length > 0 ? (
          <ul className="grid gap-4 md:grid-cols-3">
            {videos.map((v) => (
              <li key={v.id} className="rounded-lg border border-line bg-surface-raised p-5 shadow-card">
                <h3 className="text-base font-bold text-primary">{v.titleUr}</h3>
                <p className="mt-1 text-sm text-ink-muted">{v.channelName}</p>
              </li>
            ))}
          </ul>
        ) : (
          <p className="rounded-lg border border-dashed border-line px-5 py-6 text-center leading-8 text-ink-muted">
            تحریری اسباق بنیادی ذریعہ ہیں — اختیاری ویڈیو وسائل کا انتخاب جاری ہے۔ وسائل کا{" "}
            <Link href="/resources" className="font-bold text-accent hover:underline">
              مکمل صفحہ یہاں
            </Link>{" "}
            ہے۔
          </p>
        )}
      </section>

      {/* ===== FAQ ===== */}
      <section className="bg-surface-alt/50 py-14">
        <div className="mx-auto max-w-4xl px-4">
          <h2 className="mb-6 flex items-center gap-3 text-2xl font-bold text-primary">
            <span aria-hidden className="gold-rule inline-block w-10" />
            عام سوالات
          </h2>
          <div className="space-y-3">
            {FAQS.map((faq) => (
              <details
                key={faq.q}
                className="rounded-lg border border-line bg-surface-raised px-5 py-4 shadow-card"
              >
                <summary className="cursor-pointer text-base font-bold text-primary">{faq.q}</summary>
                <p className="mt-2 text-base leading-8 text-ink-muted">{faq.a}</p>
              </details>
            ))}
          </div>
          <p className="mt-6 text-center">
            <Link href="/faq" className="text-base text-accent hover:underline">
              تمام عام سوالات دیکھیں →
            </Link>
          </p>
        </div>
      </section>
    </div>
  );
}
