import type { Metadata } from "next";
import Link from "next/link";
import { PROGRAMMES } from "@/data/programmes";
import { ProgramCard } from "@/components/learn/ProgramCard";
import { DataTable } from "@/components/ui/DataTable";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";

export const metadata: Metadata = {
  title: "نصابی پروگرام",
  description: "چار نصابی خاندان — تین، پانچ، سات/آٹھ اور پندرہ سالہ درسِ نظامی کے مستقل پروگرام۔",
};

export default function CurriculaPage() {
  return (
    <div dir="rtl" lang="ur" className="mx-auto max-w-6xl px-4 py-10">
      <Breadcrumbs items={[{ label: "ہوم", href: "/" }, { label: "نصاب" }]} />

      <header className="mb-8">
        <h1 className="text-3xl font-bold text-primary">درسِ نظامی کے نصابی پروگرام</h1>
        <p className="mt-3 max-w-3xl text-base leading-8 text-ink-muted">
          اکیڈمی کے چار نصابی خاندان — ہر پروگرام کا اپنا نصابی ڈھانچہ، تعلیمی سال، مضامین،
          کتابیں، اسباق، مقاصد اور امتحانات ہیں۔ ادارے سے تصدیق شدہ نصاب اور اکیڈمی کا مرتب
          کردہ نصاب واضح طور پر الگ نشان زد کیا جاتا ہے۔
        </p>
      </header>

      <div className="grid gap-5 md:grid-cols-2">
        {PROGRAMMES.map((p) => (
          <ProgramCard key={p.slug} programme={p} />
        ))}
      </div>

      <section className="mt-12">
        <h2 className="mb-4 flex items-center gap-3 text-2xl font-bold text-primary">
          <span aria-hidden className="gold-rule inline-block w-10" />
          پروگراموں کا موازنہ
        </h2>
        <DataTable
          caption="سات اور آٹھ سالہ نصاب مستقل پروگرام ہیں — ایک دوسرے کا نام بدلا ہوا نسخہ نہیں۔"
          columns={[
            { key: "name", header: "پروگرام" },
            { key: "years", header: "مدت" },
            { key: "class", header: "نوعیت" },
            { key: "focus", header: "نصابی مرکز" },
          ]}
          rows={PROGRAMMES.map((p) => ({
            name: (
              <Link href={`/programmes/${p.slug}`} className="font-bold text-primary hover:underline">
                {p.nameUr}
              </Link>
            ),
            years: `${p.durationYears} سال`,
            class: p.classificationLabelUr,
            focus: p.years[0]?.focusUr ?? "—",
          }))}
        />
      </section>

      <section className="mt-10 rounded-lg border border-accent/40 bg-accent/5 px-5 py-5">
        <h3 className="text-lg font-bold text-accent">سات / آٹھ سالہ کی مستقلیت</h3>
        <p className="mt-2 text-base leading-8">
          سات سالہ (Variant 1) اور آٹھ سالہ (Variant 2) نصاب ایک خاندان کے اندر دو{" "}
          <strong>مستقل اور الگ</strong> پروگرام ہیں — ان کے سال، مضامین، کتابیں، اسباق، مقاصد
          اور امتحانات الگ ریکارڈز میں محفوظ ہیں۔ آٹھ سالہ نصاب میں عربی علوم، فقہ اور
          کلاسیکی علوم کے لیے اضافی وقت اور دورۂ حدیث کا تفصیلی مرحلہ شامل ہے۔
        </p>
        <div className="mt-4 flex flex-wrap gap-3">
          <Link href="/programmes/seven-year" className="rounded-md bg-primary px-5 py-2 text-base text-on-primary hover:bg-primary-soft">
            سات سالہ دیکھیں
          </Link>
          <Link href="/programmes/eight-year" className="rounded-md border border-primary/40 px-5 py-2 text-base text-primary hover:bg-primary/10">
            آٹھ سالہ دیکھیں
          </Link>
        </div>
      </section>
    </div>
  );
}
