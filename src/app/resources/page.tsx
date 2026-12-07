import type { Metadata } from "next";
import Link from "next/link";
import { listVideos, listPublishedLessons } from "@/server/queries/catalog";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { EmptyState } from "@/components/ui/EmptyState";
import { Callout } from "@/components/ui/Callout";

export const metadata: Metadata = {
  title: "تعلیمی وسائل",
  description:
    "اختیاری تعلیمی وسائل — ویڈیو، مطالعہ کے اوزار اور امدادی مواد۔ تحریری اسباق بنیادی ذریعہ ہیں۔",
};

export default async function ResourcesPage() {
  const [videos, lessons] = await Promise.all([listVideos(24), listPublishedLessons(12)]);

  return (
    <div dir="rtl" lang="ur" className="mx-auto max-w-5xl px-4 py-10">
      <Breadcrumbs items={[{ label: "ہوم", href: "/" }, { label: "تعلیمی وسائل" }]} />

      <header className="mb-8">
        <h1 className="text-3xl font-bold text-primary">تعلیمی وسائل</h1>
        <p className="mt-3 max-w-3xl text-base leading-8 text-ink-muted">
          اکیڈمی کا بنیادی تعلیمی ذریعہ <strong>مکمل تحریری اسباق</strong> ہیں — ویڈیو
          وغیرہ صرف اختیاری امداد ہیں اور کبھی تحریری سبق کی جگہ نہیں لے سکتے۔
        </p>
      </header>

      <section className="mb-10">
        <h2 className="mb-4 flex items-center gap-3 text-xl font-bold text-primary">
          <span aria-hidden className="gold-rule inline-block w-8" />
          مطالعے کے اوزار (ہر سبق میں دستیاب)
        </h2>
        <ul className="grid gap-3 sm:grid-cols-2">
          <li className="rounded-lg border border-line bg-surface-raised px-5 py-4 shadow-card">
            <h3 className="text-base font-bold text-primary">متن کا سائز اور سطری فاصلہ</h3>
            <p className="mt-1 text-sm leading-7 text-ink-muted">
              مطالعہ کے دوران عربی اور اردو متن کا سائز اور سطری فاصلہ اپنی ضرورت کے
              مطابق ایڈجسٹ کیجیے۔
            </p>
          </li>
          <li className="rounded-lg border border-line bg-surface-raised px-5 py-4 shadow-card">
            <h3 className="text-base font-bold text-primary">شبانی مطالعہ (Night Mode)</h3>
            <p className="mt-1 text-sm leading-7 text-ink-muted">
              ہر تھیم میں شبانی مطالعہ کا انداز دستیاب ہے۔
            </p>
          </li>
          <li className="rounded-lg border border-line bg-surface-raised px-5 py-4 shadow-card">
            <h3 className="text-base font-bold text-primary">نشانیاں اور ذاتی نوٹس</h3>
            <p className="mt-1 text-sm leading-7 text-ink-muted">
              اکاؤنٹ کے ساتھ ہر سبق پر نشانیاں اور ذاتی نوٹس محفوظ ہوتے ہیں —{" "}
              <Link href="/notes" className="font-bold text-accent hover:underline">
                ذاتی نوٹس
              </Link>
            </p>
          </li>
          <li className="rounded-lg border border-line bg-surface-raised px-5 py-4 shadow-card">
            <h3 className="text-base font-bold text-primary">بلا رکاوٹ مطالعہ</h3>
            <p className="mt-1 text-sm leading-7 text-ink-muted">
              Distraction-free mode میں صرف متن رہتا ہے، باقی سب کچھ چھپ جاتا ہے۔
            </p>
          </li>
        </ul>
      </section>

      <section className="mb-10">
        <h2 className="mb-4 flex items-center gap-3 text-xl font-bold text-primary">
          <span aria-hidden className="gold-rule inline-block w-8" />
          ویڈیو وسائل (اختیاری)
        </h2>
        {videos.length > 0 ? (
          <ul className="grid gap-3 sm:grid-cols-2">
            {videos.map((v) => (
              <li
                key={v.id}
                className="rounded-lg border border-line bg-surface-raised px-5 py-4 shadow-card"
              >
                <h3 className="text-base font-bold text-primary">{v.titleUr}</h3>
                {v.subject && <p className="mt-1 text-sm text-ink-muted">{v.subject.nameUr}</p>}
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState
            title="ابھی کوئی ویڈیو وسائل شائع نہیں"
            body="ویڈیو وسائل صرف تحریری اسباق کی تکمیل کے بعد، متن سے مطابقت کی تصدیق کے ساتھ شائع ہوتے ہیں۔"
          />
        )}
      </section>

      <section>
        <h2 className="mb-4 flex items-center gap-3 text-xl font-bold text-primary">
          <span aria-hidden className="gold-rule inline-block w-8" />
          شائع شدہ اسباق
        </h2>
        {lessons.length > 0 ? (
          <ul className="space-y-3">
            {lessons.map((l) => (
              <li key={l.id}>
                <Link
                  href={`/read/${l.uniqueLessonCode}`}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-line bg-surface-raised px-5 py-4 shadow-card hover:border-primary/40"
                >
                  <span className="text-base font-bold text-primary">{l.titleUr}</span>
                  <span className="text-sm text-ink-muted">
                    {l.book.titleUr} · {l.estimatedDurationMinutes} منٹ
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState title="ابھی کوئی سبق شائع نہیں" body="اسباق جائزے کے بعد مرحلہ وار شائع ہوتے ہیں۔" />
        )}
      </section>

      <div className="mt-8">
        <Callout variant="important" title="بنیادی اور امدادی کا فرق">
          تحریری اسباق مکمل تعلیم کی بنیاد ہیں؛ ویڈیو صرف سمجھانے میں مدد کے لیے ہے۔ کوئی
          بھی سبق صرف ویڈیو دیکھ کر مکمل نہیں سمجھا جاتا۔
        </Callout>
      </div>
    </div>
  );
}
