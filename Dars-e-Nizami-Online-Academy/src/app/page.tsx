import Link from "next/link";
import { PROGRAMMES } from "@/data/programmes";
import { SUBJECTS } from "@/data/subjects";
import { BOOKS } from "@/data/books";
import { lessonBySlug } from "@/data/lessons";
import { ProgramCard } from "@/components/learn/ProgramCard";
import { SubjectCard, BookCard } from "@/components/learn/Cards";
import { ACADEMIC_PHILOSOPHY, FAQS, HOW_IT_WORKS } from "@/data/site";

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

export default function HomePage() {
  const demoLesson = lessonBySlug("mizan-as-sarf-01")!;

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
              href="/programmes/seven-year/years/1"
              className="rounded-md border border-accent/60 px-7 py-3 text-lg transition-colors hover:bg-white/10"
            >
              تعلیم شروع کریں
            </Link>
          </div>
        </div>
      </section>

      {/* ===== Four programme families ===== */}
      <section className="mx-auto max-w-6xl px-4 py-14">
        <SectionHeading title="نصابی پروگرام" href="/curricula" />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-2">
          {PROGRAMMES.filter((p) => p.slug !== "eight-year").map((p) => (
            <ProgramCard
              key={p.slug}
              programme={p.slug === "seven-year"
                ? { ...p, nameUr: "سات / آٹھ سالہ درسِ نظامی", durationYears: 7, years: p.years }
                : p}
            />
          ))}
        </div>
        <p className="mt-4 rounded-md border border-line bg-surface-alt/50 px-4 py-3 text-sm leading-7 text-ink-muted">
          سات سالہ اور آٹھ سالہ نصاب <strong>دو مستقل اور الگ پروگرام</strong> ہیں — تفصیلی موازنہ{" "}
          <Link href="/curricula" className="font-bold text-accent hover:underline">
            نصاب کے صفحے
          </Link>{" "}
          پر موجود ہے۔
        </p>
      </section>

      {/* ===== Subjects preview ===== */}
      <section className="bg-surface-alt/50 py-14">
        <div className="mx-auto max-w-6xl px-4">
          <SectionHeading title="علومِ اسلامیہ" href="/subjects" />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {SUBJECTS.slice(0, 8).map((s) => (
              <SubjectCard key={s.slug} subject={s} />
            ))}
          </div>
        </div>
      </section>

      {/* ===== Library highlights ===== */}
      <section className="mx-auto max-w-6xl px-4 py-14">
        <SectionHeading title="کتب خانے کی منتخب کتابیں" href="/library" />
        <div className="grid gap-4 md:grid-cols-3">
          {BOOKS.slice(0, 3).map((b) => (
            <BookCard key={b.slug} book={b} />
          ))}
        </div>
      </section>

      {/* ===== How learning works ===== */}
      <section className="bg-surface-alt/50 py-14">
        <div className="mx-auto max-w-6xl px-4">
          <SectionHeading title="تعلیم کیسے ہوتی ہے" />
          <ol className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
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

      {/* ===== Featured lesson ===== */}
      <section className="mx-auto max-w-6xl px-4 py-14">
        <SectionHeading title="خصوصی سبق — نمونہ مطالعہ" />
        <div className="grid gap-4 md:grid-cols-2">
          <Link
            href={`/read/${demoLesson.slug}`}
            className="rounded-lg border border-accent/40 bg-surface-raised p-6 shadow-card transition-shadow hover:shadow-raised"
          >
            <span className="rounded-full bg-warning/10 px-3 py-1 text-xs font-bold text-warning">
              ڈیمانسٹریشن
            </span>
            <h3 className="mt-3 text-xl font-bold text-primary">{demoLesson.titleUr}</h3>
            <p className="mt-2 text-base leading-8 text-ink-muted">
              میزان الصرف کا پہلا سبق — عربی متن، فوری اردو ترجمہ، تفصیلی تشریح، جدولِ تصریف،
              الفاظ اور مشقیں۔ ایڈجسٹ کریں: متن کا سائز، سطری فاصلہ، شبانی مطالعہ۔
            </p>
            <span className="mt-4 inline-block rounded-md bg-primary px-5 py-2 text-base text-on-primary">
              سبق پڑھیں
            </span>
          </Link>
          <Link
            href="/exam/mizan-as-sarf-01"
            className="rounded-lg border border-line bg-surface-raised p-6 shadow-card transition-shadow hover:shadow-raised"
          >
            <span className="rounded-full bg-accent/10 px-3 py-1 text-xs font-bold text-accent">
              نمونہ امتحان
            </span>
            <h3 className="mt-3 text-xl font-bold text-primary">علمِ صرف — ابتدائی جانچ</h3>
            <p className="mt-2 text-base leading-8 text-ink-muted">
              چھ سوالات کا نمونہ امتحان — متبادل، درست/غلط، خالی جگہ اور ترجمہ کی اقساط کے ساتھ،
              وقت کا حساب اور ہر سوال کی وضاحت۔
            </p>
            <span className="mt-4 inline-block rounded-md bg-primary px-5 py-2 text-base text-on-primary">
              امتحان دیکھیں
            </span>
          </Link>
        </div>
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
        </div>
      </section>
    </div>
  );
}
