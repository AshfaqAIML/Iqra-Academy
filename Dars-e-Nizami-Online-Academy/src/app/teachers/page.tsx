import type { Metadata } from "next";
import { listTeachers } from "@/server/queries/catalog";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { EmptyState } from "@/components/ui/EmptyState";
import { Callout } from "@/components/ui/Callout";

export const metadata: Metadata = {
  title: "اساتذہ",
  description:
    "درسِ نظامی آن لائن اکیڈمی کے اساتذہ کی فہرست — تائید شدہ علمی سندوں اور مخصوص علوم کے ساتھ۔",
};

export default async function TeachersPage() {
  const teachers = await listTeachers();

  return (
    <div dir="rtl" lang="ur" className="mx-auto max-w-5xl px-4 py-10">
      <Breadcrumbs items={[{ label: "ہوم", href: "/" }, { label: "اساتذہ" }]} />

      <header className="mb-8">
        <h1 className="text-3xl font-bold text-primary">اساتذہ کی فہرست</h1>
        <p className="mt-3 max-w-3xl text-base leading-8 text-ink-muted">
          اکیڈمی میں سبق کی اشاعت سے پہلے باقاعدہ علمی و لسانی جائزہ ہوتا ہے۔ اساتذہ کی
          تفصیلی فہرست تصدیق اور تقرری کے عملی مراحل کے ساتھ شائع کی جائے گی — بغیر تصدیق
          کوئی نام شائع نہیں کیا جاتا۔
        </p>
      </header>

      {teachers.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {teachers.map((t) => (
            <article
              key={t.id}
              className="flex flex-col rounded-lg border border-line bg-surface-raised p-5 shadow-card"
            >
              <h2 className="text-lg font-bold text-primary">
                {t.user.profile?.displayName ?? "استادِ کریں"}
              </h2>
              {t.bioUr && <p className="mt-2 text-sm leading-7 text-ink-muted">{t.bioUr}</p>}
            </article>
          ))}
        </div>
      ) : (
        <EmptyState
          title="اساتذہ کی فہرست تیاری کے مراحل میں ہے"
          body="تقرریوں کی تائید کے بعد اساتذہ کے تعارف، علمی سندوں اور مخصوص علوم کے ساتھ یہاں فہرست شائع ہوگی۔ تدریسی معیار کے لیے بغیر تصدیق شائع نہیں کیا جاتا۔"
        />
      )}

      <div className="mt-8">
        <Callout variant="revision" title="تدریس میں حصہ داری">
          اگر آپ مستند علومِ اسلامیہ میں تدریس کے اہل ہیں تو رابطے کے صفحے سے اپنا تعارف
          بھیجیے — تقرری کا عمل علمی جائزے کے بعد ہی مکمل ہوگا۔
        </Callout>
      </div>
    </div>
  );
}
