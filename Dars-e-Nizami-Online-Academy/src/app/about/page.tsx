import type { Metadata } from "next";
import Link from "next/link";
import { listProgrammes, listBooks } from "@/server/queries/catalog";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Callout } from "@/components/ui/Callout";
import { ACADEMIC_DISCLAIMER, ACADEMIC_PHILOSOPHY } from "@/data/site";

export const metadata: Metadata = {
  title: "تعارفِ اکیڈمی",
  description:
    "درسِ نظامی آن لائن اکیڈمی کا تعارف — مقصد، تعلیمی طریقہ، علمی اصول اور نصابی ڈھانچا۔",
};

export default async function AboutPage() {
  const [programmes, books] = await Promise.all([listProgrammes(), listBooks()]);

  return (
    <div dir="rtl" lang="ur" className="mx-auto max-w-4xl px-4 py-10">
      <Breadcrumbs items={[{ label: "ہوم", href: "/" }, { label: "تعارفِ اکیڈمی" }]} />

      <header className="mb-8">
        <h1 className="text-3xl font-bold text-primary">تعارفِ اکیڈمی</h1>
        <p className="mt-3 text-base leading-9 text-ink-muted">
          درسِ نظامی آن لائن اکیڈمی ایک مکمل آن لائن دینی تعلیمی ادارہ ہے — عمومی تعلیمی
          نظام (LMS) نہیں۔ یہاں روایتی درسِ نظامی کا نصاب مکمل تحریری صورت میں پیش کیا
          جاتا ہے: اصل عربی متون، فوری اردو ترجموں، تفصیلی تشریحوں، مشقوں اور امتحانات کے
          ساتھ۔
        </p>
      </header>

      <section className="mb-10 space-y-4">
        <h2 className="flex items-center gap-3 text-2xl font-bold text-primary">
          <span aria-hidden className="gold-rule inline-block w-10" />
          ہمارا مقصد
        </h2>
        <p className="text-base leading-9 text-ink-muted">
          برصغیر کے روایتی مدارس کا علمی سرمایہ — جو صدیوں سے اہلِ سنت وجماعت کے درسِ نظامی
          میں پڑھایا جاتا رہا ہے — کو مکمل، مستند اور قابلِ فهم انداز میں آن لائن دستیاب
          کرنا، تاکہ ہر وہ طالبِ علم جو مدرسے میں داخلہ نہیں لے سکتا، اُسے وہی علمی معیار
          اور ترتیب میسر ہو۔
        </p>
        <p className="text-base leading-9 text-ink-muted">
          اہم تعلیمی زبان <strong>اردو</strong> ہے۔ <strong>عربی</strong> اصل متون اصل
          صورت میں محفوظ رہتے ہیں اور ان کے فوراً نیچے اردو ترجمہ درج ہوتا ہے۔{" "}
          <strong>انگریزی</strong> صرف معاون زبان ہے۔
        </p>
      </section>

      <section className="mb-10">
        <h2 className="mb-4 flex items-center gap-3 text-2xl font-bold text-primary">
          <span aria-hidden className="gold-rule inline-block w-10" />
          {ACADEMIC_PHILOSOPHY.title}
        </h2>
        <div className="space-y-4">
          {ACADEMIC_PHILOSOPHY.paragraphs.map((p) => (
            <p key={p.slice(0, 24)} className="text-base leading-9 text-ink-muted">
              {p}
            </p>
          ))}
        </div>
      </section>

      <section className="mb-10">
        <h2 className="mb-4 flex items-center gap-3 text-2xl font-bold text-primary">
          <span aria-hidden className="gold-rule inline-block w-10" />
          تعلیمی ڈھانچا — ایک نظر میں
        </h2>
        <ul className="space-y-2 text-base leading-8 text-ink-muted">
          <li>
            <strong className="text-ink">{programmes.length} مستقل نصابی پروگرام</strong> — تین،
            پانچ، سات، آٹھ اور پندرہ سالہ (سات اور آٹھ سالہ دو الگ الگ وارینٹ)۔
          </li>
          <li>
            <strong className="text-ink">۲۲ علومِ اسلامیہ</strong> کا عالمی کیٹلاگ — ہر
            پروگرام میں سال بہ سال الگ تفصیل کے ساتھ۔
          </li>
          <li>
            <strong className="text-ink">{books.length} تصدیق شدہ کلاسیکی کتابیں</strong> —
            مشترک کتابی کیٹلاگ، ہر پروگرام اپنی سالانہ ترتیب کے ساتھ۔
          </li>
          <li>
            <strong className="text-ink">امتحانی نظام</strong> — سولہ اقساط کے سوالات،
            خودکار اور استاد کی تصحیح کے ساتھ۔
          </li>
        </ul>
        <p className="mt-4">
          <Link href="/curricula" className="font-bold text-accent hover:underline">
            نصاب کے صفحے پر مکمل تفصیل دیکھیے →
          </Link>
        </p>
      </section>

      <Callout variant="important" title="علمی وابستگی">
        {ACADEMIC_DISCLAIMER}
      </Callout>
    </div>
  );
}
